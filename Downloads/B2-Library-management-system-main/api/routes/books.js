// routes/books.js
import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * @api {get} /api/books Get all books
 * @apiName GetBooks
 * @apiGroup Books
 * @apiVersion 1.0.0
 *
 * @apiQuery {String} [genre]     Filter by genre (e.g. Fiction, Science)
 * @apiQuery {Number} [available] Filter by availability. 1 = available, 0 = checked out
 *
 * @apiSuccess {Object[]} books            List of books
 * @apiSuccess {Number}   books.id         Book ID
 * @apiSuccess {String}   books.title      Title of the book
 * @apiSuccess {String}   books.author     Author name
 * @apiSuccess {String}   books.genre      Genre
 * @apiSuccess {Number}   books.year       Publication year
 * @apiSuccess {Number}   books.available  1 if available, 0 if checked out
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   [
 *     {
 *       "id": 1,
 *       "title": "The Great Gatsby",
 *       "author": "F. Scott Fitzgerald",
 *       "genre": "Fiction",
 *       "year": 1925,
 *       "available": 1
 *     }
 *   ]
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
 * @apiName GetBook
 * @apiGroup Books
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Book's unique ID
 *
 * @apiSuccess {Number} id         Book ID
 * @apiSuccess {String} title      Title of the book
 * @apiSuccess {String} author     Author name
 * @apiSuccess {String} genre      Genre
 * @apiSuccess {Number} year       Publication year
 * @apiSuccess {Number} available  1 if available, 0 if checked out
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 1,
 *     "title": "The Great Gatsby",
 *     "author": "F. Scott Fitzgerald",
 *     "genre": "Fiction",
 *     "year": 1925,
 *     "available": 1
 *   }
 *
 * @apiError BookNotFound The book with the given ID was not found.
 * @apiErrorExample {json} 404-Error:
 *   HTTP/1.1 404 Not Found
 *   { "error": "Book not found" }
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
 * @apiName CreateBook
 * @apiGroup Books
 * @apiVersion 1.0.0
 *
 * @apiBody {String} title           Title of the book
 * @apiBody {String} author          Author name
 * @apiBody {String} genre           Genre (e.g. Fiction, Science)
 * @apiBody {Number} year            Publication year
 * @apiBody {Number} [available=1]   1 = available, 0 = checked out
 *
 * @apiSuccess (201) {Number} id         Book ID
 * @apiSuccess (201) {String} title      Title of the book
 * @apiSuccess (201) {String} author     Author name
 * @apiSuccess (201) {String} genre      Genre
 * @apiSuccess (201) {Number} year       Publication year
 * @apiSuccess (201) {Number} available  Availability status
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 4,
 *     "title": "Dune",
 *     "author": "Frank Herbert",
 *     "genre": "Fiction",
 *     "year": 1965,
 *     "available": 1
 *   }
 *
 * @apiError MissingFields title, author, genre, and year are all required.
 * @apiErrorExample {json} 400-Error:
 *   HTTP/1.1 400 Bad Request
 *   { "error": "title, author, genre, and year are required" }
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
  const result = stmt.run(title, author, genre, Number(year), Number(available));
  const newBook = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(newBook);
});

/**
 * @api {put} /api/books/:id Update a book
 * @apiName UpdateBook
 * @apiGroup Books
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id  Book's unique ID
 *
 * @apiBody {String} [title]      New title
 * @apiBody {String} [author]     New author
 * @apiBody {String} [genre]      New genre
 * @apiBody {Number} [year]       New publication year
 * @apiBody {Number} [available]  New availability — 1 or 0
 *
 * @apiSuccess {Number} id         Book ID
 * @apiSuccess {String} title      Updated title
 * @apiSuccess {String} author     Updated author
 * @apiSuccess {String} genre      Updated genre
 * @apiSuccess {Number} year       Updated year
 * @apiSuccess {Number} available  Updated availability
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 1,
 *     "title": "The Great Gatsby",
 *     "author": "F. Scott Fitzgerald",
 *     "genre": "Fiction",
 *     "year": 1925,
 *     "available": 0
 *   }
 *
 * @apiError BookNotFound The book with the given ID was not found.
 * @apiErrorExample {json} 404-Error:
 *   HTTP/1.1 404 Not Found
 *   { "error": "Book not found" }
 */
router.put('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }
  const { title, author, genre, year, available } = req.body;
  const updated = {
    title:     title     ?? book.title,
    author:    author    ?? book.author,
    genre:     genre     ?? book.genre,
    year:      year      ?? book.year,
    available: available !== undefined ? Number(available) : book.available,
  };
  db.prepare(
    'UPDATE books SET title=?, author=?, genre=?, year=?, available=? WHERE id=?'
  ).run(updated.title, updated.author, updated.genre, updated.year, updated.available, req.params.id);
  const updatedBook = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  res.json(updatedBook);
});

/**
 * @api {delete} /api/books/:id Delete a book
 * @apiName DeleteBook
 * @apiGroup Books
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id  Book's unique ID
 *
 * @apiSuccess {String} message  Confirmation message
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   { "message": "Book with id 1 deleted successfully" }
 *
 * @apiError BookNotFound The book with the given ID was not found.
 * @apiErrorExample {json} 404-Error:
 *   HTTP/1.1 404 Not Found
 *   { "error": "Book not found" }
 */
router.delete('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }
  db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
  res.json({ message: `Book with id ${req.params.id} deleted successfully` });
});

export default router;