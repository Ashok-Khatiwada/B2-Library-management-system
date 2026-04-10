// src/components/BookForm.jsx
import { useState } from 'react';

const GENRES = [
  'Fiction', 'Non-Fiction', 'Science', 'History',
  'Biography', 'Technology', 'Philosophy', 'Mystery',
  'Fantasy', 'Romance', 'Other',
];

const EMPTY = { title: '', author: '', genre: '', year: '', available: 1 };

function validate(form) {
  const errors = {};
  if (!form.title.trim())                             errors.title  = 'Title is required';
  if (!form.author.trim())                            errors.author = 'Author is required';
  if (!form.genre)                                    errors.genre  = 'Genre is required';
  if (!form.year || isNaN(form.year) || form.year < 1) errors.year  = 'Enter a valid year';
  return errors;
}

export default function BookForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm]     = useState(initial ? { ...initial, year: String(initial.year) } : EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setErrors(er => ({ ...er, [key]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSubmit({ ...form, year: Number(form.year), available: Number(form.available) });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">

      <Field label="Title" error={errors.title}>
        <input
          className="input-field"
          placeholder="e.g. The Great Gatsby"
          value={form.title}
          onChange={set('title')}
          autoFocus
        />
      </Field>

      <Field label="Author" error={errors.author}>
        <input
          className="input-field"
          placeholder="e.g. F. Scott Fitzgerald"
          value={form.author}
          onChange={set('author')}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Genre" error={errors.genre}>
          <select className="input-field" value={form.genre} onChange={set('genre')}>
            <option value="">Select…</option>
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>

        <Field label="Year" error={errors.year}>
          <input
            className="input-field"
            type="number"
            placeholder="e.g. 1925"
            min="1"
            max={new Date().getFullYear()}
            value={form.year}
            onChange={set('year')}
          />
        </Field>
      </div>

      <Field label="Availability">
        <div className="flex gap-6 mt-1">
          {[{ val: 1, label: 'Available' }, { val: 0, label: 'Checked Out' }].map(({ val, label }) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="radio"
                name="available"
                value={val}
                checked={Number(form.available) === val}
                onChange={() => setForm(f => ({ ...f, available: val }))}
                className="accent-ink-900"
              />
              <span className="text-sm text-ink-700">{label}</span>
            </label>
          ))}
        </div>
      </Field>

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-2 border-t border-ink-100">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving…' : initial ? 'Save Changes' : 'Add Book'}
        </button>
      </div>

    </form>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-500 uppercase tracking-widest mb-1.5">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-red-500 text-xs mt-1">{error}</p>
      )}
    </div>
  );
}