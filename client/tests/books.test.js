import { Selector } from 'testcafe';

const BASE_URL = 'http://localhost:5173';

fixture('Library Client').page(BASE_URL);

test('page loads and shows books', async t => {
  const cards = Selector('[data-testid="book-card"]');

  await t.expect(cards.count).gt(0);
});

test('add modal opens', async t => {
  const addBtn = Selector('[data-testid="add-book-btn"]');
  const modal = Selector('[data-testid="book-modal"]');

  await t.click(addBtn);
  await t.expect(modal.exists).ok();
});

test('add a new book', async t => {
  const addBtn = Selector('[data-testid="add-book-btn"]');
  const title = Selector('[data-testid="book-title"]');
  const author = Selector('[data-testid="book-author"]');
  const genre = Selector('[data-testid="book-genre"]');
  const year = Selector('[data-testid="book-year"]');
  const save = Selector('[data-testid="save-book"]');

  const unique = 'Test Book ' + Date.now();

  await t.click(addBtn);
  await t.typeText(title, unique);
  await t.typeText(author, 'Tester');
  await t.typeText(genre, 'Test');
  await t.typeText(year, '2024');
  await t.click(save);

  await t.expect(Selector('body').innerText).contains(unique);
});

test('search works', async t => {
  const search = Selector('[data-testid="search-input"]');

  await t.typeText(search, 'Dune');

  await t.expect(Selector('body').innerText).contains('Dune');
});
