import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CompanyId, CompanyConfig } from '../types';
import { COMPANY_CONFIGS } from '../constants';

interface CompanyContextType {
  selectedCompany: CompanyId;
  setCompany: (id: CompanyId) => void;
  selectedProjectId: string;
  setProjectId: (id: string) => void;
  getConfig: () => CompanyConfig;
  filterByCompany: <T extends { cmpny: CompanyId }>(items: T[]) => T[];
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

const STORAGE_KEY = 'functionco-company-filter';
const PROJECT_STORAGE_KEY = 'functionco-project-filter';

export const CompanyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCompany, setSelectedCompany] = useState<CompanyId>(CompanyId.ALL);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && Object.values(CompanyId).includes(saved as CompanyId)) {
      setSelectedCompany(saved as CompanyId);
    }
    
    const savedProject = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (savedProject) {
        setSelectedProjectId(savedProject);
    }
  }, []);

  const setCompany = (id: CompanyId) => {
    setSelectedCompany(id);
    localStorage.setItem(STORAGE_KEY, id);
    
    // Reset project filter when switching companies to prevent mismatch
    if (id !== CompanyId.ALL) {
        setSelectedProjectId('all');
        localStorage.setItem(PROJECT_STORAGE_KEY, 'all');
    }
  };

  const setProjectId = (id: string) => {
      setSelectedProjectId(id);
      localStorage.setItem(PROJECT_STORAGE_KEY, id);
  };

  const getConfig = () => COMPANY_CONFIGS[selectedCompany];

  const filterByCompany = <T extends { cmpny: CompanyId }>(items: T[]): T[] => {
    if (selectedCompany === CompanyId.ALL) return items;
    return items.filter((item) => item.cmpny === selectedCompany);
  };

  return (
    <CompanyContext.Provider value={{ selectedCompany, setCompany, selectedProjectId, setProjectId, getConfig, filterByCompany }}>
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};