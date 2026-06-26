import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash, FiUserPlus } from 'react-icons/fi';
import { useAuthStore } from '../../store/authStore.js';
import { useBoardStore } from '../../store/boardStore.js';
import { canDeleteBoard } from '../../utils/permissions.js';

export default function BoardToolbar({ board, onDelete }) {
  const [columnTitle, setColumnTitle] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const user = useAuthStore((state) => state.user);
  const { addColumn, addMember, updateBoard } = useBoardStore();

  const createColumn = async (event) => {
    event.preventDefault();
    if (!columnTitle.trim()) return;
    await addColumn(board.id, columnTitle.trim());
    setColumnTitle('');
  };

  const invite = async (event) => {
    event.preventDefault();
    if (!memberEmail.trim()) return;
    await addMember(board, memberEmail.trim());
    toast.success('Member added to board');
    setMemberEmail('');
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white/85 p-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <input
            value={board.title || ''}
            onChange={(event) => updateBoard(board.id, { title: event.target.value })}
            className="w-full rounded-lg bg-transparent text-2xl font-bold focus:ring-0 xl:w-auto"
            aria-label="Board title"
          />
          <p className="text-sm text-slate-500 dark:text-slate-400">{Object.keys(board.members || {}).length} members · {board.visibility || 'private'}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <form onSubmit={createColumn} className="flex gap-2">
            <input className="input min-w-0" value={columnTitle} onChange={(event) => setColumnTitle(event.target.value)} placeholder="New column" />
            <button className="btn-secondary px-3" aria-label="Add column"><FiPlus /></button>
          </form>
          <form onSubmit={invite} className="flex gap-2">
            <input className="input min-w-0" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} placeholder="Invite email" type="email" />
            <button className="btn-secondary px-3" aria-label="Invite member"><FiUserPlus /></button>
          </form>
          <select className="input sm:w-36" value={board.visibility || 'private'} onChange={(event) => updateBoard(board.id, { visibility: event.target.value })}>
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
          {canDeleteBoard(board, user.uid) && <button onClick={onDelete} className="rounded-lg bg-rose-600 px-3 py-2 text-white" aria-label="Delete board"><FiTrash /></button>}
        </div>
      </div>
    </div>
  );
}
