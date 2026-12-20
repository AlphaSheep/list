import './style.css';
import { departments, suggestDepartment, suggestEmoji as automaticEmoji } from './item-catalog.ts';
import {
  addQuantity, clearCompleted, clearList, createStore, defaultEmoji, deleteStore, findDuplicate, formatQuantity,
  getSuggestions, moveItem, parseItemEntries, rememberEmoji, selectedStore, splitCount,
  type Item, type ItemDetails, type Store, type UndoAction,
} from './domain.ts';
import { forgetDeletedShop, recordUndo, shopSnapshot, undoLast } from './history.ts';
import { icon, type Icon } from './icons.ts';
import { enableReordering } from './reorder.ts';
import { loadList, loadScrollPositions, saveList, saveScrollPositions } from './storage.ts';
import { enableItemSwipe } from './swipe.ts';

function get<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K, className = '', content = '',
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function button(className: string, label: string, glyph?: Icon): HTMLButtonElement {
  const node = element('button', className, glyph ? '' : label);
  node.type = 'button';
  if (glyph) {
    node.setAttribute('aria-label', label);
    node.innerHTML = icon(glyph);
  }
  return node;
}

for (const node of document.querySelectorAll<HTMLElement>('[data-icon]')) {
  node.innerHTML = icon(node.dataset.icon as Icon);
}

const shopping = get('shopping');
const content = get('shopping-content');
const appBar = document.querySelector<HTMLElement>('.app-bar')!;
const storeTrigger = get<HTMLButtonElement>('store-trigger');
const entry = get<HTMLTextAreaElement>('item-entry');
const form = get<HTMLFormElement>('entry-form');
const addButton = form.querySelector<HTMLButtonElement>('.submit-item')!;
const buyAgainButton = get<HTMLButtonElement>('buy-again');
const detailsButton = get<HTMLButtonElement>('item-details');
const suggestionPanel = get('suggestions');
const composer = get('composer');
const nextTimeButton = get<HTMLButtonElement>('next-time');
const progress = get('progress');
const listActions = get<HTMLButtonElement>('list-actions');
const sheet = get<HTMLDialogElement>('sheet');
const duplicateSheet = get<HTMLDialogElement>('duplicate-sheet');
const sheetContent = get('sheet-content');
const saveEdit = sheet.querySelector<HTMLButtonElement>('.save-edit')!;
const closeSheet = sheet.querySelector<HTMLButtonElement>('.close-sheet')!;
const undoButton = get<HTMLButtonElement>('undo-clear');
const announcement = get('announcement');
const updateButton = get<HTMLButtonElement>('update-app');
const list = loadList(localStorage);
const scrollPositions = loadScrollPositions(localStorage);

type ItemList = 'items' | 'deferred';
let buyAgainOpen = false;
let matchSuggestions = false;
let updateReady = false;
const cancelDrags: (() => void)[] = [];
let scrollTimer: ReturnType<typeof setTimeout> | undefined;

function applyShopColor(node: HTMLElement, shop: Store) {
  // Golden-angle spacing keeps consecutive shops visually distinct.
  const hue = (270 + shop.colorIndex * 137.508) % 360;
  node.style.setProperty('--shop-hue', String(hue));
}

function store() {
  return selectedStore(list);
}

function offeredUndo() {
  return list.undoDismissed ? undefined : list.undoHistory.at(-1);
}

function commit(action?: UndoAction) {
  if (action) recordUndo(list, action);
  get('storage-error').hidden = saveList(localStorage, list);
  renderList();
  renderComposer();
}

function flushScroll() {
  clearTimeout(scrollTimer);
  scrollPositions[store().id] = shopping.scrollTop;
  saveScrollPositions(localStorage, scrollPositions);
}

shopping.addEventListener('scroll', () => {
  if (document.visibilityState === 'hidden') return;
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(flushScroll, 120);
}, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushScroll();
  else shopping.scrollTop = scrollPositions[store().id] ?? 0;
});
window.addEventListener('pagehide', flushScroll);

function changeStore(change: () => void) {
  flushScroll();
  entry.value = '';
  buyAgainOpen = false;
  matchSuggestions = false;
  shopping.scrollTop = 0;
  change();
  commit();
  shopping.scrollTop = scrollPositions[store().id] ?? 0;
}

function announce(message: string) {
  announcement.textContent = message;
}

function row(item: Item, index: number, length: number, departmentColors: boolean, source: ItemList = 'items'): HTMLLIElement {
  const saved = source === 'deferred';
  const li = element('li', 'item-row');
  li.dataset.itemId = item.id;
  const controls = element('div', 'item-controls');
  li.append(controls);
  const toggle = button('item-toggle', '');
  if (saved) {
    toggle.setAttribute('aria-label', `Add ${item.name} back to the list`);
    toggle.dataset.focusKey = `restore-${item.id}`;
    toggle.addEventListener('click', () => {
      transferItem(item, source, store(), 'items', `Added ${item.name} back to the list`);
    });
  } else {
    toggle.setAttribute('role', 'checkbox');
    toggle.setAttribute('aria-checked', String(item.checked));
    toggle.setAttribute('aria-label', item.name);
    toggle.dataset.focusKey = `check-${item.id}`;
    toggle.addEventListener('click', () => {
      const current = store();
      const before = shopSnapshot(current);
      const checked = !item.checked;
      const message = checked ? `Ticked off ${item.name}` : `Still need ${item.name}`;
      // Keep keyboard shoppers at the next item in the same section.
      const neighbor = li.nextElementSibling ?? li.previousElementSibling;
      const next = neighbor?.querySelector<HTMLElement>('.item-toggle')?.dataset.focusKey;
      const keyboard = toggle.matches(':focus-visible');
      current.items = current.items.map(entry => entry === item ? { ...item, checked } : entry);
      commit({ message, shops: [before], focusKey: toggle.dataset.focusKey, scrollTop: shopping.scrollTop });
      if (keyboard && next) content.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(next)}"]`)?.focus();
      announce(message);
    });
  }

  const mark = element('span', saved ? 'restore-icon' : 'checkmark');
  mark.innerHTML = icon(saved ? 'plus' : 'check');
  const emoji = element('span', 'item-emoji', item.emoji);
  emoji.setAttribute('aria-hidden', 'true');
  const text = element('span', 'item-text');
  text.append(element('span', 'item-name', item.name));
  const descriptions = [];
  if (item.note) {
    const note = element('span', 'item-note', item.note);
    note.id = `note-${item.id}`;
    descriptions.push(note.id);
    text.append(note);
  }
  if (departmentColors) {
    const department = suggestDepartment(item.name);
    li.dataset.department = department;
    const departmentLabel = element('span', 'sr-only', departments[department]);
    departmentLabel.id = `department-${item.id}`;
    descriptions.push(departmentLabel.id);
    text.append(departmentLabel);
  }
  if (descriptions.length) toggle.setAttribute('aria-describedby', descriptions.join(' '));
  toggle.append(mark, emoji, text);
  controls.append(toggle);

  if (!saved) {
    const edit = button('icon-button row-action', `Edit ${item.name}`, 'edit');
    edit.dataset.focusKey = `edit-${item.id}`;
    edit.addEventListener('click', () => openItemEditor(item));
    controls.append(edit);
  }

  const actions = button('icon-button row-action', `Actions for ${item.name}`, 'more');
  actions.dataset.focusKey = `actions-${item.id}`;
  actions.setAttribute('aria-haspopup', 'dialog');
  const showActions = () => {
    actions.focus({ preventScroll: true });
    openItemActions(item, source);
  };
  actions.addEventListener('click', showActions);
  if (!saved && length > 1) {
    actions.classList.add('drag-handle');
    actions.title = 'Item actions. Drag to reorder.';
    actions.setAttribute('aria-describedby', 'drag-help');
    actions.addEventListener('keydown', event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      reorder(item.id, index + (event.key === 'ArrowUp' ? -1 : 1));
      document.activeElement?.scrollIntoView({ block: 'nearest' });
    });
  }
  controls.append(actions);
  enableItemSwipe(li, toggle, () => deleteItem(item, source), showActions);
  return li;
}

function reorder(id: string, position: number) {
  const current = store();
  const before = shopSnapshot(current);
  if (!moveItem(current, id, position)) return;
  const moved = current.items.find(item => item.id === id);
  const message = `Reordered ${moved?.name}`;
  commit({ message, shops: [before], focusKey: `actions-${id}` });
  announce(`${moved?.name} moved to position ${position + 1}`);
}

function clearItems(scope: 'all' | 'completed') {
  const current = store();
  const before = { ...shopSnapshot(current), purchases: { ...current.purchases } };
  const scrollTop = shopping.scrollTop;
  const fromMenu = sheet.open;
  const count = scope === 'all' ? clearList(current, Date.now()) : clearCompleted(current, Date.now());
  if (!count) return;
  current.undo = null;
  if (fromMenu) sheet.close();
  const kind = scope === 'completed' ? 'completed ' : '';
  const message = `${count} ${kind}${count === 1 ? 'item' : 'items'} cleared`;
  commit({ message, shops: [before], scrollTop, focusKey: fromMenu ? undefined : 'clear-completed' });
  undoButton.focus({ preventScroll: true });
  announce(message);
}

function section(items: Item[], complete: boolean, departmentColors: boolean): HTMLElement {
  const id = complete ? 'completed' : 'to-get';
  const result = element('section', `list-section ${id}`);
  result.setAttribute('aria-labelledby', `${id}-title`);

  const header = element('div', complete ? 'section-header' : 'sr-only');
  const heading = element('h2', '', complete ? 'Completed' : 'To get');
  heading.id = `${id}-title`;
  header.append(heading);
  if (complete) {
    header.append(element('span', 'count', String(items.length)));
    const clear = button('quiet clear', 'Clear');
    clear.dataset.focusKey = 'clear-completed';
    clear.setAttribute('aria-label', 'Clear completed items');
    clear.addEventListener('click', () => clearItems('completed'));
    header.append(clear);
  }

  const rows = element('ul', 'item-list');
  for (const [index, item] of items.entries()) rows.append(row(item, index, items.length, departmentColors));
  result.append(header, rows);
  if (items.length > 1) cancelDrags.push(enableReordering(rows, shopping, reorder));
  return result;
}

function renderList() {
  for (const cancelDrag of cancelDrags.splice(0)) cancelDrag();
  const current = store();
  const before = shopping.scrollTop;
  const focused = (document.activeElement as HTMLElement | null)?.dataset.focusKey;
  const remaining = current.items.filter(item => !item.checked);
  const completed = current.items.filter(item => item.checked);

  applyShopColor(appBar, current);
  get('store-name').textContent = current.name;
  progress.hidden = current.items.length === 0;
  progress.textContent = remaining.length
    ? `${remaining.length} ${remaining.length === 1 ? 'item' : 'items'} left`
    : 'All ticked off';

  const sections = [];
  if (remaining.length) sections.push(section(remaining, false, current.departmentColors));
  if (completed.length) sections.push(section(completed, true, current.departmentColors));
  if (!sections.length) {
    const empty = element('div', 'empty');
    const mark = element('span', 'empty-mark');
    mark.innerHTML = icon('basket');
    empty.append(mark, element('h2', '', 'Your list is empty'),
      element('p', '', 'Type an item below or paste a list, one item per line.'));
    sections.push(empty);
  }
  content.replaceChildren(...sections);
  nextTimeButton.hidden = current.items.length > 0 || current.deferred.length === 0;
  nextTimeButton.textContent = `Next time (${current.deferred.length})`;

  const action = offeredUndo();
  const actionShop = action && list.stores.find(shop => shop.id === action.shops[0].id);
  const message = action && actionShop && actionShop !== current ? `${actionShop.name} · ${action.message}` : action?.message;
  get('undo-bar').hidden = !action;
  get('undo-message').textContent = message ?? '';
  shopping.scrollTop = before;
  if (focused) {
    const target = content.querySelector<HTMLButtonElement>(`[data-focus-key="${CSS.escape(focused)}"]`);
    target?.focus({ preventScroll: true });
  }
}

function undoLatest() {
  if (!offeredUndo()) return;
  const action = undoLast(list)!;
  commit();
  if (action.shops[0].id === store().id && action.scrollTop !== undefined) shopping.scrollTop = action.scrollTop;
  const next = get('undo-message').textContent;
  announce(next ? `Action undone. Undo now offers ${next}.` : 'Action undone');
  return action;
}

undoButton.addEventListener('click', () => {
  const action = undoLatest();
  if (!action) return;
  const key = action.shops[0].id === store().id && action.focusKey;
  const target = key && document.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(key)}"]:not([hidden])`);
  const focus = offeredUndo() ? undoButton : target || listActions;
  focus.focus({ preventScroll: true });
});
get('dismiss-undo').addEventListener('click', () => {
  list.undoDismissed = true;
  commit();
  storeTrigger.focus({ preventScroll: true });
});

function openSheet(title: string) {
  get('sheet-title').textContent = title;
  saveEdit.removeAttribute('form');
  sheetContent.replaceChildren();
  sheet.scrollTop = 0;
  if (sheet.open) closeSheet.focus({ preventScroll: true });
  else sheet.showModal();
}

function dismissSheet() {
  const returnToListActions = nextTimeButton.hidden && sheetContent.querySelector('.next-time-list');
  sheet.close();
  if (returnToListActions) listActions.focus({ preventScroll: true });
}

closeSheet.addEventListener('click', dismissSheet);
sheet.addEventListener('cancel', event => {
  event.preventDefault();
  dismissSheet();
});
sheet.addEventListener('click', event => {
  if (event.target === sheet) dismissSheet();
});

nextTimeButton.addEventListener('click', () => {
  nextTimeButton.focus({ preventScroll: true });
  closeSuggestions();
  openDeferred(store());
});

listActions.addEventListener('click', () => {
  openSheet('List actions');
  const current = store();
  const actions = element('div', 'list-actions');
  const colors = element('input');
  colors.type = 'checkbox';
  colors.checked = current.departmentColors;
  colors.addEventListener('change', () => {
    current.departmentColors = colors.checked;
    commit();
  });
  const preference = element('label', 'department-preference');
  preference.append(colors, 'Department colours');
  actions.append(preference);

  const deferred = button('secondary', 'Next time');
  deferred.addEventListener('click', () => openDeferred(current));
  actions.append(deferred);
  const items = current.items;
  if (items.some(item => item.checked) && items.some(item => !item.checked)) {
    const completed = button('secondary', 'Clear completed');
    completed.addEventListener('click', () => clearItems('completed'));
    actions.append(completed);
  }
  if (items.length) {
    const all = button('danger danger-filled', 'Clear entire list');
    all.addEventListener('click', () => clearItems('all'));
    actions.append(all);
  }
  sheetContent.append(actions);
});

function syncViewport() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const height = viewport.scale === 1 ? `${viewport.height}px` : '100dvh';
  document.documentElement.style.setProperty('--visible-height', height);
  document.documentElement.style.setProperty('--keyboard-inset', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
}
window.visualViewport?.addEventListener('resize', syncViewport);
window.visualViewport?.addEventListener('scroll', syncViewport);
syncViewport();

function labeledField(label: string, input: HTMLInputElement | HTMLTextAreaElement) {
  const field = element('label', 'field');
  field.append(element('span', 'field-label', label), input);
  return field;
}

function itemFields() {
  const emoji = element('input');
  emoji.placeholder = 'Optional';
  const note = element('textarea');
  note.placeholder = 'e.g. 500 g or only if on special';
  note.rows = 2;
  const reset = button('quiet', 'Use automatic emoji');
  const emojiField = labeledField('Emoji', emoji);
  const noteField = labeledField('Quantity or note', note);
  const group = element('div', 'item-fields');
  group.append(noteField, emojiField, reset);
  return { group, emoji, note, reset };
}

function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function newItem(details: ItemDetails): Item {
  return { ...details, id: createId(), checked: false };
}

function choiceAmount(note: string, outcome: string) {
  const amount = formatQuantity(note);
  const separator = /^\d+$/u.test(amount) ? ' ' : '\n';
  return `${amount}${separator}${outcome}`;
}

let duplicateDecision: ((add: boolean) => void) | undefined;

for (const [id, add] of [['skip-duplicate', false], ['add-duplicate', true]] as const) {
  get(id).addEventListener('click', () => {
    const decide = duplicateDecision;
    duplicateDecision = undefined;
    duplicateSheet.close();
    decide?.(add);
  });
}
duplicateSheet.addEventListener('cancel', () => { duplicateDecision = undefined; });
duplicateSheet.addEventListener('click', event => {
  if (event.target !== duplicateSheet) return;
  duplicateDecision = undefined;
  duplicateSheet.close();
});

function askAboutDuplicate(
  existing: Item, incoming: string, total: string, decide: (add: boolean) => void,
  transfer?: { current: string; total: string },
) {
  const emoji = get('duplicate-emoji');
  emoji.textContent = existing.emoji;
  emoji.hidden = !existing.emoji;
  get('duplicate-title').textContent = existing.name;
  const current = existing.checked ? 'already ticked off' : transfer?.current ?? 'on your list';
  const result = existing.checked ? 'to buy' : transfer?.total ?? 'in total';
  get('duplicate-current').textContent = choiceAmount(existing.note, current);
  get('duplicate-total').textContent = choiceAmount(total, result);
  const { count = 1n, details } = splitCount(incoming);
  get('skip-duplicate-label').textContent = transfer ? 'Cancel' : 'Keep as is';
  const addLabel = !details && count <= 9999n ? `Add ${count} more` : 'Add more';
  get('add-duplicate-label').textContent = transfer ? 'Combine' : addLabel;
  duplicateDecision = decide;
  duplicateSheet.showModal();
  duplicateSheet.scrollTop = 0;
}

function submitEntries(entries: ItemDetails[], finishDetails?: (added: boolean) => void) {
  const current = store();
  const before = shopSnapshot(current);
  const previousEmoji = list.emojiOverrides;
  const items = [...current.items];
  const keepTyping = Boolean(finishDetails) || document.activeElement === entry;
  let next = 0;
  let added = 0;
  let lastChanged: Item | undefined;
  let updated = false;

  function advance() {
    while (next < entries.length) {
      const draft = entries[next++];
      const existing = findDuplicate(items, draft.name);
      if (!existing) {
        lastChanged = newItem(draft);
        items.push(lastChanged);
        added++;
        continue;
      }

      const note = addQuantity(existing.note, draft.note);
      askAboutDuplicate(existing, draft.note, note, add => {
        if (add) {
          updated = true;
          lastChanged = { ...existing, note, checked: false };
          items[items.indexOf(existing)] = lastChanged;
        }
        advance();
      });
      return;
    }

    finishDetails?.(added > 0);
    if (lastChanged) {
      current.items = items;
      const message = entries.length === 1
        ? `Added ${updated ? 'more ' : ''}${lastChanged.name}`
        : updated ? 'Added to your list' : `Added ${added} ${added === 1 ? 'item' : 'items'}`;
      finishEntry({
        message,
        shops: [before],
        emojiOverrides: previousEmoji !== list.emojiOverrides ? previousEmoji : undefined,
        focusKey: `check-${lastChanged.id}`,
        scrollTop: shopping.scrollTop,
      }, entries.length === 1 ? lastChanged.id : undefined);
    } else {
      entry.value = '';
      closeSuggestions();
      announce('Kept your list as it was');
    }
    if (keepTyping) entry.focus({ preventScroll: true });
  }

  advance();
}

function renderComposer() {
  renderUpdateButton();
  const entries = parseItemEntries(entry.value);
  addButton.hidden = entries.length === 0;
  addButton.textContent = entries.length > 1 ? `Add ${entries.length}` : 'Add';
  const single = entries.length === 1;
  buyAgainButton.hidden = entries.length > 0 || getSuggestions(list, '', 1).length === 0;
  detailsButton.hidden = !single;
  const matching = single && matchSuggestions;
  const matches = buyAgainOpen || matching ? getSuggestions(list, matching ? entries[0].name : '') : [];
  if (!matches.length) buyAgainOpen = false;
  buyAgainButton.setAttribute('aria-expanded', String(buyAgainOpen));
  suggestionPanel.hidden = matches.length === 0;
  get('suggestion-title').textContent = matching ? 'Matching purchases' : 'Buy again';

  const choices = get('suggestion-grid');
  choices.replaceChildren();
  for (const match of matches) {
    const choice = button('suggestion', '');
    const emoji = element('span', 'suggestion-emoji', match.emoji);
    emoji.setAttribute('aria-hidden', 'true');
    const glyph = element('span', 'suggestion-add');
    glyph.innerHTML = icon('plus');
    choice.append(emoji, element('span', 'suggestion-name', match.name), glyph);
    choice.addEventListener('pointerdown', event => {
      if (matching && document.activeElement === entry) event.preventDefault();
    });
    choice.addEventListener('click', () => {
      const focused = document.activeElement === choice;
      const index = Array.from(choices.children).indexOf(choice);
      const item = newItem({ name: match.name, note: matching ? entries[0].note : '', emoji: match.emoji });
      const current = store();
      const before = shopSnapshot(current);
      current.items = [...current.items, item];
      finishEntry({ message: `Added ${match.name}`, shops: [before], scrollTop: shopping.scrollTop }, item.id);
      if (matching) entry.focus({ preventScroll: true });
      else if (focused) {
        const next = choices.children[Math.min(index, choices.children.length - 1)] as HTMLElement | undefined;
        const added = content.querySelector<HTMLElement>('.to-get .item-row:last-child .item-toggle');
        (next ?? added)?.focus({ preventScroll: true });
      }
    });
    choices.append(choice);
  }
}

function finishEntry(action: UndoAction, itemId?: string) {
  entry.value = '';
  matchSuggestions = false;
  commit(action);
  const row = itemId && content.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(itemId)}"]`);
  if (row) {
    row.classList.add('just-added');
    if (!buyAgainOpen) row.scrollIntoView({ block: 'nearest' });
  }
  announce(action.message);
}

function closeSuggestions() {
  buyAgainOpen = false;
  matchSuggestions = false;
  renderComposer();
}

buyAgainButton.addEventListener('click', () => {
  buyAgainOpen = !buyAgainOpen;
  matchSuggestions = false;
  renderComposer();
});
get('close-suggestions').addEventListener('click', () => {
  closeSuggestions();
  (buyAgainButton.hidden ? detailsButton : buyAgainButton).focus({ preventScroll: true });
});
document.addEventListener('pointerdown', event => {
  if (!suggestionPanel.hidden && !composer.contains(event.target as Node)) closeSuggestions();
});
composer.addEventListener('focusout', event => {
  if (event.relatedTarget && !composer.contains(event.relatedTarget as Node)) closeSuggestions();
});
composer.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || suggestionPanel.hidden) return;
  const focusInPanel = suggestionPanel.contains(document.activeElement);
  closeSuggestions();
  if (focusInPanel) (buyAgainButton.hidden ? detailsButton : buyAgainButton).focus({ preventScroll: true });
});

entry.addEventListener('focus', () => {
  buyAgainOpen = false;
  matchSuggestions = true;
  renderComposer();
});
entry.addEventListener('input', () => {
  buyAgainOpen = false;
  matchSuggestions = true;
  renderComposer();
});
let shiftEnter = false;
entry.addEventListener('keydown', event => {
  shiftEnter = event.key === 'Enter' && event.shiftKey;
  if (event.key !== 'Enter' || shiftEnter || event.isComposing) return;
  event.preventDefault();
  form.requestSubmit();
});
entry.addEventListener('keyup', () => {
  shiftEnter = false;
});
entry.addEventListener('beforeinput', event => {
  // Virtual keyboards can insert a newline without an Enter keydown.
  if (shiftEnter || event.isComposing || !event.cancelable) return;
  const lineBreak = event.inputType === 'insertLineBreak' || event.inputType === 'insertParagraph'
    || (event.inputType === 'insertText' && event.data === '\n');
  if (!lineBreak) return;
  event.preventDefault();
  form.requestSubmit();
});
addButton.addEventListener('pointerdown', event => {
  if (document.activeElement === entry && !addButton.hidden) event.preventDefault();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const entries = parseItemEntries(entry.value).map(draft => ({ ...draft, emoji: defaultEmoji(list, draft.name) }));
  if (!entries.length) return;
  submitEntries(entries);
});

detailsButton.addEventListener('click', () => {
  const [draft] = parseItemEntries(entry.value);
  if (!draft) return;
  const { name, note } = draft;
  closeSuggestions();
  openSheet('Item details');
  const detailForm = element('form', 'stack-form');
  const fields = itemFields();
  fields.emoji.value = defaultEmoji(list, name);
  fields.note.value = note;
  let emojiMode: 'default' | 'custom' | 'automatic' = 'default';
  fields.emoji.addEventListener('input', () => { emojiMode = 'custom'; });
  fields.reset.addEventListener('click', () => {
    emojiMode = 'automatic';
    fields.emoji.value = automaticEmoji(name);
  });

  const save = element('button', 'primary', 'Add item');
  save.type = 'submit';
  detailForm.append(element('p', 'draft-name', name), fields.group, save);
  sheetContent.append(detailForm);
  detailForm.addEventListener('submit', event => {
    event.preventDefault();
    const emoji = fields.emoji.value.trim();
    submitEntries([{ name, note: fields.note.value.trim(), emoji }], added => {
      if (added && emojiMode !== 'default') rememberEmoji(list, name, emojiMode === 'automatic' ? null : emoji);
      sheet.close();
    });
  });
});

function focusName(input: HTMLInputElement) {
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

function openItemEditor(item: Item) {
  openSheet('Edit item');
  const form = element('form', 'stack-form');
  form.id = 'edit-item';
  saveEdit.setAttribute('form', form.id);
  const name = element('input');
  name.value = item.name;
  name.required = true;
  const fields = itemFields();
  fields.emoji.value = item.emoji;
  fields.note.value = item.note;
  let emojiMode: 'default' | 'custom' | 'automatic' = 'default';

  name.addEventListener('input', () => {
    if (emojiMode === 'automatic') fields.emoji.value = automaticEmoji(name.value);
    else if (emojiMode === 'default') {
      fields.emoji.value = name.value.trim() === item.name ? item.emoji : defaultEmoji(list, name.value);
    }
  });
  fields.emoji.addEventListener('input', () => { emojiMode = 'custom'; });
  fields.reset.addEventListener('click', () => {
    emojiMode = 'automatic';
    fields.emoji.value = automaticEmoji(name.value);
  });

  const actions = element('div', 'form-actions');
  const remove = button('danger', 'Delete item');
  const save = element('button', 'primary', 'Save changes');
  save.type = 'submit';
  actions.append(remove, save);
  form.append(labeledField('Item name', name), fields.group, actions);
  sheetContent.append(form);
  focusName(name);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const newName = name.value.trim();
    if (!newName) return;
    const current = store();
    const before = shopSnapshot(current);
    const previousEmoji = list.emojiOverrides;
    const emoji = fields.emoji.value.trim();
    const note = fields.note.value.trim();
    if (emojiMode !== 'default') rememberEmoji(list, newName, emojiMode === 'automatic' ? null : emoji);
    sheet.close();
    if (newName === item.name && emoji === item.emoji && note === item.note && previousEmoji === list.emojiOverrides) return;
    current.items = current.items.map(entry => entry === item ? { ...item, name: newName, emoji, note } : entry);
    const message = `Edited ${newName}`;
    commit({
      message, shops: [before], focusKey: `edit-${item.id}`,
      emojiOverrides: previousEmoji !== list.emojiOverrides ? previousEmoji : undefined,
    });
    announce(message);
  });
  remove.addEventListener('click', () => deleteItem(item));
}

function changeItem(
  item: Item, source: ItemList, message: string,
  destination?: { shop: Store; list: ItemList; note: string; existing?: Item },
) {
  const current = store();
  const sourceItems = [...current[source]];
  const index = sourceItems.indexOf(item);
  if (index < 0) return;
  const shops = [shopSnapshot(current)];
  if (destination && destination.shop !== current) shops.push(shopSnapshot(destination.shop));
  const scrollTop = shopping.scrollTop;
  sourceItems.splice(index, 1);
  current[source] = sourceItems;
  if (destination) {
    const { shop, list, note, existing } = destination;
    const items = [...shop[list]];
    const placed = { ...(existing ?? item), note, checked: false };
    const position = existing ? items.indexOf(existing) : items.length;
    items.splice(position, existing ? 1 : 0, placed);
    shop[list] = items;
  }
  const restoring = source === 'deferred' && destination?.shop === current && destination.list === 'items';
  if (sheet.open && !restoring) sheet.close();
  commit({
    message, shops, focusKey: source === 'deferred' ? 'deferred' : `check-${item.id}`, scrollTop,
    restoredItemId: restoring ? item.id : undefined,
  });
  if (restoring) {
    const next = sourceItems[index] ?? sourceItems[index - 1];
    renderDeferred(current, next ? `restore-${next.id}` : 'undo-restore');
  } else {
    undoButton.focus({ preventScroll: true });
  }
  announce(message);
}

function transferItem(item: Item, source: ItemList, shop: Store, destination: ItemList, message: string) {
  const existing = findDuplicate(shop[destination], item.name);
  if (!existing) {
    changeItem(item, source, message, { shop, list: destination, note: item.note });
    return;
  }
  const note = item.note.split('\n+ ').reduce(addQuantity, existing.note);
  askAboutDuplicate(existing, item.note, note, combine => {
    if (combine) changeItem(item, source, message, { shop, list: destination, note, existing });
  }, destination === 'deferred'
    ? { current: 'already saved', total: 'saved in total' }
    : { current: 'on the list', total: 'in total' });
}

function deleteItem(item: Item, source: ItemList = 'items') {
  changeItem(item, source, `Deleted ${item.name}`);
}

function openItemActions(item: Item, source: ItemList) {
  openSheet(item.name);
  const current = store();
  const actions = element('div', 'list-actions');
  const move = button('secondary', 'Move to another shop');
  move.addEventListener('click', () => openMovePicker(item, current, source));
  actions.append(move);
  if (source === 'items') {
    const defer = button('secondary', 'Save for next time');
    defer.addEventListener('click', () => {
      transferItem(item, source, current, 'deferred', `${item.name} saved for next time`);
    });
    actions.append(defer);
  }
  const remove = button('danger', 'Delete item');
  remove.addEventListener('click', () => deleteItem(item, source));
  actions.append(remove);
  if (source === 'deferred') {
    const back = button('quiet sheet-back', 'Back to Next time');
    back.addEventListener('click', () => openDeferred(current, `actions-${item.id}`));
    sheetContent.append(back);
  }
  sheetContent.append(actions);
}

function openDeferred(current: Store, focusKey?: string) {
  openSheet('Next time');
  renderDeferred(current, focusKey);
}

function renderDeferred(current: Store, focusKey?: string) {
  const before = sheet.scrollTop;
  const entries = element('ul', 'item-list next-time-list');
  for (const [index, item] of current.deferred.entries()) {
    entries.append(row(item, index, current.deferred.length, current.departmentColors, 'deferred'));
  }
  sheetContent.replaceChildren(current.deferred.length
    ? entries
    : element('p', 'next-time-list', 'No items set aside for next time.'));
  const action = offeredUndo();
  const restoredItemId = action?.shops[0].id === current.id ? action.restoredItemId : undefined;
  if (action && restoredItemId) {
    const bar = element('div', 'undo-bar next-time-undo');
    const message = element('span', 'undo-message', action.message);
    message.id = 'next-time-undo-message';
    const undo = button('quiet', 'Undo');
    undo.dataset.focusKey = 'undo-restore';
    undo.setAttribute('aria-describedby', message.id);
    undo.addEventListener('click', () => {
      undoLatest();
      renderDeferred(current, `restore-${restoredItemId}`);
    });
    bar.append(message, undo);
    sheetContent.append(bar);
  }
  sheet.scrollTop = before;
  if (focusKey) sheetContent.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(focusKey)}"]`)?.focus();
}

function shopChoice(candidate: Store) {
  const select = button('store-choice', '');
  applyShopColor(select, candidate);
  const basket = element('span', 'shop-icon');
  basket.innerHTML = icon('basket');
  select.append(basket, element('span', 'store-choice-name', candidate.name));
  return select;
}

function openMovePicker(item: Item, source: Store, timing: ItemList) {
  openSheet(`Move ${item.name} to…`);
  const move = (destination: Store) => {
    const saved = timing === 'deferred' ? ' for next time' : '';
    transferItem(item, timing, destination, timing, `Moved ${item.name} to ${destination.name}${saved}`);
  };
  if (timing === 'deferred') {
    const back = button('quiet sheet-back', 'Back to Next time');
    back.addEventListener('click', () => openDeferred(source, `actions-${item.id}`));
    sheetContent.append(back);
  }
  const options = element('ul', 'store-list');
  for (const candidate of list.stores) {
    if (candidate === source) continue;
    const row = element('li', 'store-row');
    const select = shopChoice(candidate);
    select.addEventListener('click', () => move(candidate));
    row.append(select);
    options.append(row);
  }
  const add = button('secondary new-store', 'New shop');
  add.addEventListener('click', () => openStoreEditor(undefined, {
    back: () => openMovePicker(item, source, timing), create: move,
  }));
  if (options.childElementCount) sheetContent.append(options);
  sheetContent.append(add);
}

function openStores() {
  openSheet('Shops');
  const currentId = store().id;
  const options = element('ul', 'store-list');
  for (const candidate of list.stores) {
    const row = element('li', 'store-row');
    const active = candidate.id === currentId;
    const select = shopChoice(candidate);
    if (active) {
      select.setAttribute('aria-current', 'true');
      const mark = element('span', 'store-selected');
      mark.innerHTML = icon('check');
      select.append(mark);
    }
    select.addEventListener('click', () => {
      sheet.close();
      if (!active) changeStore(() => { list.selectedId = candidate.id; });
    });
    const manage = button('icon-button row-action', `Manage ${candidate.name}`, 'edit');
    manage.addEventListener('click', () => openStoreEditor(candidate));
    row.append(select, manage);
    options.append(row);
  }
  const add = button('secondary new-store', 'New shop');
  add.addEventListener('click', () => openStoreEditor());

  const github = element('a', 'icon-button github-link');
  github.href = 'https://github.com/AlphaSheep/list';
  github.target = '_blank';
  github.rel = 'noopener noreferrer';
  github.title = 'View source on GitHub (opens in a new tab)';
  github.setAttribute('aria-label', github.title);
  github.innerHTML = icon('github');
  sheetContent.append(options, add, github);
}

function openStoreEditor(candidate?: Store, fromMove?: { back: () => void; create: (shop: Store) => void }) {
  openSheet(candidate ? 'Manage shop' : 'New shop');
  const form = element('form', 'stack-form');
  const back = button('quiet sheet-back', 'Back to shops');
  back.addEventListener('click', fromMove?.back ?? openStores);
  const name = element('input');
  name.value = candidate?.name ?? '';
  name.required = true;
  const actions = element('div', 'form-actions');
  const save = element('button', 'primary', candidate ? 'Save changes' : 'Create shop');
  save.type = 'submit';
  if (candidate) {
    const remove = button('danger', 'Delete shop');
    remove.addEventListener('click', () => confirmStoreDeletion(candidate));
    actions.append(remove);
  }
  actions.append(save);
  form.append(labeledField('Shop name', name), actions);
  sheetContent.append(back, form);
  focusName(name);

  form.addEventListener('submit', event => {
    event.preventDefault();
    const newName = name.value.trim();
    if (!newName) return;
    if (candidate) {
      candidate.name = newName;
      commit();
      openStores();
    } else {
      const previous = store();
      const created = createStore(createId(), newName, list.stores);
      if (fromMove) {
        list.stores.push(created);
        fromMove.create(created);
        return;
      }
      sheet.close();
      changeStore(() => {
        list.stores.push(created);
        list.selectedId = created.id;
      });
      announce(`Switched from ${previous.name} to ${created.name}`);
    }
  });
}

function confirmStoreDeletion(candidate: Store) {
  openSheet('Delete shop?');
  const actions = element('div', 'form-actions');
  const cancel = button('secondary', 'Cancel');
  cancel.addEventListener('click', () => openStoreEditor(candidate));
  const remove = button('danger danger-filled', 'Delete shop');
  remove.addEventListener('click', () => {
    changeStore(() => {
      forgetDeletedShop(list, candidate.id);
      deleteStore(list, candidate.id);
      delete scrollPositions[candidate.id];
    });
    flushScroll();
    openStores();
    announce(`Deleted ${candidate.name}`);
  });
  actions.append(cancel, remove);
  sheetContent.append(element('p', 'delete-copy', `Delete ${candidate.name} and its shopping list, Next time items, and purchase suggestions?`), actions);
}

storeTrigger.addEventListener('click', openStores);
renderList();
renderComposer();
shopping.scrollTop = scrollPositions[store().id] ?? 0;

function renderUpdateButton() {
  updateButton.hidden = !updateReady || entry.value !== '';
}

async function prepareOfflineAccess(workers: ServiceWorkerContainer) {
  let controller = workers.controller;
  let reloadAvailable = false;
  let reloadRequested = false;

  const registration = await workers.register(new URL('serviceworker.js', document.baseURI), {
    updateViaCache: 'none',
  });

  function showAvailableUpdate() {
    updateReady = reloadAvailable || Boolean(controller && registration.waiting);
    renderUpdateButton();
  }

  function controllerChanged() {
    const next = workers.controller;
    if (controller && next && controller !== next) {
      if (reloadRequested) {
        window.location.reload();
        return;
      }
      reloadAvailable = true;
    }
    controller = next;
    showAvailableUpdate();
  }

  function watchInstallation() {
    registration.installing?.addEventListener('statechange', showAvailableUpdate);
  }

  function checkForUpdate() {
    if (registration.active && document.visibilityState === 'visible' && navigator.onLine) {
      // A failed background check leaves the current offline release available.
      void registration.update().catch(() => {});
    }
  }

  updateButton.addEventListener('click', () => {
    if (reloadAvailable) {
      window.location.reload();
    } else {
      reloadRequested = true;
      registration.waiting?.postMessage('activate-update');
    }
  });

  workers.addEventListener('controllerchange', controllerChanged);
  registration.addEventListener('updatefound', watchInstallation);
  document.addEventListener('visibilitychange', checkForUpdate);
  window.addEventListener('online', checkForUpdate);
  watchInstallation();
  controllerChanged();
  checkForUpdate();
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  prepareOfflineAccess(navigator.serviceWorker).catch(error => {
    console.error('List could not prepare offline access.', error);
  });
}
