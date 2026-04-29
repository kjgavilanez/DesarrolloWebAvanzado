import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getCustomerByDni } from '../../api/users';
import { updateCustomerSchema, type UpdateCustomerFormData } from '../../schemas/customer_schema';

export interface CustomerEditableData {
  id: string;
  dni: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  birthDate: string | null;
  taxId: string | null;
}

interface CustomerEditModalProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  customer: CustomerEditableData | null;
  onClose: () => void;
  onSubmit: (data: UpdateCustomerFormData) => Promise<void>;
}

export default function CustomerEditModal({
  isOpen,
  title,
  subtitle,
  customer,
  onClose,
  onSubmit,
}: CustomerEditModalProps) {
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const lastLookupRef = useRef<string>('');

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<UpdateCustomerFormData>({
    resolver: zodResolver(updateCustomerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      dni: '',
      taxId: '',
      birthDate: '',
    },
  });

  const dniValue = useWatch({ control, name: 'dni' });

  useEffect(() => {
    if (!isOpen || !customer) {
      return;
    }

    reset({
      firstName: customer.firstName ?? '',
      lastName: customer.lastName ?? '',
      phone: customer.phone ?? '',
      dni: customer.dni ?? '',
      taxId: customer.taxId ?? '',
      birthDate: customer.birthDate ? new Date(customer.birthDate).toISOString().split('T')[0] : '',
    });
    lastLookupRef.current = customer.dni ?? '';
    setLookupMessage(null);
    setFormError(null);
  }, [customer, isOpen, reset]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const normalizedDni = (dniValue ?? '').trim();
    if (normalizedDni.length !== 10 || normalizedDni === lastLookupRef.current) {
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setLookupLoading(true);
        setFormError(null);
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
          setFormError(lookupError instanceof Error ? lookupError.message : 'No se pudo buscar el cliente');
        }
        setLookupMessage(null);
      } finally {
        setLookupLoading(false);
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [dniValue, isOpen, reset]);

  if (!isOpen || !customer) {
    return null;
  }

  const handleClose = () => {
    setFormError(null);
    setLookupMessage(null);
    onClose();
  };

  const handleFormSubmit = async (data: UpdateCustomerFormData) => {
    try {
      setFormError(null);
      await onSubmit(data);
      handleClose();
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : 'No se pudo guardar el cliente');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">{title}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{customer.firstName || customer.lastName ? `${customer.firstName ?? ''} ${customer.lastName ?? ''}`.trim() : 'Editar cliente'}</h2>
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          </div>
          <button
            onClick={handleClose}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>

        {formError && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        {lookupMessage && (
          <div className="mb-4 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
            {lookupMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Cédula</label>
            <input
              {...register('dni')}
              maxLength={10}
              placeholder="0123456789"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
            {lookupLoading && <p className="mt-1 text-sm text-slate-500">Buscando datos del cliente...</p>}
            {errors.dni && <p className="mt-1 text-sm text-red-600">{errors.dni.message}</p>}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Nombre</label>
              <input
                {...register('firstName')}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="Nombre"
              />
              {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Apellido</label>
              <input
                {...register('lastName')}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="Apellido"
              />
              {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Teléfono</label>
              <input
                {...register('phone')}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="+593 99 999 9999"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Fecha de nacimiento</label>
              <input
                type="date"
                {...register('birthDate')}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">RUC</label>
            <input
              {...register('taxId')}
              maxLength={13}
              placeholder="0123456789001"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
            />
            {errors.taxId && <p className="mt-1 text-sm text-red-600">{errors.taxId.message}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
