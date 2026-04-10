import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, 'library.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT NOT NULL,
    year INTEGER NOT NULL,
    available INTEGER DEFAULT 1
  );
`);

const insert = db.prepare(
  `INSERT INTO books (title, author, genre, year, available) VALUES (?, ?, ?, ?, ?)`
);

const books = [
  ['The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 1937, 1],
  ['1984', 'George Orwell', 'Dystopian', 1949, 1],
  ['Dune', 'Frank Herbert', 'Sci-Fi', 1965, 0],
  ['Brave New World', 'Aldous Huxley', 'Dystopian', 1932, 1],
  ['The Great Gatsby', 'F. Scott Fitzgerald', 'Classic', 1925, 1],
  ['To Kill a Mockingbird', 'Harper Lee', 'Classic', 1960, 1],
  ['Harry Potter and the Philosopher\'s Stone', 'J.K. Rowling', 'Fantasy', 1997, 0],
  ['The Da Vinci Code', 'Dan Brown', 'Thriller', 2003, 1],
  ['Gone Girl', 'Gillian Flynn', 'Thriller', 2012, 1],
  ['The Alchemist', 'Paulo Coelho', 'Fiction', 1988, 1],
  ['Sapiens', 'Yuval Noah Harari', 'Non-Fiction', 2011, 1],
  ['Atomic Habits', 'James Clear', 'Self-Help', 2018, 0],
  ['The Lean Startup', 'Eric Ries', 'Business', 2011, 1],
  ['Clean Code', 'Robert C. Martin', 'Technology', 2008, 1],
  ['The Pragmatic Programmer', 'David Thomas', 'Technology', 1999, 1],
  ['Deep Work', 'Cal Newport', 'Self-Help', 2016, 1],
  ['Thinking Fast and Slow', 'Daniel Kahneman', 'Psychology', 2011, 0],
  ['The Subtle Art of Not Giving a F*ck', 'Mark Manson', 'Self-Help', 2016, 1],
  ['Educated', 'Tara Westover', 'Memoir', 2018, 1],
  ['The Road', 'Cormac McCarthy', 'Fiction', 2006, 1],
  ['Neuromancer', 'William Gibson', 'Sci-Fi', 1984, 1],
  ['Foundation', 'Isaac Asimov', 'Sci-Fi', 1951, 1],
];

const insertMany = db.transaction((rows) => {
  for (const row of rows) insert.run(...row);
});

insertMany(books);

console.log('Database seeded with', books.length, 'books.');
console.log('DB file should be at:', path.join(__dirname, 'library.db'));

db.close();