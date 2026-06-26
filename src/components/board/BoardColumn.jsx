import { Draggable, Droppable } from '@hello-pangea/dnd';
import { useState } from 'react';
import { FiMoreHorizontal, FiPlus, FiTrash } from 'react-icons/fi';
import toast from 'react-hot-toast';
import TaskCard from '../task/TaskCard.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { useBoardStore } from '../../store/boardStore.js';

export default function BoardColumn({ column, tasks, onOpenTask }) {
  const [title, setTitle] = useState(column.title);
  const [newTask, setNewTask] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const { updateColumn, deleteColumn, createTask } = useBoardStore();

  const addTask = async (event) => {
    event.preventDefault();
    if (!newTask.trim()) return;
    await createTask({ boardId: column.boardId, columnId: column.id, title: newTask.trim(), user });
    setNewTask('');
    toast.success('Task created');
  };

  const saveTitle = () => {
    if (title.trim() && title !== column.title) updateColumn(column.id, { title: title.trim() });
  };

  return (
    <section className="flex h-full w-[21rem] shrink-0 flex-col rounded-lg border border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900/70">
      <header className="flex items-center gap-2 p-3">
        <input value={title} onChange={(event) => setTitle(event.target.value)} onBlur={saveTitle} className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-sm font-bold" aria-label="Column title" />
        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800">{tasks.length}</span>
        <div className="relative">
          <button onClick={() => setMenuOpen((value) => !value)} className="rounded-lg p-2 hover:bg-white dark:hover:bg-slate-800" aria-label="Column actions"><FiMoreHorizontal /></button>
          {menuOpen && (
            <div className="absolute right-0 z-10 mt-2 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <button onClick={() => deleteColumn(column.id)} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"><FiTrash /> Delete</button>
            </div>
          )}
        </div>
      </header>
      <Droppable droppableId={column.id} type="task">
        {(provided, snapshot) => (
          <div ref={provided.innerRef} {...provided.droppableProps} className={`min-h-[12rem] flex-1 space-y-3 overflow-y-auto p-3 ${snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-blue-500/10' : ''}`}>
            {tasks.map((task, index) => (
              <Draggable draggableId={task.id} index={index} key={task.id}>
                {(dragProvided) => (
                  <div ref={dragProvided.innerRef} {...dragProvided.draggableProps} {...dragProvided.dragHandleProps}>
                    <TaskCard task={task} onOpen={onOpenTask} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      <form onSubmit={addTask} className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex gap-2">
          <input value={newTask} onChange={(event) => setNewTask(event.target.value)} className="input" placeholder="Add task" />
          <button className="btn-primary px-3" aria-label="Add task"><FiPlus /></button>
        </div>
      </form>
    </section>
  );
}
