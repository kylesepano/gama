import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiMoon, FiSave, FiSun } from 'react-icons/fi';
import { changeUserPassword } from '../services/authService.js';
import { useThemeStore } from '../store/themeStore.js';

export default function Settings() {
  const { theme, setTheme } = useThemeStore();
  const [password, setPassword] = useState('');
  const [notifications, setNotifications] = useState({
    assignment: true,
    comments: true,
    dueSoon: true,
    mentions: true,
    invitations: true,
  });

  const savePassword = async (event) => {
    event.preventDefault();
    try {
      await changeUserPassword(password);
      setPassword('');
      toast.success('Password changed');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="max-w-4xl">
      <h1 className="text-3xl font-bold">Settings</h1>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-bold">Theme</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { value: 'light', label: 'Light', icon: FiSun },
              { value: 'dark', label: 'Dark', icon: FiMoon },
              { value: 'system', label: 'System', icon: FiSun },
            ].map(({ value, label, icon: Icon }) => (
              <button key={value} onClick={() => setTheme(value)} className={`rounded-lg border px-3 py-3 text-sm font-semibold ${theme === value ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200' : 'border-slate-200 dark:border-slate-800'}`}>
                <Icon className="mx-auto mb-1" /> {label}
              </button>
            ))}
          </div>
        </div>
        <form className="card p-6" onSubmit={savePassword}>
          <h2 className="text-lg font-bold">Password</h2>
          <label className="mt-4 block text-sm font-medium">New password<input className="input mt-1" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} /></label>
          <button className="btn-primary mt-4" disabled={!password}><FiSave /> Change password</button>
        </form>
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Notifications</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {Object.entries(notifications).map(([key, enabled]) => (
              <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium capitalize dark:border-slate-800">
                {key.replace(/([A-Z])/g, ' $1')}
                <input type="checkbox" checked={enabled} onChange={() => setNotifications((state) => ({ ...state, [key]: !state[key] }))} />
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
