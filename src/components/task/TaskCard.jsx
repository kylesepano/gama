import { FiMessageSquare, FiCheckSquare, FiClock } from 'react-icons/fi';
import { PRIORITIES } from '../../utils/constants.js';
import { dueDateState } from '../../utils/date.js';
import UserAvatar from '../common/UserAvatar.jsx';

export default function TaskCard({ task, onOpen }) {
  const checklistDone = task.checklist?.filter((item) => item.done).length || 0;
  const checklistTotal = task.checklist?.length || 0;
  const dueState = dueDateState(task.dueDate);

  return (
    <button onClick={() => onOpen(task)} className="card w-full p-4 text-left transition hover:border-blue-300 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-sm font-semibold leading-5">{task.title}</h4>
        <span className={`rounded-full px-2 py-1 text-[11px] font-bold ${PRIORITIES[task.priority]?.className || PRIORITIES.medium.className}`}>
          {PRIORITIES[task.priority]?.label || 'Medium'}
        </span>
      </div>
      {task.labels?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {task.labels.map((label) => <span key={label} className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">{label}</span>)}
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        {task.dueDate && <span className={dueState === 'overdue' ? 'text-rose-600' : dueState === 'today' ? 'text-amber-600' : ''}><FiClock className="inline" /> {task.dueDate}</span>}
        {checklistTotal > 0 && <span><FiCheckSquare className="inline" /> {checklistDone}/{checklistTotal}</span>}
        {task.comments?.length > 0 && <span><FiMessageSquare className="inline" /> {task.comments.length}</span>}
      </div>
      {task.assignedUsers?.length > 0 && (
        <div className="mt-4 flex -space-x-2">
          {task.assignedUsers.slice(0, 4).map((member) => <UserAvatar key={member.uid || member.email} user={member} size="h-7 w-7 ring-2 ring-white dark:ring-slate-900" />)}
        </div>
      )}
    </button>
  );
}
