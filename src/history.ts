import { undoClear, type ShoppingList, type Store, type UndoAction } from './domain.ts';

const historyLimit = 10;

// Item changes replace rows and arrays so earlier entries can share their values.
export function shopSnapshot({ id, items, deferred }: Store): UndoAction['shops'][number] {
  return { id, items, deferred };
}

export function recordUndo(list: ShoppingList, action: UndoAction) {
  list.undoHistory.push(action);
  if (list.undoHistory.length > historyLimit) list.undoHistory.shift();
  list.undoDismissed = false;
}

export function undoLast(list: ShoppingList) {
  const action = list.undoHistory.pop();
  if (!action) return;
  for (const { id, items, deferred, purchases } of action.shops) {
    const shop = list.stores.find(shop => shop.id === id)!;
    shop.items = items;
    shop.deferred = deferred;
    if (purchases) shop.purchases = purchases;
  }
  if (action.emojiOverrides) list.emojiOverrides = action.emojiOverrides;
  return action;
}

export function forgetDeletedShop(list: ShoppingList, id: string) {
  // Restoring an earlier snapshot could also reverse part of a move to or from this shop.
  const lastAffected = list.undoHistory.map(action => action.shops.some(shop => shop.id === id)).lastIndexOf(true);
  list.undoHistory.splice(0, lastAffected + 1);
}

export function migrateClearUndo(list: ShoppingList) {
  if (list.undoHistory) return;
  list.undoHistory = [];
  // Legacy clears had no shared ordering. Offer the selected shop's clear first.
  const shops = [...list.stores].sort((a, b) => Number(a.id === list.selectedId) - Number(b.id === list.selectedId));
  for (const shop of shops) {
    if (!shop.undo) continue;
    const before = { ...shop, items: [...shop.items], purchases: { ...shop.purchases } };
    const scrollTop = shop.undo.scrollTop;
    const count = undoClear(before);
    shop.undo = null;
    recordUndo(list, {
      message: `${count} ${count === 1 ? 'item' : 'items'} cleared`,
      shops: [{ ...shopSnapshot(before), purchases: before.purchases }],
      scrollTop,
      focusKey: scrollTop === undefined ? 'clear-completed' : undefined,
    });
  }
}
