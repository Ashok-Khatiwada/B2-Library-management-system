import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * @api {get} /api/books Get all books
 */
router.get('/', (req, res) => {
  const { genre, available } = req.query;
  let query = 'SELECT * FROM books WHERE 1=1';
  const params = [];

  if (genre) {
    query += ' AND genre = ?';
    params.push(genre);
  }

  if (available !== undefined) {
    query += ' AND available = ?';
    params.push(Number(available));
  }

  const books = db.prepare(query).all(...params);
  res.json(books);
});

/**
 * @api {get} /api/books/:id Get a single book
 */
router.get('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);

  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }

  res.json(book);
});

/**
 * @api {post} /api/books Create a new book
 */
router.post('/', (req, res) => {
  const { title, author, genre, year, available = 1 } = req.body;

  if (!title || !author || !genre || !year) {
    return res.status(400).json({
      error: 'title, author, genre, and year are required',
    });
  }

  const stmt = db.prepare(
    'INSERT INTO books (title, author, genre, year, available) VALUES (?, ?, ?, ?, ?)'
  );

  const result = stmt.run(
    title,
    author,
    genre,
    Number(year),
    Number(available)
  );

  const newBook = db
    .prepare('SELECT * FROM books WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json(newBook);
});

/**
 * @api {put} /api/books/:id Update a book
 */
router.put('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);

  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }

  const { title, author, genre, year, available } = req.body;

  const updated = {
    title: title ?? book.title,
    author: author ?? book.author,
    genre: genre ?? book.genre,
    year: year ?? book.year,
    available:
      available !== undefined ? Number(available) : book.available,
  };

  db.prepare(
    'UPDATE books SET title=?, author=?, genre=?, year=?, available=? WHERE id=?'
  ).run(
    updated.title,
    updated.author,
    updated.genre,
    updated.year,
    updated.available,
    req.params.id
  );

  const updatedBook = db
    .prepare('SELECT * FROM books WHERE id = ?')
    .get(req.params.id);

  res.json(updatedBook);
});

/**
 * @api {delete} /api/books/:id Delete a book
 */
router.delete('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);

  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }

  db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);

  res.json({
    message: `Book with id ${req.params.id} deleted successfully`,
  });
});

export default router;