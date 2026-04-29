import { useState, useCallback } from 'react';
import { AxiosError } from 'axios';
import apiClient from '../api/client';

/**
 * Hook personalizado para manejar llamadas API
 * 
 * Proporciona:
 * - Data tipada
 * - Estado de carga
 * - Manejo de errores
 * - Callback para ejecutar la llamada cuando se necesite
 */

interface UseApiOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (error: AxiosError) => void;
}

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AxiosError | null>(null);

  const execute = useCallback(
    async <T,>(
      method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
      endpoint: string,
      data?: unknown,
      options?: UseApiOptions
    ): Promise<T | null> => {
      try {
        setLoading(true);
        setError(null);

        let response;
        switch (method) {
          case 'GET':
            response = await apiClient.get<T>(endpoint);
            break;
          case 'POST':
            response = await apiClient.post<T>(endpoint, data);
            break;
          case 'PUT':
            response = await apiClient.put<T>(endpoint, data);
            break;
          case 'DELETE':
            response = await apiClient.delete<T>(endpoint);
            break;
          case 'PATCH':
            response = await apiClient.patch<T>(endpoint, data);
            break;
        }

        options?.onSuccess?.(response.data);
        return response.data;
      } catch (err) {
        const axiosError = err as AxiosError;
        setError(axiosError);
        options?.onError?.(axiosError);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { execute, loading, error };
};
