import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiArchive, FiCopy, FiPlus, FiSave, FiTrash } from 'react-icons/fi';
import Modal from '../common/Modal.jsx';
import UserAvatar from '../common/UserAvatar.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { useBoardStore } from '../../store/boardStore.js';
import { PRIORITIES } from '../../utils/constants.js';
import { formatRelativeDate } from '../../utils/date.js';

export default function TaskModal({ task, board, onClose }) {
  const user = useAuthStore((state) => state.user);
  const { updateTask, deleteTask, duplicateTask } = useBoardStore();
  const [draft, setDraft] = useState(task);
  const [comment, setComment] = useState('');
  const [checklistText, setChecklistText] = useState('');
  const members = useMemo(() => Object.values(board?.members || {}), [board]);
  const completed = draft.checklist?.filter((item) => item.done).length || 0;
  const total = draft.checklist?.length || 0;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  const setField = (field, value) => setDraft((state) => ({ ...state, [field]: value }));

  const saveTask = async () => {
    await updateTask(task.id, {
      title: draft.title,
      description: draft.description,
      priority: draft.priority,
      labels: typeof draft.labels === 'string' ? draft.labels.split(',').map((item) => item.trim()).filter(Boolean) : draft.labels,
      assignedUsers: draft.assignedUsers || [],
      dueDate: draft.dueDate || '',
      estimatedTime: draft.estimatedTime || '',
      checklist: draft.checklist || [],
      comments: draft.comments || [],
      status: draft.status || 'active',
    }, { type: 'updated', message: `Updated by ${user.displayName}` });
    toast.success('Task saved');
    onClose();
  };

  const addComment = () => {
    if (!comment.trim()) return;
    setField('comments', [
      ...(draft.comments || []),
      { id: crypto.randomUUID(), message: comment.trim(), user, createdAt: new Date().toISOString() },
    ]);
    setComment('');
  };

  const addChecklistItem = () => {
    if (!checklistText.trim()) return;
    setField('checklist', [...(draft.checklist || []), { id: crypto.randomUUID(), text: checklistText.trim(), done: false }]);
    setChecklistText('');
  };

  return (
    <Modal title="Task details" onClose={onClose} size="max-w-5xl">
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-5">
          <input value={draft.title} onChange={(event) => setField('title', event.target.value)} className="w-full rounded-lg border-0 bg-transparent p-0 text-2xl font-bold focus:ring-0" />
          <label className="block text-sm font-medium">Description<textarea className="input mt-1 min-h-32" value={draft.description || ''} onChange={(event) => setField('description', event.target.value)} /></label>
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-semibold">Checklist</h3>
              <span className="text-sm font-semibold text-blue-600">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full bg-blue-600" style={{ width: `${progress}%` }} /></div>
            <div className="mt-3 space-y-2">
              {(draft.checklist || []).map((item) => (
                <label key={item.id} className="flex items-center gap-3 rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
                  <input type="checkbox" checked={item.done} onChange={() => setField('checklist', draft.checklist.map((entry) => entry.id === item.id ? { ...entry, done: !entry.done } : entry))} />
                  <span className={item.done ? 'text-slate-400 line-through' : ''}>{item.text}</span>
                  <button type="button" className="ml-auto text-rose-600" onClick={() => setField('checklist', draft.checklist.filter((entry) => entry.id !== item.id))}>Delete</button>
                </label>
              ))}
            </div>
            <div className="mt-3 flex gap-2"><input className="input" value={checklistText} onChange={(event) => setChecklistText(event.target.value)} placeholder="Checklist item" /><button className="btn-secondary px-3" onClick={addChecklistItem}><FiPlus /></button></div>
          </section>
          <section>
            <h3 className="mb-3 font-semibold">Comments</h3>
            <div className="space-y-3">
              {(draft.comments || []).map((item) => (
                <div key={item.id} className="flex gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                  <UserAvatar user={item.user} />
                  <div><p className="text-sm font-semibold">{item.user?.displayName}</p><p className="text-sm text-slate-600 dark:text-slate-300">{item.message}</p><p className="mt-1 text-xs text-slate-400">{formatRelativeDate(item.createdAt)}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2"><input className="input" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Write a comment" /><button className="btn-secondary" onClick={addComment}>Comment</button></div>
          </section>
          <section>
            <h3 className="mb-3 font-semibold">Activity</h3>
            <div className="space-y-2">
              {(draft.activity || []).slice().reverse().map((item, index) => <p key={`${item.createdAt}-${index}`} className="text-sm text-slate-500">{item.message} - {formatRelativeDate(item.createdAt)}</p>)}
            </div>
          </section>
        </div>
        <aside className="space-y-4">
          <label className="block text-sm font-medium">Priority<select className="input mt-1" value={draft.priority} onChange={(event) => setField('priority', event.target.value)}>{Object.entries(PRIORITIES).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label>
          <label className="block text-sm font-medium">Due date<input className="input mt-1" type="date" value={draft.dueDate || ''} onChange={(event) => setField('dueDate', event.target.value)} /></label>
          <label className="block text-sm font-medium">Estimated time<input className="input mt-1" value={draft.estimatedTime || ''} onChange={(event) => setField('estimatedTime', event.target.value)} placeholder="4h" /></label>
          <label className="block text-sm font-medium">Labels<input className="input mt-1" value={Array.isArray(draft.labels) ? draft.labels.join(', ') : draft.labels || ''} onChange={(event) => setField('labels', event.target.value)} placeholder="frontend, urgent" /></label>
          <div>
            <p className="mb-2 text-sm font-medium">Assign members</p>
            <div className="space-y-2">
              {members.map((member) => {
                const checked = draft.assignedUsers?.some((assigned) => assigned.email === member.email);
                return <label key={member.email} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={() => setField('assignedUsers', checked ? draft.assignedUsers.filter((item) => item.email !== member.email) : [...(draft.assignedUsers || []), member])} /> <UserAvatar user={member} /> {member.displayName || member.email}</label>;
              })}
            </div>
          </div>
          <button className="btn-primary w-full" onClick={saveTask}><FiSave /> Save</button>
          <button className="btn-secondary w-full" onClick={() => duplicateTask(task, user)}><FiCopy /> Duplicate</button>
          <button className="btn-secondary w-full" onClick={() => setField('status', draft.status === 'archived' ? 'active' : 'archived')}><FiArchive /> {draft.status === 'archived' ? 'Restore' : 'Archive'}</button>
          <button className="w-full rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white" onClick={() => { deleteTask(task); onClose(); }}><FiTrash className="inline" /> Delete</button>
        </aside>
      </div>
    </Modal>
  );
}
