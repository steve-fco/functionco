
import React, { useState, useEffect } from 'react';
import { CompanyProvider, useCompany } from './contexts/CompanyContext';
import { DataProvider, useData } from './contexts/DataContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ChangeDesk } from './components/ChangeDesk';
import { ContractForms } from './components/ContractForms';
import { Assistant } from './components/Assistant';
import { DailyReports } from './components/DailyReports';
import { Projects } from './components/Projects';
import { Estimating } from './components/Estimating';
import { SalesCRM } from './components/SalesCRM'; 
import { Schedule } from './components/Schedule'; 
import { PurchaseOrders } from './components/PurchaseOrders'; 
import { ProjectGantt } from './components/ProjectGantt'; 
import { LandingPage } from './components/LandingPage'; 
import { LoginPage } from './components/LoginPage'; 
import { UserManagement } from './components/UserManagement';
import { CompanyId, Project, Task, UserProfile } from './types';
import { Search, Plus, File, Sheet, Folder, Cloud, HardDrive } from 'lucide-react';
import { googleService } from './services/googleIntegration';
import { firebaseService } from './services/firebaseIntegration';
import { DriveExplorer } from './components/DriveExplorer';

// Error Boundary Component
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean}> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full items-center justify-center bg-[#0f121a] text-white p-8 text-center">
            <div>
                <h1 className="text-2xl font-bold mb-4">Something went wrong.</h1>
                <p className="text-slate-400 mb-6">The application encountered an unexpected error.</p>
                <button 
                    onClick={() => window.location.reload()} 
                    className="px-6 py-3 bg-blue-600 rounded-xl font-bold hover:bg-blue-500 transition"
                >
                    Reload Application
                </button>
            </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ... (Existing DataGrid and View Components: TasksView, MaterialsView, ApprovalsView, etc. remain unchanged)
const DataGrid = ({ title, data, columns, onAdd }: { title: string, data: any[], columns: { key: string, label: string, render?: (val: any, row: any) => React.ReactNode }[], onAdd?: () => void }) => {
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">{title}</h1>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
                        <input type="text" placeholder="Search..." className="pl-9 pr-4 py-2.5 glass-input rounded-xl text-sm w-full md:w-64" />
                    </div>
                    {onAdd && (
                         <button onClick={onAdd} className="relative inline-flex items-center justify-center gap-2 rounded-xl px-4 md:px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg text-sm hover:translate-y-[-1px] transition whitespace-nowrap">
                            <Plus size={16} /> <span className="hidden md:inline">Add New</span><span className="md:hidden">Add</span>
                        </button>
                    )}
                </div>
            </div>
            
            <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                        <thead className="bg-white/5 text-slate-400 uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                {columns.map(col => (
                                    <th key={col.key} className="px-6 py-4">{col.label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {data.length > 0 ? data.map((row, i) => (
                                <tr key={row.id || i} className="hover:bg-white/5 transition-colors text-slate-300">
                                    {columns.map(col => (
                                        <td key={`${row.id}-${col.key}`} className="px-6 py-4 border-none">
                                            {col.render ? col.render(row[col.key], row) : row[col.key]}
                                        </td>
                                    ))}
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-500 italic">
                                        No records found for current filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const TasksView = () => {
    const { filterByCompany, selectedProjectId } = useCompany();
    const { state, actions } = useData();
    let data = filterByCompany(state.tasks);
    if (selectedProjectId !== 'all') {
        data = data.filter(t => t.projectId === selectedProjectId);
    }
    const handleAdd = () => {
        const title = prompt("Task Title:");
        if (title) {
            actions.tasks.create({ title, owner: 'Unassigned', due: '2023-12-31', projectId: 'General' });
        }
    };
    const cols = [
        { key: 'title', label: 'Task', render: (v: string) => <span className="font-medium text-white">{v}</span> },
        { key: 'stage', label: 'Stage', render: (v: string, row: Task) => (
             <select
                value={v}
                onChange={(e) => actions.tasks.updateStage(row.id, e.target.value as any)}
                className={`px-2 py-1 rounded text-xs border bg-transparent cursor-pointer outline-none ${
                    v === 'Done' ? 'text-emerald-400 border-emerald-500/30' : 
                    v === 'In Progress' ? 'text-blue-400 border-blue-500/30' : 
                    'text-slate-400 border-slate-500/30'
                 }`}
             >
                <option className="bg-slate-900" value="Backlog">Backlog</option>
                <option className="bg-slate-900" value="In Progress">In Progress</option>
                <option className="bg-slate-900" value="QC">QC</option>
                <option className="bg-slate-900" value="Done">Done</option>
             </select>
        ) },
        { key: 'owner', label: 'Owner' },
        { key: 'due', label: 'Due Date' },
        { key: 'projectId', label: 'Project Ref', render: (v: string) => <span className="font-mono text-xs text-slate-500">{v}</span> },
    ];
    return <DataGrid title="Task Board" data={data} columns={cols} onAdd={handleAdd} />;
};

const MaterialsView = () => {
    const { filterByCompany } = useCompany();
    const { state, actions } = useData();
    const data = filterByCompany(state.materials);
    const handleAdd = () => {
        actions.materials.add({ item: 'New Material', vendor: 'General Vendor', eta: 'TBD' });
    };
    const cols = [
        { key: 'item', label: 'Item', render: (v: string) => <span className="font-medium text-white">{v}</span> },
        { key: 'vendor', label: 'Vendor' },
        { key: 'status', label: 'Status', render: (v: string) => (
            <span className={`px-2 py-0.5 rounded text-xs ${
                v === 'Delivered' ? 'bg-emerald-500/20 text-emerald-400' :
                v === 'Delayed' ? 'bg-red-500/20 text-red-400' :
                'bg-blue-500/20 text-blue-400'
            }`}>{v}</span>
        )},
        { key: 'eta', label: 'ETA' },
    ];
    return <DataGrid title="Materials Tracker" data={data} columns={cols} onAdd={handleAdd} />;
};

const ApprovalsView = () => {
    const { filterByCompany } = useCompany();
    const { state, actions } = useData();
    const data = filterByCompany(state.approvals);
    const cols = [
        { key: 'recordId', label: 'Reference', render: (v: string) => <span className="font-mono text-accent">{v}</span> },
        { key: 'decision', label: 'Decision', render: (v: string, row: any) => (
            v === 'Pending' ? (
                <div className="flex gap-1">
                    <button onClick={() => actions.approvals.decide(row.id, 'Approved')} className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-xs hover:bg-emerald-500/30">Approve</button>
                    <button onClick={() => actions.approvals.decide(row.id, 'Rejected')} className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/30">Reject</button>
                </div>
            ) : (
             <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                v === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                v === 'Rejected' ? 'bg-red-500/10 text-red-400' :
                'bg-amber-500/10 text-amber-400'
            }`}>{v}</span>
            )
        )},
        { key: 'owner', label: 'Owner' },
    ];
    return <DataGrid title="Approval Center" data={data} columns={cols} />;
};

const DocumentsView = () => {
    const { filterByCompany, selectedProjectId, setProjectId } = useCompany();
    const { state, actions } = useData();
    const projects = filterByCompany(state.projects);
    
    const [viewingProject, setViewingProject] = useState<Project | null>(null);

    useEffect(() => {
        if (selectedProjectId !== 'all') {
            const p = projects.find(proj => proj.id === selectedProjectId);
            if (p) setViewingProject(p);
        } else {
            setViewingProject(null);
        }
    }, [selectedProjectId, projects]);

    const handleProjectClick = (project: Project) => {
        setProjectId(project.id); 
        setViewingProject(project);
    };

    if (viewingProject) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-1">Project Documents</h1>
                        <p className="text-slate-400 text-sm">Viewing files for <span className="text-white font-bold">{viewingProject.name}</span></p>
                    </div>
                    <button 
                        onClick={() => { setProjectId('all'); setViewingProject(null); }}
                        className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium transition"
                    >
                        Back to All Projects
                    </button>
                </div>
                
                <div className="h-[700px] rounded-2xl overflow-hidden border border-white/10 relative">
                    <DriveExplorer 
                        project={viewingProject} 
                        onClose={() => { setProjectId('all'); setViewingProject(null); }}
                        onSaveLink={(url) => actions.projects.updateLinks(viewingProject.id, viewingProject.googleSheetUrl || '', url)}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-semibold tracking-tight text-white">Document Repository</h1>
            <p className="text-slate-400">Select a project to access its Google Drive files and contracts.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {projects.map(project => (
                    <div 
                        key={project.id} 
                        onClick={() => handleProjectClick(project)}
                        className="glass-card p-5 rounded-xl border border-white/5 hover:bg-white/10 hover:border-white/20 transition cursor-pointer group flex flex-col items-center text-center gap-3"
                    >
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br ${project.driveFolderUrl ? 'from-blue-500/20 to-indigo-500/20 text-blue-400' : 'from-slate-700/50 to-slate-600/50 text-slate-500'}`}>
                            {project.driveFolderUrl ? <Cloud size={32} /> : <HardDrive size={32} />}
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm truncate max-w-[200px]">{project.name}</h3>
                            <p className="text-xs text-slate-500 font-mono mt-1">{project.projectCode}</p>
                        </div>
                        {project.driveFolderUrl ? (
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-2">Drive Connected</span>
                        ) : (
                            <span className="text-[10px] text-slate-500 bg-white/5 px-2 py-0.5 rounded-full mt-2">No Link</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const PhotosView = () => {
    const { filterByCompany } = useCompany();
    const { state } = useData();
    const data = filterByCompany(state.photos);
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-semibold tracking-tight text-white">Site Photo Album</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {data.map((photo) => (
                    <div key={photo.id} className="group relative aspect-square bg-slate-800 rounded-xl overflow-hidden border border-white/10">
                        <img src={photo.url} alt={photo.tag} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent text-white">
                            <div className="text-xs font-bold truncate">{photo.project}</div>
                            <div className="text-xs opacity-80">{photo.tag}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AuditView = () => {
    const { filterByCompany } = useCompany();
    const { state } = useData();
    const data = filterByCompany(state.auditLogs);
    const cols = [
        { key: 'timestamp', label: 'Time', render: (v: string) => <span className="font-mono text-xs text-slate-500">{v}</span> },
        { key: 'event', label: 'Event', render: (v: string) => <span className="font-medium text-white">{v}</span> },
        { key: 'actor', label: 'Actor' },
    ];
    return <DataGrid title="Audit Trail" data={data} columns={cols} />;
};

const AppContent: React.FC<{ currentUser: UserProfile; onLogout: () => void }> = ({ currentUser, onLogout }) => {
    const [activeView, setActiveView] = useState(currentUser.role === 'staff' ? 'dashboard' : 'reports');
    const [isAssistantOpen, setIsAssistantOpen] = useState(false);

    const renderView = () => {
        switch (activeView) {
            case 'dashboard': return <Dashboard />;
            case 'projects': return <Projects />;
            case 'estimating': return <Estimating />; 
            case 'contractForms': return <ContractForms />;
            case 'tasks': return <TasksView />;
            case 'changedesk': return <ChangeDesk />;
            case 'reports': return <DailyReports currentUser={currentUser} />;
            case 'materials': return <MaterialsView />;
            case 'approvals': return <ApprovalsView />;
            case 'documents': return <DocumentsView />;
            case 'photos': return <PhotosView />;
            case 'users': return <UserManagement />; 
            case 'audit': return <AuditView />;
            case 'sales': return <SalesCRM />; 
            case 'schedule': return <Schedule />; 
            case 'purchaseOrders': return <PurchaseOrders />;
            case 'gantt': return <ProjectGantt />; 
            default: return currentUser.role === 'staff' ? <Dashboard /> : <DailyReports currentUser={currentUser} />;
        }
    };

    return (
        <Layout 
            activeView={activeView} 
            onNavigate={setActiveView}
            onToggleAssistant={() => setIsAssistantOpen(!isAssistantOpen)}
            currentUser={currentUser}
            onLogout={onLogout}
        >
            {renderView()}
            {isAssistantOpen && <Assistant onClose={() => setIsAssistantOpen(false)} />}
        </Layout>
    );
};

export default function App() {
  const [appState, setAppState] = useState<'landing' | 'login' | 'app'>('landing');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  useEffect(() => {
      firebaseService.init();
      googleService.initClient();
  }, []);

  const handleLogin = (role: 'staff' | 'subcontractor', profile?: UserProfile) => {
      setCurrentUser(profile || {
          id: 'GUEST',
          name: 'Guest User',
          email: 'guest@example.com',
          role: role
      });
      setAppState('app');
  };

  const handleLogout = () => {
      if (currentUser?.googleToken) {
          googleService.logout(currentUser.googleToken);
      }
      firebaseService.logout();
      setCurrentUser(null);
      setAppState('landing');
  };

  return (
    <ErrorBoundary>
        <CompanyProvider>
        <DataProvider>
            {appState === 'landing' && (
                <LandingPage onLogin={() => setAppState('login')} />
            )}
            
            {appState === 'login' && (
                <LoginPage onLogin={handleLogin} onBack={() => setAppState('landing')} />
            )}

            {appState === 'app' && currentUser && (
                <AppContent currentUser={currentUser} onLogout={handleLogout} />
            )}
        </DataProvider>
        </CompanyProvider>
    </ErrorBoundary>
  );
}
