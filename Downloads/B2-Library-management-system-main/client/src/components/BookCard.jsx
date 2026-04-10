// src/components/BookCard.jsx
import { Edit2, Trash2 } from 'lucide-react';

export default function BookCard({ book, onClick, onEdit, onDelete }) {
  return (
    <div
      onClick={onClick}
      className="
        bg-white border border-ink-100 p-5 cursor-pointer group
        hover:border-ink-300 hover:shadow-md transition-all duration-200
      "
    >
      {/* Top row — title + availability badge */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="
            font-serif font-medium text-ink-900 leading-snug
            group-hover:text-ink-600 transition-colors truncate
          ">
            {book.title}
          </h3>
          <p className="text-xs text-ink-500 mt-1 truncate">{book.author}</p>
        </div>

        <span className={`
          shrink-0 text-xs font-medium px-2 py-0.5 border mt-0.5
          ${book.available
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : 'text-red-600   bg-red-50    border-red-200'}
        `}>
          {book.available ? 'Available' : 'Out'}
        </span>
      </div>

      {/* Bottom row — genre + year + action buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-ink-400">
          <span className="bg-ink-50 border border-ink-100 px-2 py-0.5">
            {book.genre}
          </span>
          <span>{book.year}</span>
        </div>

        {/* Action buttons — visible on hover */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={onEdit}
            title="Edit"
            className="
              p-1.5 text-ink-400 hover:text-ink-800
              border border-transparent hover:border-ink-200
              transition-all duration-150
            "
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={onDelete}
            title="Delete"
            className="
              p-1.5 text-ink-400 hover:text-red-600
              border border-transparent hover:border-red-200
              transition-all duration-150
            "
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}