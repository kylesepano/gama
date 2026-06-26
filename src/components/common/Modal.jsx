import { FiX } from 'react-icons/fi';

export default function Modal({ title, children, onClose, size = 'max-w-2xl' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className={`h-[92vh] w-full overflow-hidden rounded-t-lg bg-white shadow-2xl dark:bg-slate-900 sm:h-auto sm:max-h-[90vh] sm:rounded-lg ${size}`}>
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={onClose} aria-label="Close modal">
            <FiX />
          </button>
        </header>
        <div className="max-h-[calc(92vh-65px)] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
