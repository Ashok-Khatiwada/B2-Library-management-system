// src/components/BookDetail.jsx
import { BookOpen, User, Tag, Calendar, Hash, CheckCircle, XCircle, Edit2, Trash2 } from 'lucide-react';

export default function BookDetail({ book, onEdit, onDelete, onClose }) {
  return (
    <div className="space-y-6">

      {/* Title block */}
      <div className="border-b border-ink-100 pb-5">
        <h3 className="font-serif text-2xl font-medium text-ink-900 leading-snug">
          {book.title}
        </h3>
        <p className="text-sm text-ink-500 mt-1.5">
          by <span className="text-ink-700 font-medium">{book.author}</span>
        </p>
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 gap-3">
        <DetailItem icon={<Tag size={13} />}      label="Genre"  value={book.genre} />
        <DetailItem icon={<Calendar size={13} />} label="Year"   value={book.year} />
        <DetailItem icon={<Hash size={13} />}     label="Book ID" value={book.id} />
        <DetailItem
          icon={
            book.available
              ? <CheckCircle size={13} className="text-emerald-500" />
              : <XCircle     size={13} className="text-red-500" />
          }
          label="Status"
          value={
            <span className={book.available ? 'text-emerald-700' : 'text-red-600'}>
              {book.available ? 'Available' : 'Checked Out'}
            </span>
          }
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2 border-t border-ink-100">
        <button
          onClick={() => { onClose(); onEdit(book); }}
          className="btn-ghost flex items-center justify-center gap-2 flex-1"
        >
          <Edit2 size={13} /> Edit
        </button>
        <button
          onClick={() => { onClose(); onDelete(book); }}
          className="flex items-center justify-center gap-2 flex-1
            bg-red-50 text-red-600 border border-red-200 px-4 py-2
            text-sm font-medium hover:bg-red-100 transition-colors duration-150"
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>

    </div>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <div className="bg-ink-50 border border-ink-100 px-4 py-3">
      <div className="flex items-center gap-1.5 text-ink-400 mb-1.5">
        {icon}
        <span className="text-xs uppercase tracking-widest font-medium">{label}</span>
      </div>
      <div className="text-sm font-medium text-ink-800">{value}</div>
    </div>
  );
}