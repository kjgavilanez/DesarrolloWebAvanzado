import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Token no válido');
      return;
    }

    api.get(`/auth/verify-email?token=${token}`)
      .then(() => {
        setStatus('success');
        setMessage('Email verificado correctamente');
        setTimeout(() => navigate('/login'), 3000);
      })
      .catch((err: Error) => {
        setStatus('error');
        setMessage(err.message || 'Error al verificar el email');
      });
  }, [searchParams, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        {status === 'loading' && (
          <p className="text-slate-500">Verificando tu email...</p>
        )}
        {status === 'success' && (
          <>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Verificado
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              Email verificado correctamente
            </h1>
            <p className="mt-2 text-slate-500">
              Redirigiendo al login en 3 segundos...
            </p>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-red-500">
              Error
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              {message}
            </h1>
            <button
              onClick={() => navigate('/login')}
              className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white"
            >
              Ir al login
            </button>
          </>
        )}
      </div>
    </div>
  );
}