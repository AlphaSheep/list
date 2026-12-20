import { expect, type CDPSession, type Page } from '@playwright/test';
import { createBdd, type DataTable } from 'playwright-bdd';
import { openFirstRelease, publishUpdate } from './releases';

const { Given, When, Then } = createBdd();

const panel = (page: Page) => page.getByRole('dialog');
const field = (page: Page) => page.locator('#item-entry');
const item = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true });
const suggestion = (page: Page, name: string) =>
  page.getByRole('region', { name: /Buy again|Matching purchases/ }).getByRole('button', { name, exact: true });

async function tap(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).tap();
}

async function pasteList(page: Page, text: string) {
  await field(page).tap();
  await field(page).evaluate((element, pasted) => {
    const input = element as HTMLTextAreaElement;
    const clipboard = new DataTransfer();
    clipboard.setData('text/plain', pasted);
    const event = new ClipboardEvent('paste', { clipboardData: clipboard, bubbles: true, cancelable: true });
    if (input.dispatchEvent(event)) {
      // Synthetic clipboard events leave the browser's text insertion to the test.
      input.setRangeText(pasted);
      input.dispatchEvent(new InputEvent('input', { inputType: 'insertFromPaste', bubbles: true }));
    }
  }, text);
  await tap(page, 'Add item');
}

Given('List app is open', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#store-name')).not.toBeEmpty();
});

Given('List app is open over local network HTTP', async ({ page, baseURL }) => {
  const networkUrl = 'http://list.test/';
  // Keep the browser on a non-loopback origin and serve the app from the test server.
  await page.route(`${networkUrl}**`, async route => {
    const path = new URL(route.request().url()).pathname;
    const response = await route.fetch({ url: new URL(path, baseURL).href });
    await route.fulfill({ response });
  });
  await page.goto(networkUrl);
  expect(await page.evaluate(() => window.isSecureContext)).toBe(false);
  await expect(page.locator('#store-name')).not.toBeEmpty();
});

Given('I have added {string}', async ({ page }, names: string) => {
  await pasteList(page, names.split(', ').join('\n'));
});

Given('I have previously bought {string}', async ({ page }, names: string) => {
  const purchases = names.split(', ');
  await pasteList(page, purchases.join('\n'));
  for (const name of purchases) await item(page, name).tap();
  await tap(page, 'Clear completed items');
});

Given('I have added {int} items', async ({ page }, count: number) => {
  await pasteList(page, Array.from({ length: count }, (_, i) => `Item ${i + 1}`).join('\n'));
});

When('I add a pasted list:', async ({ page }, names: string) => {
  await pasteList(page, names);
});

When('I close the panel', async ({ page }) => tap(page, 'Close'));
When('I tap {string}', async ({ page }, name: string) => tap(page, name));
When('I reload List app', async ({ page }) => { await page.reload(); });

When('I enter {string} and press Enter', async ({ page }, name: string) => {
  await field(page).tap();
  await field(page).fill(name);
  await field(page).press('Enter');
});

When('I tap Enter on the on-screen keyboard', async ({ page }) => {
  // Insert a newline without a keydown, as a virtual keyboard can.
  await page.keyboard.insertText('\n');
});

When('I press Shift+Enter in the entry field', async ({ page }) => {
  await field(page).press('Shift+Enter');
});

When('I continue typing {string}', async ({ page }, text: string) => {
  await page.keyboard.insertText(text);
});

When('I enter {string} and tap Add', async ({ page }, name: string) => {
  await field(page).fill(name);
  await tap(page, 'Add item');
});

Then('the name field stays ready for typing', async ({ page }) => {
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue('');
  await expect(field(page)).toBeInViewport({ ratio: 1 });
});

Then('for {string} I can choose between {string} and {string}', async ({ page }, name: string, current: string, total: string) => {
  const choice = page.getByRole('dialog', { name, exact: true });
  const keep = choice.getByRole('button', { name: 'Keep as is', exact: true });
  const add = choice.getByRole('button', { name: /^Add (?:\d+ )?more$/u });
  await expect(keep.getByText(current, { exact: true })).toBeVisible();
  await expect(add.getByText(total, { exact: true })).toBeVisible();
  await expect(keep).toHaveAccessibleDescription(current);
  await expect(add).toHaveAccessibleDescription(total);
});

When('I tap the amount {string}', async ({ page }, amount: string) => {
  await panel(page).getByText(amount, { exact: true }).tap();
});

When('I dismiss the duplicate choice with Escape', async ({ page }) => {
  const keep = page.getByRole('button', { name: 'Keep as is', exact: true });
  await keep.press('Escape');
  await expect(keep).toBeHidden();
});

Then('my pasted draft is ready to edit:', async ({ page }, draft: string) => {
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue(draft);
});

Then('no text field is focused', async ({ page }) => {
  await expect(page.locator('input:not([type=checkbox]):focus, textarea:focus, [contenteditable=true]:focus')).toHaveCount(0);
});

Then('the {string} button is fully on screen', async ({ page }, name: string) => {
  await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
});

Then('the {string} button is focused and fully on screen', async ({ page }, name: string) => {
  const button = page.getByRole('button', { name, exact: true });
  await expect(button).toBeFocused();
  await expect(button).toBeInViewport({ ratio: 1 });
});

Then('the row for {string} is focused and fully on screen', async ({ page }, name: string) => {
  const checkbox = item(page, name);
  await expect(checkbox).toBeFocused();
  await expect(checkbox).toBeInViewport({ ratio: 1 });
});

Then('the Next time reminder is hidden', async ({ page }) => {
  await expect(page.getByRole('button', { name: /^Next time \(/u })).toBeHidden();
});

Then('the {string} reminder is directly above the add-item box', async ({ page }, name: string) => {
  const reminder = page.getByRole('button', { name, exact: true });
  await expect(reminder).toBeInViewport({ ratio: 1 });
  await expect(field(page)).toBeInViewport({ ratio: 1 });
  const [form, prompt] = await Promise.all([page.locator('#entry-form').boundingBox(), reminder.boundingBox()]);
  expect(prompt!.x).toBeCloseTo(form!.x);
  expect(prompt!.width).toBeCloseTo(form!.width);
  const gap = form!.y - (prompt!.y + prompt!.height);
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThanOrEqual(12);
});

Then('the {string} list is selected', async ({ page }, name: string) => {
  await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
});

Then('the list is empty', async ({ page }) => {
  await expect(page.getByText('Your list is empty')).toBeVisible();
});

When('I tap the row for {string}', async ({ page }, name: string) => {
  await item(page, name).getByText(name, { exact: true }).tap();
});

When('I tick off the first {int} numbered items', async ({ page }, count: number) => {
  for (let index = 1; index <= count; index++) await item(page, `Item ${index}`).tap();
});

When('I tap Undo {int} times', async ({ page }, count: number) => {
  const undo = page.getByRole('button', { name: 'Undo', exact: true });
  for (let index = 0; index < count; index++) {
    await expect(undo).toBeInViewport({ ratio: 1 });
    await undo.tap();
  }
});

Then('Undo offers {string}', async ({ page }, message: string) => {
  await expect(page.getByRole('button', { name: 'Undo', exact: true })).toHaveAccessibleDescription(message);
});

Then('Undo is unavailable', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Undo', exact: true })).toBeHidden();
});

const grip = (page: Page, name: string) => page.getByRole('button', { name: `Actions for ${name}`, exact: true });

async function swipeItem(page: Page, name: string, distance: number, cancel = false) {
  const deferred = page.getByRole('dialog', { name: 'Next time', exact: true });
  const target = await deferred.isVisible()
    ? deferred.getByRole('button', { name: `Add ${name} back to the list`, exact: true })
    : item(page, name);
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let step = 1; step <= 8; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove', touchPoints: [{ x: x + distance * step / 8, y }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
  } finally {
    await cdp.detach();
  }
}

When('I swipe {string} to the left', async ({ page }, name: string) => swipeItem(page, name, -104));
When('I swipe {string} to the right', async ({ page }, name: string) => swipeItem(page, name, 104));
When('I make a short left swipe on {string}', async ({ page }, name: string) => swipeItem(page, name, -42));
When('I cancel a left swipe on {string}', async ({ page }, name: string) => swipeItem(page, name, -104, true));

Then('the items saved for next time are {string}', async ({ page }, names: string) => {
  await expect(page.getByRole('dialog', { name: 'Next time', exact: true }).locator('.item-name'))
    .toHaveText(names.split(', '));
});
When('I press Enter on the item actions for {string}', async ({ page }, name: string) => {
  await grip(page, name).press('Enter');
});

Then('the Next time panel is empty', async ({ page }) => {
  await expect(page.getByRole('dialog', { name: 'Next time', exact: true })
    .getByText('No items set aside for next time.', { exact: true })).toBeVisible();
});

const nextTimeUndo = (page: Page) => page.getByRole('dialog', { name: 'Next time', exact: true })
  .getByRole('button', { name: 'Undo', exact: true });

Then('Undo is focused and fully on screen in Next time', async ({ page }) => {
  const undo = nextTimeUndo(page);
  await expect(undo).toBeFocused();
  await expect(undo).toBeInViewport({ ratio: 1 });
});

When('I undo in the Next time panel', async ({ page }) => {
  const undo = nextTimeUndo(page);
  await expect(undo).toBeInViewport({ ratio: 1 });
  await undo.tap();
});

When('I scroll down by swiping over {string}', async ({ page }, name: string) => {
  const box = (await item(page, name).boundingBox())!;
  const y = box.y + box.height / 2;
  const shopping = page.locator('#shopping');
  const scrollTop = () => shopping.evaluate(node => node.scrollTop);
  const before = await scrollTop();
  const cdp = await page.context().newCDPSession(page);
  try {
    await moveTouch(cdp, box.x + box.width / 2, y, y - 110);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(scrollTop).toBeGreaterThan(before);
  } finally {
    await cdp.detach();
  }
});

Then('all {int} items are still to get', async ({ page }, count: number) => {
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(count);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

async function moveTouch(cdp: CDPSession, x: number, startY: number, endY: number) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: startY }] });
  for (let step = 1; step <= 8; step++) {
    const y = startY + (endY - startY) * step / 8;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
  }
}

async function dragBetween(page: Page, name: string, target: string, offset: number, cancel = false) {
  const source = (await grip(page, name).boundingBox())!;
  const destination = (await grip(page, target).boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  try {
    await moveTouch(cdp, source.x + source.width / 2, source.y + source.height / 2,
      destination.y + destination.height / 2 + offset);
    await expect(page.locator('.drag-preview')).toBeVisible();
    await cdp.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
    await expect(page.locator('.drag-preview')).toHaveCount(0);
  } finally {
    await cdp.detach();
  }
}

When('I drag {string} below {string}', async ({ page }, name: string, target: string) => {
  await dragBetween(page, name, target, 10);
});

When('I drag {string} above {string}', async ({ page }, name: string, target: string) => {
  await dragBetween(page, name, target, -10);
});

When('I cancel a drag of {string} below {string}', async ({ page }, name: string, target: string) => {
  await dragBetween(page, name, target, 10, true);
});

When('I press {string} on the grip for {string}', async ({ page }, key: string, name: string) => {
  await grip(page, name).press(key);
});

When('I drag the first item to the lower edge and hold', async ({ page, context }) => {
  const source = (await grip(page, 'Item 1').boundingBox())!;
  const list = (await page.getByRole('main').boundingBox())!;
  const cdp = await context.newCDPSession(page);
  try {
    await moveTouch(cdp, source.x + source.width / 2, source.y + source.height / 2, list.y + list.height - 7);
    await expect.poll(() => page.getByRole('main').evaluate(main => main.scrollTop)).toBeGreaterThan(100);
  } finally {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  }
});

Then('the list scrolls and the first item was moved down', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'To get' }).locator('.item-name').first()).toHaveText('Item 2');
  await expect.poll(() => page.getByRole('main').evaluate(main => main.scrollTop)).toBeGreaterThan(100);
});

Then('Buy again is unavailable', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Buy again', exact: true })).toBeHidden();
});

When('I add the item from its details', async ({ page }) => {
  await panel(page).getByRole('button', { name: 'Add item', exact: true }).tap();
});

Then('the items to get are {string}', async ({ page }, names: string) => {
  await expect(page.getByRole('region', { name: 'To get' }).locator('.item-name')).toHaveText(names.split(', '));
  await expect(page.getByRole('region', { name: 'To get' }).getByRole('checkbox', { checked: false }))
    .toHaveCount(names.split(', ').length);
});

Then('the completed items are {string}', async ({ page }, names: string) => {
  await expect(page.getByRole('region', { name: 'Completed' }).locator('.item-name')).toHaveText(names.split(', '));
  await expect(page.getByRole('region', { name: 'Completed' }).getByRole('checkbox', { checked: true }))
    .toHaveCount(names.split(', ').length);
});

Then('completed names are struck through', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Completed' }).locator('.item-name').first())
    .toHaveCSS('text-decoration-line', 'line-through');
});

When('the keyboard leaves little room for the editor', async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 280 });
});

Then('I can see both Save item and Close at the top right', async ({ page }) => {
  const header = panel(page).locator('header');
  const save = header.getByRole('button', { name: 'Save item' });
  const close = header.getByRole('button', { name: 'Close' });
  await expect(save).toBeInViewport({ ratio: 1 });
  await expect(close).toBeInViewport({ ratio: 1 });
  const left = (await save.boundingBox())!;
  const right = (await close.boundingBox())!;
  expect(left.x).toBeGreaterThan(page.viewportSize()!.width / 2);
  expect(right.x).toBeGreaterThanOrEqual(left.x + left.width);
  expect(right.y).toBeLessThan(80);
});

Then("the {word} name I'm editing is {string}", async ({ page }, kind: string, name: string) => {
  const input = panel(page).getByRole('textbox', { name: kind + ' name' });
  await expect(input).toBeFocused();
  await expect(input).toBeInViewport({ ratio: 1 });
  await expect(input).toHaveValue(name);
});

When('I rename the item to {string}', async ({ page }, name: string) => {
  await panel(page).getByRole('textbox', { name: 'Item name' }).fill(name);
});

When('I set the emoji to {string} and the note to {string}', async ({ page }, emoji: string, note: string) => {
  await panel(page).getByRole('textbox', { name: 'Emoji', exact: true }).fill(emoji);
  await panel(page).getByRole('textbox', { name: 'Quantity or note' }).fill(note);
});

Then('the quantity or note field contains {string}', async ({ page }, note: string) => {
  await expect(panel(page).getByRole('textbox', { name: 'Quantity or note' })).toHaveValue(note);
});

Then('{string} shows {string} and the note {string}', async ({ page }, name: string, emoji: string, note: string) => {
  await expect(item(page, name).locator('.item-emoji')).toHaveText(emoji);
  await expect(item(page, name).locator('.item-note')).toHaveText(note);
  const escapedNote = note.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  await expect(item(page, name)).toHaveAccessibleDescription(new RegExp(`^${escapedNote}(?: |$)`, 'u'));
});

Then('{string} shows {string} with no note', async ({ page }, name: string, emoji: string) => {
  await expect(item(page, name).locator('.item-emoji')).toHaveText(emoji);
  await expect(item(page, name).locator('.item-note')).toHaveCount(0);
});

When('I tap the suggestion {string}', async ({ page }, name: string) => {
  await suggestion(page, name).tap();
});

Then('{string} is suggested', async ({ page }, name: string) => {
  await expect(suggestion(page, name)).toBeVisible();
});

Then('the matching purchases in order are {string}', async ({ page }, names: string) => {
  const matches = page.getByRole('region', { name: 'Matching purchases' });
  await expect(matches.locator('.suggestion-name')).toHaveText(names.split(', '));
});

Then('{string} is not suggested', async ({ page }, name: string) => {
  await expect(suggestion(page, name)).toHaveCount(0);
});

When('I type {string} in the entry field', async ({ page }, value: string) => {
  await field(page).fill(value);
});

When('I erase the query', async ({ page }) => {
  await field(page).clear();
});

When('I open the shop picker', async ({ page }) => {
  await page.locator('#store-trigger').tap();
});

When('I follow the GitHub link', async ({ page, context }) => {
  await context.route('https://github.com/**', route => route.fulfill({ body: 'GitHub' }));
  const link = panel(page).getByRole('link', { name: /GitHub/ });
  await expect(link).toBeInViewport({ ratio: 1 });
  await link.tap();
});

Then('the project opens in a new tab', async ({ page, context }) => {
  await expect.poll(() => context.pages().map(tab => tab.url())).toContain('https://github.com/AlphaSheep/list');
  await expect(panel(page)).toBeVisible();
});

When('I name the shop {string}', async ({ page }, name: string) => {
  await panel(page).getByRole('textbox', { name: 'Shop name' }).fill(name);
});

When('I create the shop {string}', async ({ page }, name: string) => {
  await page.locator('#store-trigger').tap();
  await tap(page, 'New shop');
  await panel(page).getByRole('textbox', { name: 'Shop name' }).fill(name);
  await tap(page, 'Create shop');
});

When('I select the shop {string}', async ({ page }, name: string) => {
  await page.locator('#store-trigger').tap();
  await panel(page).getByRole('button', { name, exact: true }).tap();
});

Then('the shop picker omits {string}', async ({ page }, name: string) => {
  await expect(panel(page).getByRole('button', { name, exact: true })).toHaveCount(0);
});

const departmentColors = (page: Page) => page.getByRole('dialog', { name: 'List actions' })
  .getByRole('checkbox', { name: 'Department colours', exact: true });

Then('the {string} action is unavailable', async ({ page }, name: string) => {
  await expect(panel(page).getByRole('button', { name, exact: true })).toHaveCount(0);
});

Given('my shop was saved before department colours were available', async ({ page }) => {
  await page.evaluate(() => {
    const key = 'basket.list.v1';
    const list = JSON.parse(localStorage.getItem(key)!);
    for (const shop of list.stores) delete shop.departmentColors;
    localStorage.setItem(key, JSON.stringify(list));
  });
  await page.reload();
});

Then('the department colours checkbox is on and fully on screen', async ({ page }) => {
  await expect(departmentColors(page)).toBeChecked();
  await expect(departmentColors(page)).toBeInViewport({ ratio: 1 });
});

When('I tap the department colours checkbox', async ({ page }) => {
  await departmentColors(page).tap();
});

Then('the department colours checkbox is off and focused', async ({ page }) => {
  await expect(departmentColors(page)).not.toBeChecked();
  await expect(departmentColors(page)).toBeFocused();
});

async function departmentGradient(page: Page, name: string, department: string) {
  const checkbox = item(page, name);
  const row = page.getByRole('listitem').filter({ has: checkbox });
  await expect(checkbox).toHaveAccessibleDescription(new RegExp(`(?:^| )${department}$`, 'u'));
  await expect(row).toHaveCSS('background-image', /linear-gradient/);
  return row.evaluate(node => getComputedStyle(node).backgroundImage);
}

Then('I can tell these departments apart by their row backgrounds:', async ({ page }, table: DataTable) => {
  const gradients = new Set<string>();
  for (const { Item, Department } of table.hashes()) {
    gradients.add(await departmentGradient(page, Item, Department));
  }
  expect(gradients.size).toBe(table.hashes().length);
});

Then('{string} has the {string} row gradient', async ({ page }, name: string, department: string) => {
  await departmentGradient(page, name, department);
});

Then('{string} has no row gradient', async ({ page }, name: string) => {
  await expect(page.getByRole('listitem').filter({ has: item(page, name) })).toHaveCSS('background-image', 'none');
});

const rememberedGradient = new WeakMap<Page, string>();

async function headerGradient(page: Page) {
  const header = page.getByRole('banner');
  await expect(header).toHaveCSS('background-image', /gradient/);
  return header.evaluate(node => getComputedStyle(node).backgroundImage);
}

Given("I remember the current shop's header gradient", async ({ page }) => {
  rememberedGradient.set(page, await headerGradient(page));
});

Then('the shop has a different header gradient', async ({ page }) => {
  expect(await headerGradient(page)).not.toBe(rememberedGradient.get(page));
});

Then('the shop has its original header gradient', async ({ page }) => {
  expect(await headerGradient(page)).toBe(rememberedGradient.get(page));
});

Then('the shop selector and {string} are fully on screen', async ({ page }, count: string) => {
  const header = page.getByRole('banner');
  await expect(header.locator('#store-trigger')).toBeInViewport({ ratio: 1 });
  await expect(header.getByText(count)).toBeInViewport({ ratio: 1 });
});

const scrolledTo = 785;

When('I scroll partway down the shopping list', async ({ page }) => {
  await page.getByRole('main').evaluate((element, scrollTop) => { element.scrollTop = scrollTop; }, scrolledTo);
  await expect.poll(() => page.getByRole('main').evaluate(element => element.scrollTop)).toBe(scrolledTo);
});

When('I suspend and resume List app', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  try {
    await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
    await cdp.send('Page.setWebLifecycleState', { state: 'active' });
  } finally {
    await cdp.detach();
  }
});

Then('the shopping list is at the same scroll position', async ({ page }) => {
  await expect.poll(() => page.getByRole('main').evaluate(element => element.scrollTop)).toBe(scrolledTo);
});

Given('I have the original List app open', async ({ page }) => {
  await openFirstRelease(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
});

When('I start typing {string}', async ({ page }, name: string) => {
  await field(page).tap();
  await page.keyboard.insertText(name);
});

Then('the name field still contains {string} and has focus', async ({ page }, draft: string) => {
  await expect(field(page)).toHaveValue(draft);
  await expect(field(page)).toBeFocused();
});

When('I go offline', async ({ context }) => {
  await context.setOffline(true);
});

When('a complete update is available', async ({ page }) => {
  expect(await publishUpdate(page, 'complete')).toBe('installed');
});

When('an update is missing an app icon', async ({ page }) => {
  expect(await publishUpdate(page, 'missing icon')).toBe('redundant');
});

Then('the page title and manifest both show {string}', async ({ page }, name: string) => {
  await expect(page).toHaveTitle(`${name} · Shopping list`);
  const manifest = await page.locator('link[rel="manifest"]').evaluate(async (link: HTMLLinkElement) => {
    const response = await fetch(link.href);
    return response.json();
  });
  expect(manifest.name).toBe(name);
});

Then('the app update button is hidden', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Update app', exact: true })).toBeHidden();
});

Then('the install manifest leaves the navigation bar color to the device', async ({ page }) => {
  const manifest = await page.locator('link[rel="manifest"]').evaluate(async (link: HTMLLinkElement) => {
    const response = await fetch(link.href);
    return response.json();
  });
  expect(manifest).not.toHaveProperty('theme_color');
});

Given('the offline app shell is ready', async ({ page }) => {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
});

Given('the host still serves an outdated copy of the app page', async ({ context }) => {
  await context.route('**/index.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/\.\/assets\/[^"\s]+\.(js|css)/g, './assets/previous-release.$1');
    await route.fulfill({ response, body: html });
  });
});

When('I go offline and reopen List app', async ({ page, context }) => {
  const url = page.url();
  await context.setOffline(true);
  await page.goto('about:blank');
  await page.goto(url);
});

Then('the add field is at the bottom of the screen', async ({ page }) => {
  await expect(field(page)).toBeInViewport({ ratio: 1 });
  const dock = page.getByRole('contentinfo');
  await expect.poll(() => dock.evaluate(footer => window.innerHeight - footer.getBoundingClientRect().bottom))
    .toBeCloseTo(0, 0);
});

Then('the install manifest and app icons load', async ({ page }) => {
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')!;
    const manifest = await (await fetch(link.href)).json();
    const icons = await Promise.all(manifest.icons.map(async (icon: { src: string; sizes: string }) => {
      const image = new Image();
      image.src = new URL(icon.src, link.href).href;
      await image.decode();
      return { size: `${image.naturalWidth}x${image.naturalHeight}`, declared: icon.sizes };
    }));
    return { display: manifest.display, start: manifest.start_url, icons };
  });
  expect(manifest).toEqual({
    display: 'standalone', start: './',
    icons: [{ size: '192x192', declared: '192x192' }, { size: '512x512', declared: '512x512' }],
  });
});

Then('the mobile layout has readable, tappable rows and controls in both themes', async ({ page }) => {
  const colors = [];
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    colors.push(await page.locator('body').evaluate(body => getComputedStyle(body).color));
    const row = item(page, 'Milk');
    const box = (await row.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(190);
    expect(box.y).toBeLessThan(75);
    expect((await grip(page, 'Milk').boundingBox())!.width).toBeGreaterThanOrEqual(44);
    await expect(page.getByRole('heading', { name: 'Shopping list' })).toHaveCount(0);
    await expect(row.locator('.item-note')).toBeVisible();
    await expect(row.locator('.item-note')).toHaveCSS('font-size', '14px');
    await expect(item(page, 'Apples').locator('.item-name')).toHaveCSS('text-decoration-line', 'line-through');

    const add = (await field(page).boundingBox())!;
    expect(add.height).toBeGreaterThanOrEqual(44);
    expect(add.y + add.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
    expect(await page.getByRole('main').evaluate(main => main.scrollWidth)).toBe(page.viewportSize()!.width);
  }
  expect(colors[0]).not.toBe(colors[1]);
});

Then('{string} is the first item to get', async ({ page }, name: string) => {
  await expect(page.getByRole('region', { name: 'To get' }).getByRole('checkbox').first())
    .toHaveAccessibleName(name);
});

Then('the row for {string} is in view', async ({ page }, name: string) => {
  await expect(item(page, name)).toBeInViewport({ ratio: 1 });
});
