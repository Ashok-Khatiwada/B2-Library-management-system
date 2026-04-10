import express from 'express';
import cors from 'cors';
import booksRouter from './routes/books.js';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(cors({
  origin: 'http://localhost:5173'  // your Vite dev server
}));
app.use(express.json());

app.use('/api/books', booksRouter);

app.get('/', (req, res) => {
  res.json({ message: 'Library API is running', version: '1.0.0' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Library API running at http://localhost:${PORT}`);
});

export default app;