import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearCompleted, createList, createStore, defaultEmoji, deleteStore, getSuggestions,
  moveItem, parseItemEntries, rememberEmoji, selectedStore, undoClear, type Item,
} from '../../src/domain.ts';

function item(name: string, checked = false, emoji = '', note = ''): Item {
  return { id: name, name, checked, emoji, note };
}

test('normalises newlines and ignores blank pasted lines', () => {
  assert.deepEqual(parseItemEntries(' Milk \r\n\r\n Bread\nEggs\r Rice '),
    ['Milk', 'Bread', 'Eggs', 'Rice'].map(name => ({ name, note: '' })));
  assert.deepEqual(parseItemEntries('  \n \t'), []);
});

test('separates a trailing lowercase x and digits from the item name', () => {
  assert.deepEqual(parseItemEntries(' Milk  x12  \n Bread\tx03\nUSBx2\nTea X2\nLemons x2 loose\n x2 '), [
    { name: 'Milk', note: 'x12' },
    { name: 'Bread', note: 'x03' },
    { name: 'USBx2', note: '' },
    { name: 'Tea X2', note: '' },
    { name: 'Lemons x2 loose', note: '' },
    { name: 'x2', note: '' },
  ]);
});

test('separates a leading count followed by an item name', () => {
  assert.deepEqual(parseItemEntries('2x Milk\n12x\tEggs if on special\n2x\n2xUSB cable\n2X Tea'), [
    { name: 'Milk', note: '2x' },
    { name: 'Eggs', note: '12x if on special' },
    { name: '2x', note: '' },
    { name: '2xUSB cable', note: '' },
    { name: '2X Tea', note: '' },
  ]);
});

test('extracts whole measurements and conditions while preserving their wording', () => {
  assert.deepEqual(parseItemEntries('1,5 L Milk IF on special\nChicken 0.5 kg\nEggs x2 if fresh\nCheese if under 500g'), [
    { name: 'Milk', note: '1,5 L IF on special' },
    { name: 'Chicken', note: '0.5 kg' },
    { name: 'Eggs', note: 'x2 if fresh' },
    { name: 'Cheese', note: 'if under 500g' },
  ]);
  const names = ['500g', '1 L', 'Milk500g', '500gMilk', 'Cereal 500g box', 'Cereal 500', 'Low lift bin', 'Cheese if', 'If on special'];
  assert.deepEqual(parseItemEntries(names.join('\n')), names.map(name => ({ name, note: '' })));
});

test('suggests whole words and prefers more specific phrases', () => {
  const list = createList();
  assert.equal(defaultEmoji(list, 'Extra orange juice'), '🧃');
  assert.equal(defaultEmoji(list, 'Cherry tomatoes (on special)'), '🍅');
  assert.equal(defaultEmoji(list, 'Raspberry ice cream'), '🍦');
  assert.equal(defaultEmoji(list, 'Coconut milk'), '🥛');
  assert.equal(defaultEmoji(list, 'Strawberry fruit leather'), '🍬');
  assert.equal(defaultEmoji(list, 'Lemon salad dressing'), '🫙');
  assert.equal(defaultEmoji(list, 'Applewood'), '');
  assert.equal(defaultEmoji(list, 'Notebook stand'), '📓');
  assert.equal(defaultEmoji(list, 'Umbrella'), '☂️');
  assert.equal(defaultEmoji(list, 'Umbrellabird'), '');
});

test('suggests emojis for regional names, abbreviations and household shopping', () => {
  const list = createList();
  const examples = [
    ['Tenderstem broccoli', '🥦'],
    ['Mini brinjals', '🍆'],
    ['Pink slicing tomatoes', '🍅'],
    ['Shredded slaw with fennel', '🌿'],
    ['Stir-fry vegetables with broccoli', '🫛'],
    ['6x Naartjies', '🍊'],
    ['Marinated wors links', '🌭'],
    ['Droe\u0308wors sticks', '🥩'],
    ['Sliced jalapenos', '🌶️'],
    ['Sugar-free ７‑Up', '🥤'],
    ['Mini flour tortillas', '🌯'],
    ['Small glass mixing bowl', '🥣'],
    ['Old newspapers', '📰'],
    ['Recycled moving boxes', '📦'],
    ['Organic bone-meal pellets', '🪴'],
    ['Seedling potting mix', '🪴'],
  ];
  for (const [name, emoji] of examples) {
    assert.equal(defaultEmoji(list, name), emoji, name);
  }
});

test('remembers custom and explicitly empty emojis under the normalised name', () => {
  const list = createList();
  rememberEmoji(list, ' Milk ', '🐄');
  assert.equal(defaultEmoji(list, 'milk'), '🐄');
  rememberEmoji(list, 'milk', '');
  assert.equal(defaultEmoji(list, 'MILK'), '');
  rememberEmoji(list, 'milk', null);
  assert.equal(defaultEmoji(list, 'MILK'), '🥛');
});

test('moving across multiple positions keeps the other section’s items in their slots', () => {
  const store = selectedStore(createList());
  store.items = [item('Milk'), item('Bread', true), item('Rice'), item('Apples', true), item('Eggs')];

  assert.equal(moveItem(store, 'Milk', 2), true);
  assert.deepEqual(store.items.map(({ name }) => name), ['Rice', 'Bread', 'Eggs', 'Apples', 'Milk']);
  assert.equal(moveItem(store, 'Bread', -1), false);
  assert.equal(moveItem(store, 'Apples', 0), true);
  assert.equal(moveItem(store, 'Unknown', 1), false);
  assert.deepEqual(store.items.map(({ name }) => name), ['Rice', 'Apples', 'Eggs', 'Bread', 'Milk']);
  store.items[1].checked = false;
  assert.deepEqual(store.items.filter(entry => !entry.checked).map(({ name }) => name), ['Rice', 'Apples', 'Eggs', 'Milk']);
});

test('clearing purchases counts completed rows and undo restores exact prior totals and order', () => {
  const list = createList();
  const store = selectedStore(list);
  store.items = [item('Milk', true, '🥛')];
  assert.equal(clearCompleted(store, 100), 1);

  const before = [item('Bread'), item('Milk', true, '🥛', '×2'), item('Rice'), item('milk', true), item('Eggs', true)];
  store.items = before.slice();
  assert.equal(clearCompleted(store, 200), 3);
  assert.deepEqual(store.items.map(({ name }) => name), ['Bread', 'Rice']);
  assert.deepEqual(getSuggestions(list, '').map(({ name, count, lastPurchased }) => [name, count, lastPurchased]),
    [['milk', 3, 200], ['Eggs', 1, 200]]);
  assert.equal(clearCompleted(store, 300), 0);

  store.items.push(item('Tea'));
  assert.equal(undoClear(store), 3);
  assert.deepEqual(store.items, [...before, item('Tea')]);
  assert.deepEqual(Object.values(store.purchases), [{ name: 'Milk', emoji: '🥛', count: 1, lastPurchased: 100 }]);
  assert.equal(undoClear(store), 0);
});

test('suggestions rank by frequency and recency, and exclude all current items', () => {
  const list = createList();
  const store = selectedStore(list);
  store.items = [item('Black tea', true), item('Green tea', true), item('Milk', true, '🥛', '×2')];
  clearCompleted(store, 100);
  store.items = [item('Black tea', true), item('Camomile tea', true)];
  clearCompleted(store, 200);
  store.items = [item('Rooibos tea', true)];
  clearCompleted(store, 300);

  assert.deepEqual(getSuggestions(list, ' TEA ').map(({ name }) => name),
    ['Black tea', 'Rooibos tea', 'Camomile tea', 'Green tea']);
  store.items = [item(' BLACK  TEA '), item('ROOIBOS TEA', true)];
  assert.deepEqual(getSuggestions(list, 'tea', 1).map(({ name }) => name), ['Camomile tea']);
  rememberEmoji(list, 'milk', '🐄');
  assert.deepEqual(getSuggestions(list, 'milk'), [{ name: 'Milk', emoji: '🐄', count: 1, lastPurchased: 100 }]);
  rememberEmoji(list, 'milk', null);
  assert.equal(getSuggestions(list, 'milk')[0].emoji, '🥛');
  assert.deepEqual(getSuggestions(list, 'milk nope'), []);

  list.stores.push(createStore('market', 'Market'));
  list.selectedId = 'market';
  assert.deepEqual(getSuggestions(list, ''), []);
});

test('search ranks exact, prefix, contiguous and tighter letter matches ahead of purchase history', () => {
  const list = createList();
  const shop = selectedStore(list);
  const names = ['Milk', 'Milk chocolate', 'Coconut milk', 'Mixed mild kale', 'Mini leeks'];
  for (const [index, name] of names.entries()) {
    shop.items = [item(name, true)];
    clearCompleted(shop, index);
  }
  shop.items = [item('Mini leeks', true)];
  clearCompleted(shop, 100);

  assert.deepEqual(getSuggestions(list, ' MILK ').map(purchase => purchase.name), names);
  assert.equal(getSuggestions(list, 'milk', 1)[0].name, 'Milk');
  assert.equal(getSuggestions(list, '', 1)[0].name, 'Mini leeks');
});

test('deleting a store keeps a valid selection and can remove the last list', () => {
  const list = createList();
  selectedStore(list).items.push(item('Bread'));
  list.stores.push(createStore('market', 'Market'));
  list.selectedId = 'market';
  deleteStore(list, 'market');
  assert.equal(list.selectedId, 'groceries');
  assert.deepEqual(selectedStore(list).items, [item('Bread')]);

  deleteStore(list, 'groceries');
  assert.deepEqual(list.stores, [createStore('groceries', 'Groceries')]);
  assert.equal(list.selectedId, 'groceries');
});
