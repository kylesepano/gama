import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { useBoardStore } from '../../store/boardStore.js';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const subscribeBoards = useBoardStore((state) => state.subscribeBoards);
  const subscribeNotifications = useBoardStore((state) => state.subscribeNotifications);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const boardUnsub = subscribeBoards(user);
    const notificationUnsub = subscribeNotifications(user.uid);
    return () => {
      boardUnsub?.();
      notificationUnsub?.();
    };
  }, [subscribeBoards, subscribeNotifications, user]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-72">
        <Topbar onMenu={() => setOpen(true)} />
        <button className="fixed left-4 top-4 z-30 rounded-lg bg-white p-2 shadow-soft lg:hidden dark:bg-slate-900" onClick={() => setOpen(true)} aria-label="Open sidebar">
          <FiMenu />
        </button>
        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
