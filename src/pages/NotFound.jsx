import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6 dark:bg-slate-950">
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">404</p>
        <h1 className="mt-3 text-4xl font-bold">Page not found</h1>
        <Link to="/dashboard" className="btn-primary mt-6">Go to dashboard</Link>
      </div>
    </main>
  );
}
