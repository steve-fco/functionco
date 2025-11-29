

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
    AppState, Project, Task, DailyReport, Material, ChangeOrder, Approval, Photo, Document, User, 
    Allocation, AuditLog, ContractForm, Estimate, Lead, PurchaseOrder, ProjectSchedule, CompanyId, 
    GanttTask, EstimateCategory, EstimateItem, EstimateSubItem 
} from '../types';
import { INITIAL_STATE } from '../constants';

interface DataContextType {
  state: AppState;
  actions: {
    projects: {
       create: (data: Partial<Project>) => void;
       updateLinks: (id: string, sheetUrl: string, driveUrl: string) => void;
    };
    tasks: {
        create: (data: Partial<Task>) => string;
        updateStage: (id: string, stage: Task['stage']) => void;
    };
    materials: {
        add: (data: Partial<Material>) => void;
    };
    changeOrders: {
        create: (data: Partial<ChangeOrder>) => void;
        updateStatus: (id: string, status: ChangeOrder['stats']) => void;
    };
    approvals: {
        decide: (id: string, decision: Approval['decision']) => void;
    };
    reports: {
        submit: (data: Partial<DailyReport> & { uploadedFiles?: File[] }) => void;
        update: (id: string, data: Partial<DailyReport>) => void;
        updateStatus: (id: string, status: DailyReport['status']) => void;
    };
    contractForms: {
        create: (data: Partial<ContractForm>) => void;
        update: (id: string, data: Partial<ContractForm>) => void;
        updateStatus: (id: string, status: ContractForm['status']) => void;
    };
    estimates: {
        create: (projectId: string, cmpny: CompanyId) => void;
        addItem: (estId: string, catId: string) => void;
        addCategory: (estId: string) => void;
        updateItem: (estId: string, catId: string, itemId: string, data: Partial<EstimateItem>) => void;
        updateCategory: (estId: string, catId: string, title: string) => void;
        addSubItem: (estId: string, catId: string, itemId: string) => void;
        updateSubItem: (estId: string, catId: string, itemId: string, subId: string, data: Partial<EstimateSubItem>) => void;
        importData: (estId: string, categories: EstimateCategory[]) => void;
        deleteCategory: (estId: string, catId: string) => void;
    };
    leads: {
        create: (data: Partial<Lead>) => void;
    };
    purchaseOrders: {
        create: (data: Partial<PurchaseOrder>) => void;
        updateStatus: (id: string, status: PurchaseOrder['status']) => void;
    };
    users: {
        update: (id: string, data: Partial<User>) => void;
        register: (data: Partial<User>) => void;
        delete: (id: string) => void;
    };
    allocations: {
        create: (data: Partial<Allocation>) => string;
    };
    schedules: {
        create: (projectId: string, cmpny: CompanyId) => string;
        generateFromEstimate: (projectId: string) => void;
        addTask: (scheduleId: string, task: Omit<GanttTask, 'id'>) => void;
        updateTask: (scheduleId: string, taskId: string, task: Partial<GanttTask>) => void;
    }
  };
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);

  const generateId = (prefix: string) => `${prefix}-${Date.now()}`;
  const getTimestamp = () => new Date().toLocaleString();

  const createAuditLog = (event: string, cmpny: CompanyId) => {
      setState(prev => ({
          ...prev,
          auditLogs: [{
              id: generateId('LOG'),
              event,
              actor: 'Current User', 
              timestamp: getTimestamp(),
              cmpny
          }, ...prev.auditLogs]
      }));
  };

  const actions = {
      projects: {
          create: (data: Partial<Project>) => {
              const id = generateId('PRJ');
              setState(prev => ({
                  ...prev,
                  projects: [...prev.projects, { id, status: 'Active', ...data } as Project]
              }));
          },
          updateLinks: (id: string, sheetUrl: string, driveUrl: string) => {
              setState(prev => ({
                  ...prev,
                  projects: prev.projects.map(p => p.id === id ? { ...p, googleSheetUrl: sheetUrl, driveFolderUrl: driveUrl } : p)
              }));
          }
      },
      tasks: {
          create: (data: Partial<Task>) => {
              const id = generateId('TSK');
              setState(prev => ({
                  ...prev,
                  tasks: [...prev.tasks, { id, stage: 'Backlog', ...data } as Task]
              }));
              return id;
          },
          updateStage: (id: string, stage: Task['stage']) => {
              setState(prev => ({
                  ...prev,
                  tasks: prev.tasks.map(t => t.id === id ? { ...t, stage } : t)
              }));
          }
      },
      materials: {
          add: (data: Partial<Material>) => {
               setState(prev => ({
                  ...prev,
                  materials: [...prev.materials, { id: generateId('MAT'), status: 'Ordered', ...data } as Material]
              }));
          }
      },
      changeOrders: {
          create: (data: Partial<ChangeOrder>) => {
               setState(prev => ({
                  ...prev,
                  changeOrders: [...prev.changeOrders, { chgId: generateId('CO'), stats: 'Draft', ...data } as ChangeOrder]
              }));
          },
          updateStatus: (id: string, status: ChangeOrder['stats']) => {
               setState(prev => ({
                  ...prev,
                  changeOrders: prev.changeOrders.map(c => c.chgId === id ? { ...c, stats: status } : c)
              }));
          }
      },
      approvals: {
          decide: (id: string, decision: Approval['decision']) => {
               setState(prev => ({
                  ...prev,
                  approvals: prev.approvals.map(a => a.id === id ? { ...a, decision } : a)
              }));
          }
      },
      reports: {
          submit: (data: Partial<DailyReport> & { uploadedFiles?: File[] }) => {
              const newReport: DailyReport = {
                  id: generateId('RPT'),
                  status: 'Submitted',
                  ...data,
                  photos: data.uploadedFiles ? data.uploadedFiles.map(f => URL.createObjectURL(f)) : [],
              } as DailyReport;
              setState(prev => ({
                  ...prev,
                  dailyReports: [newReport, ...prev.dailyReports]
              }));
          },
          update: (id: string, data: Partial<DailyReport>) => {
              setState(prev => ({
                  ...prev,
                  dailyReports: prev.dailyReports.map(r => r.id === id ? { ...r, ...data } : r)
              }));
          },
          updateStatus: (id: string, status: DailyReport['status']) => {
              setState(prev => ({
                  ...prev,
                  dailyReports: prev.dailyReports.map(r => r.id === id ? { ...r, status } : r)
              }));
          }
      },
      contractForms: {
          create: (data: Partial<ContractForm>) => {
              const newForm: ContractForm = {
                  id: generateId('CF'),
                  status: 'Pending',
                  submissionLog: [],
                  ...data
              } as ContractForm;
              setState(prev => ({
                  ...prev,
                  contractForms: [newForm, ...prev.contractForms]
              }));
          },
          update: (id: string, data: Partial<ContractForm>) => {
               setState(prev => ({
                  ...prev,
                  contractForms: prev.contractForms.map(f => f.id === id ? { ...f, ...data } : f)
              }));
          },
          updateStatus: (id: string, status: ContractForm['status']) => {
               setState(prev => ({
                  ...prev,
                  contractForms: prev.contractForms.map(f => f.id === id ? { ...f, status } : f)
              }));
          }
      },
      estimates: {
          create: (projectId: string, cmpny: CompanyId) => {
              // Initialize with Standard Categories
              const defaultCategories: EstimateCategory[] = [
                  { id: generateId('CAT-1'), title: 'Preliminaries', items: [] },
                  { id: generateId('CAT-2'), title: 'Demolition', items: [] },
                  { id: generateId('CAT-3'), title: 'Substructure', items: [] },
                  { id: generateId('CAT-4'), title: 'Superstructure', items: [] },
                  { id: generateId('CAT-5'), title: 'Services', items: [] },
                  { id: generateId('CAT-6'), title: 'Finishes', items: [] },
              ];

              const newEst: Estimate = {
                  id: generateId('EST'),
                  projectId,
                  cmpny,
                  status: 'Draft',
                  totalExTax: 0,
                  totalMarkup: 0,
                  totalTax: 0,
                  quoteTotal: 0,
                  categories: defaultCategories
              };
              setState(prev => ({ ...prev, estimates: [...prev.estimates, newEst] }));
          },
          addCategory: (estId: string) => {
              setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: [...e.categories, { id: generateId('CAT'), title: 'New Category', items: [] }]
                  } : e)
              }));
          },
          deleteCategory: (estId: string, catId: string) => {
              setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: e.categories.filter(c => c.id !== catId)
                  } : e)
              }));
          },
          addItem: (estId: string, catId: string) => {
               setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: e.categories.map(c => c.id === catId ? {
                          ...c,
                          items: [...c.items, { 
                              id: generateId('ITM'), 
                              description: 'New Item', 
                              type: 'Material', 
                              qty: 1, 
                              uom: 'each', 
                              unitCost: 0, 
                              markupPercent: 20, 
                              taxPercent: 10 
                          }]
                      } : c)
                  } : e)
              }));
          },
          updateItem: (estId: string, catId: string, itemId: string, data: Partial<EstimateItem>) => {
              setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: e.categories.map(c => c.id === catId ? {
                          ...c,
                          items: c.items.map(i => i.id === itemId ? { ...i, ...data } : i)
                      } : c)
                  } : e)
              }));
          },
          updateCategory: (estId: string, catId: string, title: string) => {
              setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: e.categories.map(c => c.id === catId ? { ...c, title } : c)
                  } : e)
              }));
          },
          addSubItem: (estId: string, catId: string, itemId: string) => {
               setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: e.categories.map(c => c.id === catId ? {
                          ...c,
                          items: c.items.map(i => i.id === itemId ? { 
                              ...i, 
                              subItems: [...(i.subItems || []), { id: generateId('SUB'), description: 'New Component', type: 'Material', qty: 1, uom: 'each', unitCost: 0 }] 
                          } : i)
                      } : c)
                  } : e)
              }));
          },
          updateSubItem: (estId: string, catId: string, itemId: string, subId: string, data: Partial<EstimateSubItem>) => {
               setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? {
                      ...e,
                      categories: e.categories.map(c => c.id === catId ? {
                          ...c,
                          items: c.items.map(i => i.id === itemId ? { 
                              ...i, 
                              subItems: i.subItems?.map(s => s.id === subId ? { ...s, ...data } : s)
                          } : i)
                      } : c)
                  } : e)
              }));
          },
          importData: (estId: string, categories: EstimateCategory[]) => {
               setState(prev => ({
                  ...prev,
                  estimates: prev.estimates.map(e => e.id === estId ? { ...e, categories } : e)
              }));
          }
      },
      leads: {
          create: (data: Partial<Lead>) => {
              setState(prev => ({
                  ...prev,
                  leads: [...prev.leads, { id: generateId('LD'), stage: 'New', ...data } as Lead]
              }));
          }
      },
      purchaseOrders: {
          create: (data: Partial<PurchaseOrder>) => {
              setState(prev => ({
                  ...prev,
                  purchaseOrders: [...prev.purchaseOrders, { id: generateId('PO'), poNumber: `PO-${Date.now()}`, status: 'Draft', ...data } as PurchaseOrder]
              }));
          },
          updateStatus: (id: string, status: PurchaseOrder['status']) => {
              setState(prev => ({
                  ...prev,
                  purchaseOrders: prev.purchaseOrders.map(p => p.id === id ? { ...p, status } : p)
              }));
          }
      },
      users: {
          update: (id: string, data: Partial<User>) => {
               setState(prev => ({
                  ...prev,
                  users: prev.users.map(u => u.id === id ? { ...u, ...data } : u)
              }));
          },
          register: (data: Partial<User>) => {
               setState(prev => ({
                  ...prev,
                  users: [...prev.users, { id: generateId('USR'), status: 'Pending', ...data } as User]
              }));
          },
          delete: (id: string) => {
              setState(prev => ({
                  ...prev,
                  users: prev.users.filter(u => u.id !== id)
              }));
          }
      },
      allocations: {
          create: (data: Partial<Allocation>) => {
              const id = generateId('AL');
              setState(prev => ({
                  ...prev,
                  allocations: [...prev.allocations, { id, status: 'Scheduled', ...data } as Allocation]
              }));
              return id;
          }
      },
      schedules: {
          create: (projectId: string, cmpny: CompanyId) => {
              const id = generateId('SCH');
              setState(prev => ({
                  ...prev,
                  schedules: [...prev.schedules, { id, projectId, cmpny, tasks: [] }]
              }));
              return id;
          },
          generateFromEstimate: (projectId: string) => {
              const estimate = state.estimates.find(e => e.projectId === projectId);
              if (estimate) {
                  const newTasks = estimate.categories.map((cat, i) => ({
                      id: generateId(`GT-${i}`),
                      name: cat.title,
                      category: 'Construction',
                      start: new Date().toISOString().split('T')[0],
                      end: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
                      progress: 0,
                      dependencies: []
                  }));
                  
                  setState(prev => ({
                      ...prev,
                      schedules: prev.schedules.map(s => s.projectId === projectId ? { ...s, tasks: newTasks } : s)
                  }));
              }
          },
          addTask: (scheduleId: string, task: Omit<GanttTask, 'id'>) => {
              setState(prev => ({
                  ...prev,
                  schedules: prev.schedules.map(s => s.id === scheduleId ? {
                      ...s,
                      tasks: [...s.tasks, { ...task, id: generateId('GT') }]
                  } : s)
              }));
          },
          updateTask: (scheduleId: string, taskId: string, task: Partial<GanttTask>) => {
               setState(prev => ({
                  ...prev,
                  schedules: prev.schedules.map(s => s.id === scheduleId ? {
                      ...s,
                      tasks: s.tasks.map(t => t.id === taskId ? { ...t, ...task } : t)
                  } : s)
              }));
          }
      }
  };

  return (
    <DataContext.Provider value={{ state, actions, setState }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};