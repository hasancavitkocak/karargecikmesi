import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { DecisionRecord } from '../types';
import { initialRecords, calculateCost } from '../data/mockData';

interface AppContextType {
  records: DecisionRecord[];
  addRecord: (record: Omit<DecisionRecord, 'id' | 'totalCost'>) => void;
  updateRecord: (id: string, record: Omit<DecisionRecord, 'id' | 'totalCost'>) => void;
  deleteRecord: (id: string) => void;
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [records, setRecords] = useState<DecisionRecord[]>(initialRecords);
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const addRecord = (record: Omit<DecisionRecord, 'id' | 'totalCost'>) => {
    const newRecord: DecisionRecord = {
      ...record,
      id: Date.now().toString(),
      totalCost: calculateCost(record),
    };
    setRecords(prev => [newRecord, ...prev]);
  };

  const updateRecord = (id: string, record: Omit<DecisionRecord, 'id' | 'totalCost'>) => {
    setRecords(prev =>
      prev.map(r => r.id === id ? { ...record, id, totalCost: calculateCost(record) } : r)
    );
  };

  const deleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  return (
    <AppContext.Provider value={{ records, addRecord, updateRecord, deleteRecord, activeMenu, setActiveMenu }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
