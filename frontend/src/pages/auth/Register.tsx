import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { register as apiRegister } from '../../api/auth';
import { useAuthStore } from '../../store/auth_store';
import { Eye, EyeOff } from 'lucide-react';
import type { UserRole } from '../../types';

const registerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .regex(/[A-Z]/, 'Debe contener al menos una letra mayúscula')
    .regex(/[a-z]/, 'Debe contener al menos una letra minúscula')
    .regex(/[0-9]/, 'Debe contener al menos un número')
    .regex(/[^A-Za-z0-9]/, 'Debe contener al menos un carácter especial (!@#$%^&*)'),
  confirmPassword: z.string().min(8, 'La confirmación de contraseña es requerida'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

// Requisitos visuales de contraseña
const passwordRequirements = [
  { regex: /.{8,}/, label: 'Mínimo 8 caracteres' },
  { regex: /[A-Z]/, label: 'Una mayúscula' },
  { regex: /[a-z]/, label: 'Una minúscula' },
  { regex: /[0-9]/, label: 'Un número' },
  { regex: /[^A-Za-z0-9]/, label: 'Un carácter especial' },
];

export default function Register() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [error, setError] = useState<string | null>(null);
  const [rateLimitInfo, setRateLimitInfo] = useState<{
    remaining: number | null;
    resetAt: string | null;
  }>({ remaining: null, resetAt: null });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    setError(null);
    setLoading(true);

    try {
      const response = await apiRegister({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      // Leer headers de rate limit
      const remaining = response.headers['ratelimit-remaining'];
      const reset = response.headers['ratelimit-reset'];
      if (remaining !== undefined) {
        setRateLimitInfo({
          remaining: Number(remaining),
          resetAt: reset ? new Date(Number(reset) * 1000).toLocaleTimeString() : null,
        });
      }

      login(response.data.token, response.data.user);

      const roleRedirect: Record<UserRole, string> = {
        admin: '/admin/dashboard',
        support: '/support/orders',
        customer: '/shop',
      };

      navigate(roleRedirect[response.data.user.roleName ?? 'customer'], { replace: true });
    } catch (err: unknown) {
      // Detectar error 429 de rate limit
      const axiosErr = err as { statusCode?: number; message?: string };
      if (axiosErr.statusCode === 429) {
        setError('Demasiados intentos de registro. Espera 1 hora antes de intentarlo de nuevo.');
      } else {
        setError(err instanceof Error ? err.message : 'Error al registrarse');
      }
    } finally {
      setLoading(false);
    }
  };

  const isRateLimited = rateLimitInfo.remaining !== null && rateLimitInfo.remaining <= 2;

  return (
    <div style={{
      minHeight: '100vh', background: '#F7F4EF',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '40px 16px'
    }}>
      <div style={{
        width: '100%', maxWidth: '440px',
        background: '#EEEAE3', borderRadius: '16px',
        border: '0.5px solid #E2DDD6', padding: '36px 32px'
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            fontSize: '10px', fontWeight: 500,
            letterSpacing: '.12em', color: '#E63946', marginBottom: '8px'
          }}>
            CUENTA NUEVA
          </div>
          <h1 style={{
            color: '#1A1A1A', fontSize: '26px',
            fontWeight: 500, letterSpacing: '-.01em', marginBottom: '8px'
          }}>
            Crear cuenta
          </h1>
          <p style={{ fontSize: '13px', color: '#6B6B6B' }}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{
              color: '#E63946', fontWeight: 500, textDecoration: 'none'
            }}>
              Inicia sesión aquí
            </Link>
          </p>
        </div>

        {/* Aviso rate limit próximo a agotarse */}
        {isRateLimited && (
          <div style={{
            background: '#FFF0F1', border: '0.5px solid #E63946',
            borderRadius: '8px', padding: '10px 14px',
            fontSize: '12px', color: '#B82D38', marginBottom: '16px'
          }}>
            Te quedan {rateLimitInfo.remaining} intento(s) de registro
            {rateLimitInfo.resetAt ? `. Límite se reinicia a las ${rateLimitInfo.resetAt}` : ''}.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Nombre */}
          <div>
            <label style={{
              display: 'block', fontSize: '12px',
              fontWeight: 500, color: '#1A1A1A',
              letterSpacing: '.04em', marginBottom: '6px'
            }}>
              NOMBRE COMPLETO
            </label>
            <input
              id="name"
              type="text"
              placeholder="Tu nombre"
              disabled={isSubmitting || loading}
              {...register('name')}
              style={{
                width: '100%', background: '#FAF8F5',
                border: `0.5px solid ${errors.name ? '#E63946' : '#E2DDD6'}`,
                borderRadius: '6px', padding: '11px 14px',
                fontSize: '14px', color: '#1A1A1A',
                outline: 'none', boxSizing: 'border-box'
              }}
            />
            {errors.name && (
              <p style={{ marginTop: '4px', fontSize: '11px', color: '#E63946' }}>
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label style={{
              display: 'block', fontSize: '12px',
              fontWeight: 500, color: '#1A1A1A',
              letterSpacing: '.04em', marginBottom: '6px'
            }}>
              EMAIL
            </label>
            <input
              id="email"
              type="email"
              placeholder="tu@email.com"
              disabled={isSubmitting || loading}
              {...register('email')}
              style={{
                width: '100%', background: '#FAF8F5',
                border: `0.5px solid ${errors.email ? '#E63946' : '#E2DDD6'}`,
                borderRadius: '6px', padding: '11px 14px',
                fontSize: '14px', color: '#1A1A1A',
                outline: 'none', boxSizing: 'border-box'
              }}
            />
            {errors.email && (
              <p style={{ marginTop: '4px', fontSize: '11px', color: '#E63946' }}>
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Contraseña */}
          <div>
            <label style={{
              display: 'block', fontSize: '12px',
              fontWeight: 500, color: '#1A1A1A',
              letterSpacing: '.04em', marginBottom: '6px'
            }}>
              CONTRASEÑA
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                disabled={isSubmitting || loading}
                {...register('password', {
                  onChange: (e) => setPasswordValue(e.target.value)
                })}
                style={{
                  width: '100%', background: '#FAF8F5',
                  border: `0.5px solid ${errors.password ? '#E63946' : '#E2DDD6'}`,
                  borderRadius: '6px', padding: '11px 44px 11px 14px',
                  fontSize: '14px', color: '#1A1A1A',
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                disabled={isSubmitting || loading}
                style={{
                  position: 'absolute', right: '12px', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: '#9E9E9E',
                  display: 'flex', alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Indicador visual de requisitos */}
            {passwordValue.length > 0 && (
              <div style={{
                marginTop: '8px', display: 'flex',
                flexWrap: 'wrap', gap: '6px'
              }}>
                {passwordRequirements.map((req) => {
                  const met = req.regex.test(passwordValue);
                  return (
                    <span key={req.label} style={{
                      fontSize: '10px', padding: '2px 8px',
                      borderRadius: '99px', fontWeight: 500,
                      background: met ? '#FFF0F1' : '#F7F4EF',
                      color: met ? '#B82D38' : '#9E9E9E',
                      border: `0.5px solid ${met ? '#E63946' : '#E2DDD6'}`
                    }}>
                      {met ? '✓' : '○'} {req.label}
                    </span>
                  );
                })}
              </div>
            )}

            {errors.password && (
              <p style={{ marginTop: '4px', fontSize: '11px', color: '#E63946' }}>
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirmar contraseña */}
          <div>
            <label style={{
              display: 'block', fontSize: '12px',
              fontWeight: 500, color: '#1A1A1A',
              letterSpacing: '.04em', marginBottom: '6px'
            }}>
              CONFIRMAR CONTRASEÑA
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Repite tu contraseña"
                disabled={isSubmitting || loading}
                {...register('confirmPassword')}
                style={{
                  width: '100%', background: '#FAF8F5',
                  border: `0.5px solid ${errors.confirmPassword ? '#E63946' : '#E2DDD6'}`,
                  borderRadius: '6px', padding: '11px 44px 11px 14px',
                  fontSize: '14px', color: '#1A1A1A',
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                disabled={isSubmitting || loading}
                style={{
                  position: 'absolute', right: '12px', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: '#9E9E9E',
                  display: 'flex', alignItems: 'center'
                }}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p style={{ marginTop: '4px', fontSize: '11px', color: '#E63946' }}>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Error general */}
          {error && (
            <div style={{
              background: '#FFF0F1', border: '0.5px solid #E63946',
              borderRadius: '8px', padding: '10px 14px',
              fontSize: '13px', color: '#B82D38'
            }}>
              {error}
            </div>
          )}

          {/* Botón */}
          <button
            type="submit"
            disabled={isSubmitting || loading}
            style={{
              width: '100%',
              background: isSubmitting || loading ? '#9E9E9E' : '#E63946',
              color: '#fff', fontSize: '12px', fontWeight: 500,
              letterSpacing: '.08em', padding: '13px',
              borderRadius: '5px', border: 'none',
              cursor: isSubmitting || loading ? 'not-allowed' : 'pointer',
              transition: 'background .15s'
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting && !loading)
                e.currentTarget.style.background = '#FF5A65';
            }}
            onMouseLeave={(e) => {
              if (!isSubmitting && !loading)
                e.currentTarget.style.background = '#E63946';
            }}
          >
            {isSubmitting || loading ? 'REGISTRANDO...' : 'CREAR CUENTA'}
          </button>

        </form>
      </div>
    </div>
  );
}