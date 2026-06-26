import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import BoardColumn from '../components/board/BoardColumn.jsx';
import BoardToolbar from '../components/board/BoardToolbar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingScreen from '../components/common/LoadingScreen.jsx';
import TaskModal from '../components/task/TaskModal.jsx';
import { useBoardData } from '../hooks/useBoardData.js';
import { useBoardStore } from '../store/boardStore.js';

export default function Board() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const [selectedTask, setSelectedTask] = useState(null);
  const { activeBoard, columns, tasks, searchTerm, filters, reorderTasks, reorderColumns, deleteBoard } = useBoardStore();
  useBoardData(boardId);

  const tasksByColumn = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return columns.reduce((result, column) => {
      let columnTasks = tasks.filter((task) => task.columnId === column.id && task.status !== 'archived');
      if (term) {
        columnTasks = columnTasks.filter((task) => [task.title, task.description, ...(task.labels || []), ...(task.comments || []).map((comment) => comment.message)].join(' ').toLowerCase().includes(term));
      }
      if (filters.priority !== 'all') columnTasks = columnTasks.filter((task) => task.priority === filters.priority);
      if (filters.sort === 'dueDate') columnTasks = columnTasks.slice().sort((a, b) => String(a.dueDate || '').localeCompare(String(b.dueDate || '')));
      result[column.id] = columnTasks;
      return result;
    }, {});
  }, [columns, filters.priority, filters.sort, searchTerm, tasks]);

  const onDragEnd = async ({ source, destination, draggableId, type }) => {
    if (!destination) return;
    if (type === 'column') {
      const ordered = [...columns];
      const [moved] = ordered.splice(source.index, 1);
      ordered.splice(destination.index, 0, moved);
      await reorderColumns(ordered);
      return;
    }

    const sourceTasks = [...(tasksByColumn[source.droppableId] || [])];
    const destinationTasks = source.droppableId === destination.droppableId ? sourceTasks : [...(tasksByColumn[destination.droppableId] || [])];
    const [moved] = sourceTasks.splice(source.index, 1);
    destinationTasks.splice(destination.index, 0, moved);

    await reorderTasks({
      sourceTasks,
      destinationTasks,
      movedTaskId: draggableId,
      sourceColumnId: source.droppableId,
      destinationColumnId: destination.droppableId,
    });
  };

  const removeBoard = async () => {
    if (!window.confirm('Delete this board and all tasks?')) return;
    await deleteBoard(boardId);
    toast.success('Board deleted');
    navigate('/dashboard');
  };

  if (!activeBoard) return <LoadingScreen label="Loading board" />;

  return (
    <section className="flex min-h-[calc(100vh-7rem)] flex-col gap-4">
      <BoardToolbar board={activeBoard} onDelete={removeBoard} />
      <div className="flex items-center gap-3">
        <select className="input max-w-44" value={filters.priority} onChange={(event) => useBoardStore.getState().setFilters({ priority: event.target.value })}>
          <option value="all">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <select className="input max-w-44" value={filters.sort} onChange={(event) => useBoardStore.getState().setFilters({ sort: event.target.value })}>
          <option value="order">Board order</option>
          <option value="dueDate">Due date</option>
        </select>
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        {columns.length === 0 ? (
          <EmptyState title="No columns yet" description="Add a column to organize tasks for this board." />
        ) : (
          <Droppable droppableId="board" type="column" direction="horizontal">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className="flex flex-1 gap-4 overflow-x-auto pb-4">
                {columns.map((column, index) => (
                  <Draggable draggableId={column.id} index={index} key={column.id}>
                    {(dragProvided) => (
                      <div ref={dragProvided.innerRef} {...dragProvided.draggableProps} {...dragProvided.dragHandleProps}>
                        <BoardColumn column={column} tasks={tasksByColumn[column.id] || []} onOpenTask={setSelectedTask} />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        )}
      </DragDropContext>
      {selectedTask && <TaskModal task={selectedTask} board={activeBoard} onClose={() => setSelectedTask(null)} />}
    </section>
  );
}
