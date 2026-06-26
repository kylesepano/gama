import { useMemo, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import BoardCard from '../components/board/BoardCard.jsx';
import CreateBoardModal from '../components/board/CreateBoardModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingScreen from '../components/common/LoadingScreen.jsx';
import { useAuthStore } from '../store/authStore.js';
import { useBoardStore } from '../store/boardStore.js';

const titles = {
  all: 'Dashboard',
  boards: 'My Boards',
  favorites: 'Favorite Boards',
  assigned: 'Assigned To Me',
};

export default function Dashboard({ view = 'all' }) {
  const [creating, setCreating] = useState(false);
  const user = useAuthStore((state) => state.user);
  const { boards, loading, searchTerm } = useBoardStore();

  const visibleBoards = useMemo(() => {
    return boards.filter((board) => {
      const matchesSearch = [board.title, board.description, ...Object.values(board.members || {}).map((member) => member.email)]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      if (view === 'favorites') return board.favorite && matchesSearch;
      if (view === 'assigned') return board.memberEmails?.includes(user.email) && matchesSearch;
      return matchesSearch;
    });
  }, [boards, searchTerm, user.email, view]);

  if (loading) return <LoadingScreen label="Loading boards" />;

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{titles[view]}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Realtime boards, task counts, favorites, and team membership.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary"><FiPlus /> Create Board</button>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visibleBoards.map((board) => <BoardCard key={board.id} board={board} />)}
      </div>
      {visibleBoards.length === 0 && (
        <div className="mt-8">
          <EmptyState title="No boards found" description="Create your first board to start planning tasks with your team." actionLabel="Create Board" onAction={() => setCreating(true)} />
        </div>
      )}
      {creating && <CreateBoardModal onClose={() => setCreating(false)} />}
    </section>
  );
}
