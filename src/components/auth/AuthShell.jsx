import { Link } from "react-router-dom";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="grid min-h-screen bg-slate-950 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden bg-[url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center lg:block">
        <div className="flex h-full flex-col justify-end bg-slate-950/55 p-12 text-white">
          <Link to="/" className="mb-auto text-2xl font-bold">
            GAMA
          </Link>
          <h1 className="max-w-xl text-5xl font-bold tracking-tight">
            Collaborative boards for teams that move fast.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-slate-200">
            Plan work, assign owners, discuss details, and watch every board
            update in real time.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 block text-2xl font-bold text-white lg:hidden"
          >
            GAMA
          </Link>
          <div className="card p-6 sm:p-8">
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
            <div className="mt-8">{children}</div>
            {footer && (
              <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {footer}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
