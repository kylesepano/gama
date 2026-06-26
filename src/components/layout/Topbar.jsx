import { useMemo, useState } from 'react';
import { FiBell, FiMenu, FiSearch } from 'react-icons/fi';
import UserAvatar from '../common/UserAvatar.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { useBoardStore } from '../../store/boardStore.js';
import { formatRelativeDate } from '../../utils/date.js';

export default function Topbar({ onMenu }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const notifications = useBoardStore((state) => state.notifications);
  const setSearchTerm = useBoardStore((state) => state.setSearchTerm);
  const markNotificationRead = useBoardStore((state) => state.markNotificationRead);
  const unread = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button onClick={onMenu} className="rounded-lg p-2 lg:hidden" aria-label="Open sidebar"><FiMenu /></button>
        <div className="relative max-w-xl flex-1">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder="Search boards, tasks, members, comments..." onChange={(event) => setSearchTerm(event.target.value)} />
        </div>
        <div className="relative">
          <button className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setNotificationsOpen((value) => !value)} aria-label="Open notifications">
            <FiBell />
            {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 mt-3 w-80 rounded-lg border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <p className="px-3 py-2 text-sm font-semibold">Notifications</p>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 && <p className="px-3 py-6 text-center text-sm text-slate-500">No notifications yet</p>}
                {notifications.map((item) => (
                  <button key={item.id} onClick={() => markNotificationRead(item.id)} className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800">
                    <p className="text-sm font-medium">{item.message}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatRelativeDate(item.createdAt)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <UserAvatar user={user} />
      </div>
    </header>
  );
}
