import { suggestEmoji } from './item-catalog.ts';

export interface ItemDetails {
  name: string;
  emoji: string;
  note: string;
}

export interface Item extends ItemDetails {
  id: string;
  checked: boolean;
}

export interface Purchase {
  name: string;
  emoji: string;
  count: number;
  lastPurchased: number;
}

interface ClearUndo {
  removed: { item: Item; index: number }[];
  previousPurchases: Record<string, Purchase | null>;
  scrollTop?: number;
}

export interface Store {
  id: string;
  colorIndex: number;
  departmentColors: boolean;
  name: string;
  items: Item[];
  deferred: Item[];
  purchases: Record<string, Purchase>;
  undo: ClearUndo | null;
}

export interface UndoAction {
  message: string;
  shops: { id: string; items: Item[]; deferred: Item[]; purchases?: Store['purchases'] }[];
  emojiOverrides?: ShoppingList['emojiOverrides'];
  focusKey?: string;
  scrollTop?: number;
  restoredItemId?: string;
}

export interface ShoppingList {
  selectedId: string;
  stores: Store[];
  emojiOverrides: Record<string, string | null>;
  undoHistory: UndoAction[];
  undoDismissed?: boolean;
}

export function createStore(id: string, name: string, existing: Store[] = []): Store {
  const used = new Set(existing.map(shop => shop.colorIndex));
  let colorIndex = 0;
  while (used.has(colorIndex)) colorIndex++;
  return { id, colorIndex, departmentColors: true, name: name.trim(), items: [], deferred: [], purchases: {}, undo: null };
}

export function createList(): ShoppingList {
  const store = createStore('groceries', 'Groceries');
  return { selectedId: store.id, stores: [store], emojiOverrides: {}, undoHistory: [] };
}

export function selectedStore(list: ShoppingList): Store {
  return list.stores.find(store => store.id === list.selectedId) ?? list.stores[0];
}

export function deleteStore(list: ShoppingList, id: string) {
  const index = list.stores.findIndex(store => store.id === id);
  if (index < 0) return;
  list.stores.splice(index, 1);
  if (!list.stores.length) list.stores.push(createStore('groceries', 'Groceries'));
  if (list.selectedId === id) {
    list.selectedId = list.stores[Math.min(index, list.stores.length - 1)].id;
  }
}

const measuredQuantity = String.raw`\d+(?:[.,]\d+)?\s*(?:kg|g|mg|l|ml|cl|dl)`;
const leadingMeasure = new RegExp(`^(${measuredQuantity})\\s+`, 'iu');
const trailingMeasure = new RegExp(`\\s(${measuredQuantity})$`, 'iu');

function parseItemEntry(line: string): Pick<ItemDetails, 'name' | 'note'> {
  const condition = /\s(if\s+.+)$/isu.exec(line);
  const item = line.slice(0, condition?.index).trimEnd();
  const trailing = /\s(x\d+)$/u.exec(item) ?? trailingMeasure.exec(item);
  const leading = trailing ? null : /^(\d+x)\s+/u.exec(item) ?? leadingMeasure.exec(item);
  const name = item.slice(leading?.[0].length ?? 0, trailing?.index).trimEnd();
  const note = [trailing?.[1] ?? leading?.[1], condition?.[1]].filter(Boolean).join(' ');
  return { name, note };
}

export function parseItemEntries(text: string): Pick<ItemDetails, 'name' | 'note'>[] {
  return text.split(/\r\n?|\n/u).map(line => line.trim()).filter(Boolean).map(parseItemEntry);
}

function normalized(name: string): string {
  return name.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu, ' ');
}

function itemKey(name: string): string {
  return `item:${normalized(name)}`;
}

export function findDuplicate(items: Item[], name: string): Item | undefined {
  const key = itemKey(name);
  const matches = items.filter(item => itemKey(item.name) === key);
  return matches.find(item => !item.checked) ?? matches[0];
}

export function splitCount(note: string) {
  const prefix = /^(?:[x×](\d+)|(\d+)[x×])(?:[ \t]+|$)/iu.exec(note);
  return {
    count: prefix ? BigInt(prefix[1] ?? prefix[2]) : undefined,
    details: note.slice(prefix?.[0].length ?? 0),
  };
}

export function addQuantity(note: string, addedNote: string): string {
  // Keep different amounts or instructions attached to their respective counts.
  const portions = note.split('\n+ ');
  const added = splitCount(addedNote);
  const index = portions.findIndex(portion => {
    const { details } = splitCount(portion);
    return details === added.details || (portions.length === 1 && (!details || !added.details));
  });
  if (index === -1) return `${note}\n+ ${addedNote || 'x1'}`;

  const existing = splitCount(portions[index]);
  const details = existing.details || added.details;
  const count = (existing.count ?? 1n) + (added.count ?? 1n);
  portions[index] = `x${count}${details ? ` ${details}` : ''}`;
  return portions.join('\n+ ');
}

export function formatQuantity(note: string): string {
  return note.split('\n+ ').map(portion => {
    const { count, details } = splitCount(portion);
    if (!details) return String(count ?? 1n);
    if (count === undefined && !/^if\s/iu.test(details)) return details;
    const separator = leadingMeasure.test(`${details} `) ? ' × ' : ' ';
    return `${count ?? 1n}${separator}${details}`;
  }).join('\n+ ');
}

export function defaultEmoji(list: ShoppingList, name: string): string {
  return list.emojiOverrides[itemKey(name)] ?? suggestEmoji(name);
}

export function rememberEmoji(list: ShoppingList, name: string, emoji: string | null): void {
  const key = itemKey(name);
  if (list.emojiOverrides[key] === emoji) return;
  list.emojiOverrides = { ...list.emojiOverrides, [key]: emoji };
}

export function moveItem(store: Store, id: string, destination: number): boolean {
  const item = store.items.find(entry => entry.id === id);
  if (!item) return false;

  const group = store.items.filter(entry => entry.checked === item.checked);
  const source = group.indexOf(item);
  if (!Number.isInteger(destination) || destination < 0 || destination >= group.length || source === destination) {
    return false;
  }

  group.splice(source, 1);
  group.splice(destination, 0, item);
  let index = 0;
  store.items = store.items.map(entry => entry.checked === item.checked ? group[index++] : entry);
  return true;
}

export function clearCompleted(store: Store, purchasedAt: number): number {
  return clearItems(store, purchasedAt, false);
}

export function clearList(store: Store, purchasedAt: number): number {
  return clearItems(store, purchasedAt, true);
}

function clearItems(store: Store, purchasedAt: number, all: boolean): number {
  const removed = store.items.flatMap((item, index) => all || item.checked ? [{ item, index }] : []);
  if (!removed.length) return 0;

  const previousPurchases: ClearUndo['previousPurchases'] = {};
  for (const { item } of removed) {
    if (!item.checked) continue;
    const key = itemKey(item.name);
    const previous = store.purchases[key];
    if (!Object.hasOwn(previousPurchases, key)) previousPurchases[key] = previous ?? null;
    store.purchases[key] = {
      name: item.name,
      emoji: item.emoji,
      count: (previous?.count ?? 0) + 1,
      lastPurchased: purchasedAt,
    };
  }
  store.items = all ? [] : store.items.filter(item => !item.checked);
  store.undo = { removed, previousPurchases };
  return removed.length;
}

export function undoClear(store: Store): number {
  if (!store.undo) return 0;
  const { removed, previousPurchases } = store.undo;
  for (const { item, index } of removed) store.items.splice(index, 0, item);
  for (const [key, previous] of Object.entries(previousPurchases)) {
    if (previous) store.purchases[key] = previous;
    else delete store.purchases[key];
  }
  store.undo = null;
  return removed.length;
}

function matchRank(name: string, query: string): number {
  if (!query || name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(query)) return 2;

  // Try each possible start so a tighter match later in the name counts.
  const [first, ...rest] = query;
  let best = Infinity;
  for (let start = name.indexOf(first); start >= 0; start = name.indexOf(first, start + first.length)) {
    let end = start + first.length;
    for (const character of rest) {
      const index = name.indexOf(character, end);
      if (index < 0) return best;
      end = index + character.length;
    }
    const skipped = end - start - query.length;
    best = Math.min(best, 2 + skipped);
  }
  return best;
}

export function getSuggestions(list: ShoppingList, query: string, limit = 8): Purchase[] {
  const store = selectedStore(list);
  const existing = new Set(store.items.map(item => itemKey(item.name)));
  const search = normalized(query);
  return Object.values(store.purchases)
    .filter(purchase => !existing.has(itemKey(purchase.name)))
    .map(purchase => ({ purchase, rank: matchRank(normalized(purchase.name), search) }))
    .filter(match => Number.isFinite(match.rank))
    .sort((a, b) => a.rank - b.rank || b.purchase.count - a.purchase.count
      || b.purchase.lastPurchased - a.purchase.lastPurchased || a.purchase.name.localeCompare(b.purchase.name))
    .slice(0, limit)
    .map(({ purchase }) => {
      const override = list.emojiOverrides[itemKey(purchase.name)];
      const emoji = override === null ? suggestEmoji(purchase.name) : override ?? purchase.emoji;
      return { ...purchase, emoji };
    });
}
