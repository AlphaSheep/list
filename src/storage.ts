import { createList, type ShoppingList } from './domain.ts';
import { migrateClearUndo } from './history.ts';

const listKey = 'basket.list.v1';
const scrollKey = 'basket.scroll.v1';

function read<T>(storage: Storage, key: string): T | undefined {
  try {
    const raw = storage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function write(storage: Storage, key: string, value: unknown): boolean {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadList(storage: Storage): ShoppingList {
  const list = read<ShoppingList>(storage, listKey);
  if (!Array.isArray(list?.stores) || !list.stores.length) return createList();
  for (const [index, shop] of list.stores.entries()) {
    shop.colorIndex ??= index;
    shop.departmentColors ??= true;
    shop.deferred ??= [];
  }
  migrateClearUndo(list);
  return list;
}

export function saveList(storage: Storage, list: ShoppingList): boolean {
  return write(storage, listKey, list);
}

export function loadScrollPositions(storage: Storage): Record<string, number> {
  return read(storage, scrollKey) ?? {};
}

export function saveScrollPositions(storage: Storage, positions: Record<string, number>): boolean {
  return write(storage, scrollKey, positions);
}
