import { Link } from 'react-router-dom';
import { FiStar, FiUsers } from 'react-icons/fi';
import { formatRelativeDate } from '../../utils/date.js';
import { useBoardStore } from '../../store/boardStore.js';

export default function BoardCard({ board }) {
  const updateBoard = useBoardStore((state) => state.updateBoard);
  const members = Object.values(board.members || {});

  return (
    <article className="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-xl">
      <div className={`h-24 ${board.background || 'bg-gradient-to-r from-blue-600 to-indigo-600'}`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/boards/${board.id}`} className="min-w-0">
            <h3 className="truncate text-lg font-bold">{board.title}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{board.description || 'No description yet'}</p>
          </Link>
          <button
            className={`rounded-lg p-2 ${board.favorite ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}`}
            onClick={() => updateBoard(board.id, { favorite: !board.favorite })}
            aria-label="Toggle favorite"
          >
            <FiStar fill={board.favorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div><dt className="text-slate-500">Members</dt><dd className="mt-1 flex items-center gap-1 font-semibold"><FiUsers /> {members.length}</dd></div>
          <div><dt className="text-slate-500">Tasks</dt><dd className="mt-1 font-semibold">{board.taskCount || 0}</dd></div>
          <div><dt className="text-slate-500">Updated</dt><dd className="mt-1 truncate font-semibold">{formatRelativeDate(board.updatedAt)}</dd></div>
        </dl>
      </div>
    </article>
  );
}
