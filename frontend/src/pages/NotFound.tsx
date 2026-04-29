import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 text-center">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">Página no encontrada</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          La ruta solicitada no existe o fue movida.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}