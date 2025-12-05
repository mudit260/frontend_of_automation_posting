import { create } from 'zustand';

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'success' | 'error' | 'info';
  platform: 'Instagram' | 'Facebook' | 'LinkedIn' | 'System';
  message: string;
  details?: any;
}

interface LoggerState {
  logs: LogEntry[];
  addLog: (entry: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
}

export const useLogger = create<LoggerState>((set) => ({
  logs: [],
  addLog: (entry) =>
    set((state) => ({
      logs: [
        {
          ...entry,
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now(),
        },
        ...state.logs,
      ],
    })),
  clearLogs: () => set({ logs: [] }),
}));
