// src/api.js
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  getBooks: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.genre !== undefined)     qs.set('genre', params.genre);
    if (params.available !== undefined) qs.set('available', params.available);
    const q = qs.toString();
    return request('GET', `/api/books${q ? '?' + q : ''}`);
  },
  getBook:    (id)       => request('GET',    `/api/books/${id}`),
  createBook: (body)     => request('POST',   '/api/books', body),
  updateBook: (id, body) => request('PUT',    `/api/books/${id}`, body),
  deleteBook: (id)       => request('DELETE', `/api/books/${id}`),
};