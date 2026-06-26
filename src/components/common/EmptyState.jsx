import { FiPlusCircle } from 'react-icons/fi';

export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 p-10 text-center dark:border-slate-700 dark:bg-slate-900/70">
      <FiPlusCircle className="mx-auto h-10 w-10 text-blue-600" aria-hidden="true" />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {actionLabel && <button onClick={onAction} className="btn-primary mt-6">{actionLabel}</button>}
    </div>
  );
}
