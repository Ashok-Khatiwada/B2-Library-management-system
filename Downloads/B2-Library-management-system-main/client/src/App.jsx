// src/App.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Search, Filter, BookOpen, RefreshCw, X, ChevronDown } from 'lucide-react';
import { api } from './api';
import Modal      from './components/Modal';
import BookCard   from './components/BookCard';
import BookForm   from './components/BookForm';
import BookDetail from './components/BookDetail';
import Toast      from './components/Toast';

// ── constants ────────────────────────────────────────────────────────────────
const GENRES = [
  'Fiction', 'Non-Fiction', 'Science', 'History', 'Biography',
  'Technology', 'Philosophy', 'Mystery', 'Fantasy', 'Romance', 'Other',
];

const AVAIL_OPTIONS = [
  { value: 'all',        label: 'All'         },
  { value: 'available',  label: 'Available'   },
  { value: 'checkedout', label: 'Checked Out' },
];

let _toastId = 0;

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  // data
  const [books,   setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);

  // filters
  const [search,      setSearch]      = useState('');
  const [filterGenre, setFilterGenre] = useState('');
  const [filterAvail, setFilterAvail] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // modals  — 'create' | 'edit' | 'detail' | 'delete' | null
  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);

  // toasts
  const [toasts, setToasts] = useState([]);

  const searchRef = useRef(null);

  // ── helpers ────────────────────────────────────────────────────────────────
  const addToast = (message, type = 'success') => {
    const id = ++_toastId;
    setToasts(t => [...t, { id, message, type }]);
  };
  const removeToast = (id) => setToasts(t => t.filter(x => x.id !== id));
  const closeModal  = ()   => { setModal(null); setSelected(null); };

  // ── fetch ──────────────────────────────────────────────────────────────────
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterGenre)              params.genre     = filterGenre;
      if (filterAvail === 'available')  params.available = 1;
      if (filterAvail === 'checkedout') params.available = 0;
      setBooks(await api.getBooks(params));
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filterGenre, filterAvail]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  // ── client-side search filter ──────────────────────────────────────────────
  const filtered = books.filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
  });

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  const handleCreate = async (body) => {
    setSaving(true);
    try {
      await api.createBook(body);
      addToast('Book added successfully');
      closeModal();
      fetchBooks();
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (body) => {
    setSaving(true);
    try {
      await api.updateBook(selected.id, body);
      addToast('Book updated');
      closeModal();
      fetchBooks();
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.deleteBook(selected.id);
      addToast('Book deleted');
      closeModal();
      fetchBooks();
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── modal openers ──────────────────────────────────────────────────────────
  const openDetail = (book) => { setSelected(book); setModal('detail'); };
  const openEdit   = (book) => { setSelected(book); setModal('edit');   };
  const openDelete = (book) => { setSelected(book); setModal('delete'); };

  // ── derived stats ──────────────────────────────────────────────────────────
  const stats = [
    { label: 'Total Books', value: books.length },
    { label: 'Available',   value: books.filter(b => b.available).length },
    { label: 'Genres',      value: [...new Set(books.map(b => b.genre))].length },
  ];

  const hasFilters = search || filterGenre || filterAvail !== 'all';

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-ink-50">

      {/* ── Header ── */}
      <header className="bg-white border-b border-ink-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-ink-900 flex items-center justify-center shrink-0">
              <BookOpen size={15} className="text-white" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-medium text-ink-900 leading-none">
                Biblioteka
              </h1>
              <p className="text-xs text-ink-400 mt-0.5 leading-none">
                Book Management
              </p>
            </div>
          </div>

          <button
            onClick={() => setModal('create')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={14} /> Add Book
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* ── Stats ── */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map(({ label, value }) => (
            <div key={label} className="bg-white border border-ink-100 px-5 py-4">
              <p className="text-xs text-ink-400 uppercase tracking-widest font-medium mb-1">
                {label}
              </p>
              <p className="font-serif text-3xl font-medium text-ink-900">
                {loading ? '—' : value}
              </p>
            </div>
          ))}
        </div>

        {/* ── Search + Filter bar ── */}
        <div className="space-y-3">
          <div className="flex gap-3">

            {/* Search input */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
              <input
                ref={searchRef}
                className="input-field pl-9 pr-8"
                placeholder="Search title or author…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button
                  onClick={() => { setSearch(''); searchRef.current?.focus(); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 transition-colors"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters(v => !v)}
              className={`btn-ghost flex items-center gap-2 shrink-0
                ${showFilters ? 'border-ink-400 text-ink-900' : ''}`}
            >
              <Filter size={13} />
              Filters
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Refresh */}
            <button
              onClick={fetchBooks}
              title="Refresh"
              className="btn-ghost flex items-center gap-2 shrink-0"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>

          </div>

          {/* ── Filter panel ── */}
          {showFilters && (
            <div className="bg-white border border-ink-100 px-5 py-4 flex flex-wrap gap-x-8 gap-y-4">

              {/* Genre chips */}
              <div>
                <p className="text-xs text-ink-400 uppercase tracking-widest font-medium mb-2">
                  Genre
                </p>
                <div className="flex flex-wrap gap-2">
                  <Chip
                    active={!filterGenre}
                    onClick={() => setFilterGenre('')}
                  >
                    All
                  </Chip>
                  {GENRES.map(g => (
                    <Chip
                      key={g}
                      active={filterGenre === g}
                      onClick={() => setFilterGenre(g === filterGenre ? '' : g)}
                    >
                      {g}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* Availability chips */}
              <div>
                <p className="text-xs text-ink-400 uppercase tracking-widest font-medium mb-2">
                  Availability
                </p>
                <div className="flex gap-2">
                  {AVAIL_OPTIONS.map(({ value, label }) => (
                    <Chip
                      key={value}
                      active={filterAvail === value}
                      onClick={() => setFilterAvail(value)}
                    >
                      {label}
                    </Chip>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* ── Results meta ── */}
        <div className="flex items-center justify-between text-xs text-ink-400 uppercase tracking-widest font-medium">
          <span>
            {loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'book' : 'books'}`}
          </span>
          {hasFilters && !loading && (
            <button
              onClick={() => { setSearch(''); setFilterGenre(''); setFilterAvail('all'); }}
              className="hover:text-ink-700 transition-colors"
            >
              Clear all ×
            </button>
          )}
        </div>

        {/* ── Book Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white border border-ink-100 p-5 h-36 animate-pulse">
                <div className="h-4 bg-ink-100 rounded w-3/4 mb-3" />
                <div className="h-3 bg-ink-50 rounded w-1/2 mb-6" />
                <div className="h-3 bg-ink-50 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <BookOpen size={32} className="mx-auto mb-4 text-ink-200" />
            <p className="font-serif text-xl text-ink-400">No books found</p>
            <p className="text-sm text-ink-400 mt-1">
              {hasFilters ? 'Try adjusting your filters' : 'Add your first book to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(book => (
              <BookCard
                key={book.id}
                book={book}
                onClick={() => openDetail(book)}
                onEdit={e  => { e.stopPropagation(); openEdit(book);   }}
                onDelete={e => { e.stopPropagation(); openDelete(book); }}
              />
            ))}
          </div>
        )}

      </main>

      {/* ── Modals ── */}
      {modal === 'create' && (
        <Modal title="Add New Book" onClose={closeModal}>
          <BookForm
            onSubmit={handleCreate}
            onCancel={closeModal}
            loading={saving}
          />
        </Modal>
      )}

      {modal === 'edit' && selected && (
        <Modal title="Edit Book" onClose={closeModal}>
          <BookForm
            initial={selected}
            onSubmit={handleUpdate}
            onCancel={closeModal}
            loading={saving}
          />
        </Modal>
      )}

      {modal === 'detail' && selected && (
        <Modal title="Book Details" onClose={closeModal}>
          <BookDetail
            book={selected}
            onEdit={openEdit}
            onDelete={openDelete}
            onClose={closeModal}
          />
        </Modal>
      )}

      {modal === 'delete' && selected && (
        <Modal title="Delete Book" onClose={closeModal}>
          <div className="space-y-5">
            <p className="text-sm text-ink-600 leading-relaxed">
              Are you sure you want to delete{' '}
              <span className="font-medium text-ink-900">"{selected.title}"</span>?{' '}
              This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={closeModal} className="btn-ghost">
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="
                  bg-red-600 text-white px-4 py-2 text-sm font-medium
                  hover:bg-red-700 transition-colors disabled:opacity-40
                "
              >
                {saving ? 'Deleting…' : 'Delete Book'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Toasts ── */}
      <Toast toasts={toasts} remove={removeToast} />

    </div>
  );
}

// ── Chip ─────────────────────────────────────────────────────────────────────
function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1 text-xs border transition-colors duration-150
        ${active
          ? 'bg-ink-900 text-white border-ink-900'
          : 'border-ink-200 text-ink-600 hover:border-ink-400 hover:text-ink-800'}
      `}
    >
      {children}
    </button>
  );
}