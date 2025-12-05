import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ApiConfigState {
  baseUrl: string;
  setBaseUrl: (url: string) => void;
}

export const useApiConfig = create<ApiConfigState>()(
  persist(
    (set) => ({
      baseUrl: 'http://localhost:8000',
      setBaseUrl: (url) => set({ baseUrl: url }),
    }),
    {
      name: 'api-config',
    }
  )
);
