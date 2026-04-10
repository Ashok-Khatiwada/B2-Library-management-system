// src/components/Toast.jsx
import { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export default function Toast({ toasts, remove }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={() => remove(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(onRemove, 3500);
    return () => clearTimeout(timer);
  }, [onRemove]);

  const isSuccess = toast.type === 'success';

  return (
    <div
      className={`
        pointer-events-auto flex items-center gap-3 px-4 py-3
        bg-white border shadow-lg text-sm min-w-[220px] max-w-xs
        animate-in
        ${isSuccess ? 'border-emerald-200' : 'border-red-200'}
      `}
    >
      {isSuccess
        ? <CheckCircle size={15} className="text-emerald-500 shrink-0" />
        : <AlertCircle  size={15} className="text-red-500 shrink-0" />
      }

      <span className="flex-1 text-ink-800">{toast.message}</span>

      <button
        onClick={onRemove}
        className="text-ink-400 hover:text-ink-700 transition-colors shrink-0"
      >
        <X size={13} />
      </button>
    </div>
  );
}