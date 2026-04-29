import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateCustomerSchema, type UpdateCustomerFormData } from '../../schemas/customer_schema';
import { api } from '../../api/axios';
import { getCustomerByDni, type CustomerProfile } from '../../api/users';
import { useAuthStore } from '../../store/auth_store';

export default function Profile() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastLookupRef = useRef<string>('');

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<UpdateCustomerFormData>({
    resolver: zodResolver(updateCustomerSchema),
  });

  const dniValue = useWatch({ control, name: 'dni' });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get<CustomerProfile>('/customers/me');
        reset({
          firstName: data.firstName ?? '',
          lastName: data.lastName ?? '',
          phone: data.phone ?? '',
          dni: data.dni ?? '',
          taxId: data.taxId ?? '',
          birthDate: data.birthDate
            ? new Date(data.birthDate).toISOString().split('T')[0]
            : '',
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar perfil');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [reset]);

  useEffect(() => {
    const normalizedDni = (dniValue ?? '').trim();

    if (normalizedDni.length !== 10 || normalizedDni === lastLookupRef.current) {
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setError(null);
        setLookupMessage(null);
        setLookupLoading(true);
        const { data } = await getCustomerByDni(normalizedDni);

        reset((currentValues) => ({
          ...currentValues,
          dni: data.dni ?? normalizedDni,
          firstName: data.firstName ?? currentValues.firstName ?? '',
          lastName: data.lastName ?? currentValues.lastName ?? '',
          phone: data.phone ?? currentValues.phone ?? '',
          taxId: data.taxId ?? currentValues.taxId ?? '',
          birthDate: data.birthDate
            ? new Date(data.birthDate).toISOString().split('T')[0]
            : currentValues.birthDate ?? '',
        }));

        lastLookupRef.current = normalizedDni;
        setLookupMessage('Datos autocompletados desde la cédula');
      } catch (lookupError) {
        const statusCode = lookupError instanceof Error && 'statusCode' in lookupError
          ? (lookupError as Error & { statusCode?: number }).statusCode
          : undefined;

        if (statusCode !== 404) {
          setError(lookupError instanceof Error ? lookupError.message : 'No se pudo buscar el cliente');
        } else {
          setLookupMessage(null);
        }
      } finally {
        setLookupLoading(false);
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [dniValue, reset]);

  const onSubmit = async (data: UpdateCustomerFormData) => {
    setSaving(true);
    setSuccess(false);
    setError(null);
    try {
      await api.put('/customers/me', data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="px-4 py-10 text-slate-500">Cargando perfil...</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">
          Mi cuenta
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">
          Mi perfil
        </h1>
        <p className="mt-1 text-slate-500">{user?.email}</p>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Perfil actualizado correctamente
        </div>
      )}

      {lookupMessage && (
        <div className="mb-4 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
          {lookupMessage}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nombre
            </label>
            <input
              {...register('firstName')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Tu nombre"
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Apellido
            </label>
            <input
              {...register('lastName')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Tu apellido"
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Cédula (DNI)
          </label>
          <input
            {...register('dni')}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            placeholder="0123456789"
            maxLength={10}
          />
          {lookupLoading && (
            <p className="mt-1 text-sm text-slate-500">Buscando datos del cliente...</p>
          )}
          {errors.dni && (
            <p className="mt-1 text-sm text-red-600">{errors.dni.message}</p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Teléfono
            </label>
            <input
              {...register('phone')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="+593 99 999 9999"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Fecha de nacimiento
            </label>
            <input
              type="date"
              {...register('birthDate')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            RUC <span className="text-slate-400 font-normal">(opcional)</span>
          </label>
          <input
            {...register('taxId')}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            placeholder="0123456789001"
            maxLength={13}
          />
          {errors.taxId && (
            <p className="mt-1 text-sm text-red-600">{errors.taxId.message}</p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:bg-slate-400"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}