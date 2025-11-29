
import React, { ReactNode, useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { CompanyId, UserProfile, User } from '../types';
import { COMPANY_CONFIGS } from '../constants';
import { 
  LayoutDashboard, 
  FolderKanban, 
  FileText, 
  Settings, 
  Users, 
  ArrowRightLeft, 
  Sparkles,
  Package,
  CheckSquare,
  Image,
  File,
  History,
  ClipboardList,
  PenTool,
  Cloud,
  CheckCircle,
  LogOut,
  Calculator,
  TrendingUp,
  Calendar,
  ShoppingCart,
  GanttChartSquare,
  Menu,
  X,
  Shield,
  ChevronDown,
  User as UserIcon,
  Bell,
  Mail,
  Phone
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeView: string;
  onNavigate: (view: string) => void;
  onToggleAssistant: () => void;
  currentUser: UserProfile;
  onLogout: () => void;
}

// Custom "functionco." Wordmark SVG matched to user image
export const FunctioncoLogo = () => (
  <svg viewBox="0 0 500 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-32 md:w-48 h-auto">
    <text x="0" y="80" fontFamily="Inter, system-ui, sans-serif" fontWeight="900" fontSize="85" letterSpacing="-3">
      <tspan fill="#F3F0E6">functi</tspan>
      <tspan fill="#006C67">o</tspan>
      <tspan fill="#F3F0E6">n</tspan>
      <tspan fill="#FFC20E">c</tspan>
      <tspan fill="#F3F0E6">o</tspan>
      <tspan fill="#EE3E23">.</tspan>
    </text>
  </svg>
);

// Moved outside to prevent re-definition on every render
const NavButton: React.FC<{ item: any; isActive: boolean; onClick: () => void }> = ({ item, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all duration-200 ${
            isActive 
            ? 'bg-gradient-to-r from-primary/20 to-accent/10 text-white border border-white/10 shadow-[0_0_20px_rgba(238,62,35,0.15)]' 
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`}
    >
        <span className={isActive ? 'text-accent' : 'text-slate-500 group-hover:text-white'}>{item.icon}</span>
        {item.label}
    </button>
);

const UserSettingsModal: React.FC<{
    user: UserProfile;
    onClose: () => void;
    onSave: (data: any) => void;
}> = ({ user, onClose, onSave }) => {
    // Local state for settings form
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
        phone: '', // Placeholder as UserProfile might not have phone yet, in real app fetch from DB
        company: user.company || '',
        notifications: {
            email: true,
            sms: false
        }
    });

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-full max-w-md bg-[#0f121a] border border-white/10 rounded-2xl shadow-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Settings size={20} className="text-slate-400" /> Account Settings
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20}/></button>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center text-2xl font-bold text-white overflow-hidden">
                            {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0)}
                        </div>
                        <div>
                            <div className="text-white font-bold">{user.name}</div>
                            <div className="text-slate-400 text-xs">{user.role === 'staff' ? 'Staff Member' : 'Subcontractor'}</div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Display Name</label>
                        <input className="w-full glass-input rounded-xl px-4 py-2 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Contact Email</label>
                        <div className="relative">
                            <Mail size={14} className="absolute left-3 top-3 text-slate-500" />
                            <input className="w-full glass-input rounded-xl pl-9 pr-3 py-2 text-sm opacity-70 cursor-not-allowed" value={formData.email} readOnly />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Phone Number</label>
                        <div className="relative">
                            <Phone size={14} className="absolute left-3 top-3 text-slate-500" />
                            <input className="w-full glass-input rounded-xl pl-9 pr-3 py-2 text-sm" placeholder="+61 400 ..." value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                        </div>
                    </div>

                    <div className="bg-white/5 rounded-xl p-4 border border-white/5 mt-4">
                        <div className="flex items-center gap-2 mb-3 text-sm font-bold text-white">
                            <Bell size={14} className="text-accent" /> Notification Preferences
                        </div>
                        <label className="flex items-center justify-between cursor-pointer mb-2">
                            <span className="text-xs text-slate-300">Email Alerts</span>
                            <input type="checkbox" checked={formData.notifications.email} onChange={e => setFormData({...formData, notifications: {...formData.notifications, email: e.target.checked}})} className="accent-blue-500" />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                            <span className="text-xs text-slate-300">SMS Alerts</span>
                            <input type="checkbox" checked={formData.notifications.sms} onChange={e => setFormData({...formData, notifications: {...formData.notifications, sms: e.target.checked}})} className="accent-blue-500" />
                        </label>
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white">Cancel</button>
                    <button onClick={() => onSave(formData)} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg">Save Changes</button>
                </div>
            </div>
        </div>
    )
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onNavigate, onToggleAssistant, currentUser, onLogout }) => {
  const { selectedCompany, setCompany, getConfig, selectedProjectId, setProjectId } = useCompany();
  const { state, actions } = useData();
  const config = getConfig();
  
  const userRole = currentUser.role;

  const [isConnected, setIsConnected] = useState(true); // Simulate Auth State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Define all possible nav items
  const allPrimaryNav = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, roles: ['staff'] },
    { id: 'sales', label: 'Sales Pipeline', icon: <TrendingUp size={18} />, roles: ['staff'] },
    { id: 'projects', label: 'Projects', icon: <FolderKanban size={18} />, roles: ['staff'] },
    { id: 'estimating', label: 'Estimating', icon: <Calculator size={18} />, roles: ['staff'] }, 
    { id: 'gantt', label: 'Gantt Schedule', icon: <GanttChartSquare size={18} />, roles: ['staff', 'subcontractor'] },
    { id: 'purchaseOrders', label: 'Purchase Orders', icon: <ShoppingCart size={18} />, roles: ['staff'] },
    { id: 'contractForms', label: 'Contract Forms', icon: <PenTool size={18} />, roles: ['staff'] },
    { id: 'schedule', label: 'Resource Schedule', icon: <Calendar size={18} />, roles: ['staff', 'subcontractor'] },
    { id: 'tasks', label: 'Tasks', icon: <ClipboardList size={18} />, roles: ['staff', 'subcontractor'] },
    { id: 'changedesk', label: 'ChangeDesk', icon: <ArrowRightLeft size={18} />, roles: ['staff'] },
  ];

  const allInventoryNav = [
    { id: 'reports', label: 'Daily Reports', icon: <FileText size={18} />, roles: ['staff', 'subcontractor'] },
    { id: 'materials', label: 'Materials (Legacy)', icon: <Package size={18} />, roles: ['staff'] },
    { id: 'approvals', label: 'Approvals', icon: <CheckSquare size={18} />, roles: ['staff'] },
    { id: 'documents', label: 'Documents', icon: <File size={18} />, roles: ['staff', 'subcontractor'] },
    { id: 'photos', label: 'Photo Album', icon: <Image size={18} />, roles: ['staff', 'subcontractor'] },
    { id: 'users', label: 'Users & Roles', icon: <Users size={18} />, roles: ['staff'] },
    { id: 'audit', label: 'Audit Logs', icon: <History size={18} />, roles: ['staff'] },
  ];

  // Filter nav items based on user role
  const primaryNav = allPrimaryNav.filter(item => item.roles.includes(userRole));
  const inventoryNav = allInventoryNav.filter(item => item.roles.includes(userRole));

  // Projects list for dropdown
  const availableProjects = state.projects.filter(p => 
    selectedCompany === CompanyId.ALL || p.cmpny === selectedCompany
  );

  const handleNavClick = (viewId: string) => {
      onNavigate(viewId);
      setIsMobileMenuOpen(false);
  }

  const handleUpdateProfile = (data: any) => {
      // In a real app, you'd update the backend. Here we update the context if ID matches
      const existingUser = state.users.find(u => u.id === currentUser.id);
      if (existingUser) {
          actions.users.update(currentUser.id, { 
              name: data.name, 
              phone: data.phone,
              // Update other fields as needed
          });
      }
      setIsSettingsOpen(false);
      alert("Profile updated successfully!");
  };

  return (
    <div className="flex h-screen bg-[#0f121a] text-white overflow-hidden font-sans">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
          <UserSettingsModal 
            user={currentUser} 
            onClose={() => setIsSettingsOpen(false)} 
            onSave={handleUpdateProfile} 
          />
      )}

      {/* Sidebar (Desktop: Fixed, Mobile: Slide-in Drawer) */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-72 glass-panel flex flex-col flex-shrink-0 
        transition-transform duration-300 ease-out md:translate-x-0 md:m-4 md:rounded-2xl md:border-white/5
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        h-full md:h-auto bg-[#0f121a]/95 backdrop-blur-xl md:bg-transparent
      `}>
        <div className="p-6 pb-2 flex justify-between items-center">
            {/* Logo Area */}
            <div>
                <div className="mb-1 -ml-2">
                    <FunctioncoLogo />
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-medium ml-1">Genesis Platform</div>
            </div>
            {/* Mobile Close Button */}
            <button className="md:hidden text-slate-400 p-2" onClick={() => setIsMobileMenuOpen(false)}>
                <X size={24} />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 space-y-8 custom-scrollbar mt-4 pb-24 md:pb-4">
            {/* Filter Section */}
            {userRole === 'staff' && (
                <div className="space-y-2">
                    <div className="text-[10px] font-bold text-slate-500 px-3 uppercase tracking-[0.2em]">Master Filter</div>
                    <div className="space-y-1">
                    {Object.values(COMPANY_CONFIGS).map((c) => (
                        <button
                            key={c.id}
                            onClick={() => setCompany(c.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-3 transition-all border ${
                                selectedCompany === c.id 
                                ? `bg-${c.color}-500/10 text-${c.color}-400 border-${c.color}-500/20` 
                                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                            }`}
                        >
                            <span>{c.icon}</span>
                            {c.name}
                        </button>
                    ))}
                    </div>
                </div>
            )}

            {/* Primary Nav */}
            {primaryNav.length > 0 && (
                <div>
                    <div className="text-[10px] font-bold text-slate-500 mb-3 px-3 uppercase tracking-[0.2em]">Workflow</div>
                    <div className="space-y-1">
                        {primaryNav.map((item) => (
                            <NavButton 
                                key={item.id} 
                                item={item} 
                                isActive={activeView === item.id}
                                onClick={() => handleNavClick(item.id)} 
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Inventory Nav */}
            <div>
                <div className="text-[10px] font-bold text-slate-500 mb-3 px-3 uppercase tracking-[0.2em]">Data Inventory</div>
                <div className="space-y-1">
                    {inventoryNav.map((item) => (
                        <NavButton 
                            key={item.id} 
                            item={item} 
                            isActive={activeView === item.id}
                            onClick={() => handleNavClick(item.id)} 
                        />
                    ))}
                </div>
            </div>
        </div>

        <div className="p-4 border-t border-white/5 md:mb-0 mb-safe">
            <div className="flex items-center gap-2 px-3 py-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${userRole === 'staff' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">{userRole === 'staff' ? 'Staff Access' : 'Subcontractor'}</span>
            </div>
            <button onClick={onLogout} className="flex items-center gap-3 text-slate-400 hover:text-white text-sm font-medium px-3 py-2 w-full hover:bg-white/5 rounded-lg transition-colors">
                <LogOut size={18} /> Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
         {/* Top Header */}
         <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-8 flex-shrink-0 z-10 border-b border-white/5 md:border-none bg-[#0f121a]/80 backdrop-blur-md md:bg-transparent">
            <div className="flex items-center gap-3 overflow-hidden">
                 <button 
                    className="md:hidden p-2 -ml-2 text-slate-400 hover:text-white"
                    onClick={() => setIsMobileMenuOpen(true)}
                 >
                     <Menu size={24} />
                 </button>

                 <div className="flex items-center gap-2 text-slate-500 text-sm overflow-hidden whitespace-nowrap">
                     <span className="hidden md:inline hover:text-slate-300 cursor-pointer transition-colors">Functionco</span>
                     <span className="hidden md:inline text-slate-600">/</span>
                     <span className={`font-medium text-${config.color}-400 truncate max-w-[120px]`}>{config.name}</span>
                     
                     {/* Project Dropdown */}
                     <span className="text-slate-600 ml-1">/</span>
                     <div className="relative group flex-1 min-w-0">
                         <select
                            value={selectedProjectId}
                            onChange={(e) => setProjectId(e.target.value)}
                            className="bg-transparent text-slate-300 text-sm font-medium focus:outline-none cursor-pointer hover:text-white pr-8 py-1 max-w-[150px] md:max-w-[300px] truncate appearance-none"
                         >
                            <option value="all" className="bg-[#0f121a] text-slate-400">All Jobs</option>
                            {availableProjects.map(p => (
                                <option key={p.id} value={p.id} className="bg-[#0f121a] text-white">
                                    {p.name}
                                </option>
                            ))}
                         </select>
                     </div>
                 </div>
            </div>
            
            <div className="flex items-center gap-4">
                 {/* Google Status Simulation - Only for Staff */}
                 {userRole === 'staff' && (
                     <button 
                        onClick={() => setIsConnected(!isConnected)}
                        className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            isConnected 
                            ? 'bg-white/5 border-emerald-500/20 text-emerald-400' 
                            : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                        }`}
                     >
                        {isConnected ? (
                            <>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                <span className="hidden lg:inline">Workspace Connected</span>
                            </>
                        ) : (
                            <>
                                <Cloud size={12} />
                                Connect
                            </>
                        )}
                     </button>
                 )}

                 {/* User Profile Menu */}
                <div className="relative border-l border-white/5 pl-6">
                    <button 
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="flex items-center gap-3 group focus:outline-none"
                    >
                        <div className="text-right hidden lg:block">
                            <div className="text-sm font-medium text-white group-hover:text-accent transition-colors">{currentUser.name || 'User'}</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-wider">{userRole === 'staff' ? 'Management' : 'Contractor'}</div>
                        </div>
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 border border-white/10 flex items-center justify-center text-white text-xs font-bold shadow-lg overflow-hidden group-hover:ring-2 ring-white/10 transition-all">
                            {currentUser.avatar ? <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover"/> : (userRole === 'staff' ? 'EE' : 'JS')}
                        </div>
                        <ChevronDown size={14} className={`text-slate-500 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Dropdown */}
                    {isUserMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-30" onClick={() => setIsUserMenuOpen(false)}></div>
                            <div className="absolute right-0 top-full mt-3 w-64 bg-[#16181d] border border-white/10 rounded-2xl shadow-2xl p-2 z-40 animate-[scaleIn_0.1s_ease-out] origin-top-right">
                                <div className="px-3 py-3 border-b border-white/5 mb-2">
                                    <div className="text-white font-bold text-sm truncate">{currentUser.name}</div>
                                    <div className="text-xs text-slate-500 truncate">{currentUser.email}</div>
                                </div>
                                
                                <button onClick={() => { setIsSettingsOpen(true); setIsUserMenuOpen(false); }} className="w-full text-left px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-3 transition">
                                    <UserIcon size={16} className="text-blue-400" /> Profile & Settings
                                </button>
                                <button className="w-full text-left px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-3 transition opacity-50 cursor-not-allowed">
                                    <Shield size={16} className="text-orange-400" /> Privacy & Security
                                </button>
                                
                                <div className="h-px bg-white/5 my-2"></div>
                                
                                <button onClick={() => { onLogout(); setIsUserMenuOpen(false); }} className="w-full text-left px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-xl flex items-center gap-3 transition font-medium">
                                    <LogOut size={16} /> Sign Out
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
         </header>

         {/* Scrollable Content Area */}
         <div className="flex-1 overflow-auto p-4 md:p-8 md:pt-0 scroll-smooth">
            <div className="max-w-7xl mx-auto pb-24 animate-[fadeIn_0.5s_ease-out]">
                {children}
            </div>
         </div>
         
         {/* Agent Floating Button - Only for Staff */}
         {userRole === 'staff' && (
             <button 
                onClick={onToggleAssistant}
                className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-r from-[#de755d] to-[#ee3e23] text-white flex items-center justify-center shadow-[0_15px_50px_rgba(222,117,93,0.55)] hover:scale-110 hover:-translate-y-1 transition-all duration-300 z-30 group"
             >
                 <Sparkles size={20} className="md:w-6 md:h-6 group-hover:animate-pulse" />
             </button>
         )}
      </main>
    </div>
  );
};
