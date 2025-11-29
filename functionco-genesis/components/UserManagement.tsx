
import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useCompany } from '../contexts/CompanyContext';
import { User, Project } from '../types';
import { Check, X, Search, UserPlus, Mail, Phone, Building, AlertCircle, ChevronRight, Shield, DollarSign } from 'lucide-react';

export const UserManagement: React.FC = () => {
    const { state, actions } = useData();
    const { filterByCompany } = useCompany();
    const [activeTab, setActiveTab] = useState<'Active' | 'Pending'>('Active');
    const [searchTerm, setSearchTerm] = useState('');
    const [editingUser, setEditingUser] = useState<User | null>(null);

    // Filter users
    const allUsers = filterByCompany(state.users);
    const activeUsers = allUsers.filter(u => u.status === 'Active' || !u.status); // Default to active if no status
    const pendingUsers = allUsers.filter(u => u.status === 'Pending');

    const displayedUsers = activeTab === 'Active' ? activeUsers : pendingUsers;
    const filteredUsers = displayedUsers.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.company?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleApprove = (user: User) => {
        if (confirm(`Approve ${user.name}?`)) {
            actions.users.update(user.id, { status: 'Active' });
        }
    };

    const handleReject = (user: User) => {
        if (confirm(`Reject and delete registration for ${user.name}?`)) {
            actions.users.delete(user.id);
        }
    };

    const handleAssignProject = (projectId: string) => {
        if (!editingUser) return;
        const currentIds = editingUser.assignedProjectIds || [];
        let newIds;
        if (currentIds.includes(projectId)) {
            newIds = currentIds.filter(id => id !== projectId);
        } else {
            newIds = [...currentIds, projectId];
        }
        const updatedUser = { ...editingUser, assignedProjectIds: newIds };
        setEditingUser(updatedUser);
        actions.users.update(editingUser.id, { assignedProjectIds: newIds });
    };

    const handleUpdateRate = (rate: number) => {
        if (editingUser) {
            setEditingUser({ ...editingUser, hourlyRate: rate });
            actions.users.update(editingUser.id, { hourlyRate: rate });
        }
    };

    return (
        <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-white">User Management</h1>
                    <p className="text-slate-400 mt-1">Manage staff and subcontractor access permissions.</p>
                </div>
                
                <div className="flex items-center gap-3 bg-white/5 p-1 rounded-xl border border-white/10">
                    <button 
                        onClick={() => setActiveTab('Active')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'Active' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        Active Users ({activeUsers.length})
                    </button>
                    <button 
                        onClick={() => setActiveTab('Pending')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'Pending' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        Pending ({pendingUsers.length})
                        {pendingUsers.length > 0 && <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>}
                    </button>
                </div>
            </div>

            <div className="relative flex-shrink-0">
                <Search className="absolute left-3 top-3 text-slate-500" size={18} />
                <input 
                    type="text" 
                    placeholder="Search users by name, email or company..." 
                    className="w-full glass-input rounded-xl pl-10 pr-4 py-3 text-sm"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                {filteredUsers.map(user => (
                    <div key={user.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-white/20 transition group relative">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white border border-white/10 shadow-inner ${user.status === 'Pending' ? 'bg-orange-500/20 text-orange-400' : 'bg-gradient-to-br from-slate-700 to-slate-600'}`}>
                                    {user.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">{user.name}</h3>
                                    <p className="text-xs text-slate-400">{user.role} • {user.discipline}</p>
                                </div>
                            </div>
                            {user.status === 'Pending' ? (
                                <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-400 text-[10px] font-bold uppercase tracking-wider border border-orange-500/20">Pending Review</span>
                            ) : (
                                <button onClick={() => setEditingUser(user)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition">
                                    <Shield size={16} />
                                </button>
                            )}
                        </div>

                        <div className="space-y-2 text-xs text-slate-300 mb-4">
                            {user.company && <div className="flex items-center gap-2"><Building size={12} className="text-slate-500"/> {user.company} {user.abn && <span className="text-slate-500">({user.abn})</span>}</div>}
                            {user.email && <div className="flex items-center gap-2"><Mail size={12} className="text-slate-500"/> {user.email}</div>}
                            {user.phone && <div className="flex items-center gap-2"><Phone size={12} className="text-slate-500"/> {user.phone}</div>}
                        </div>

                        {activeTab === 'Pending' ? (
                            <div className="flex gap-2 pt-4 border-t border-white/5">
                                <button onClick={() => handleReject(user)} className="flex-1 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-bold transition flex items-center justify-center gap-1">
                                    <X size={14} /> Reject
                                </button>
                                <button onClick={() => handleApprove(user)} className="flex-1 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 text-xs font-bold transition shadow-lg flex items-center justify-center gap-1">
                                    <Check size={14} /> Approve
                                </button>
                            </div>
                        ) : (
                            <div className="pt-4 border-t border-white/5">
                                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                                    <span>Project Access</span>
                                    <span className="text-white font-mono">{user.assignedProjectIds?.length || 0}</span>
                                </div>
                                <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-1/3"></div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                {filteredUsers.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 italic">
                        No {activeTab.toLowerCase()} users found matching your search.
                    </div>
                )}
            </div>

            {/* Assignment & Edit Modal */}
            {editingUser && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-[fadeIn_0.2s_ease-out]">
                    <div className="w-full max-w-2xl bg-[#0f121a] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white font-bold text-lg">
                                    {editingUser.name.charAt(0)}
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-white">Manage Access & Details</h2>
                                    <p className="text-sm text-slate-400">{editingUser.name} • {editingUser.role}</p>
                                </div>
                            </div>
                            <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-white"><X size={24}/></button>
                        </div>

                        {/* Rate Setting - Staff Only */}
                        <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
                            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-bold flex items-center gap-2">
                                <DollarSign size={14} /> Contractor Hourly Rate
                            </label>
                            <div className="flex gap-4 items-center">
                                <div className="relative w-full max-w-[200px]">
                                    <span className="absolute left-3 top-2.5 text-slate-500">$</span>
                                    <input 
                                        type="number"
                                        className="w-full glass-input rounded-lg pl-8 pr-4 py-2 text-sm"
                                        value={editingUser.hourlyRate || ''}
                                        onChange={(e) => handleUpdateRate(parseFloat(e.target.value))}
                                        placeholder="0.00"
                                    />
                                </div>
                                <p className="text-xs text-slate-500">
                                    Used to calculate daily report costs. Visible only to Admins.
                                </p>
                            </div>
                        </div>

                        <div className="bg-blue-900/20 border border-blue-500/10 rounded-xl p-4 mb-6 flex items-start gap-3">
                            <AlertCircle size={18} className="text-blue-400 mt-0.5 flex-shrink-0" />
                            <div className="text-xs text-blue-200/80">
                                <p className="mb-1 font-bold text-blue-100">Access Control</p>
                                Subcontractors can only view Reports, Tasks, and Schedule information for projects they are explicitly assigned to below.
                            </div>
                        </div>

                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Assign Projects</h3>
                        <div className="flex-1 overflow-y-auto custom-scrollbar border border-white/10 rounded-xl bg-white/5">
                            {filterByCompany(state.projects).map(project => {
                                const isAssigned = editingUser.assignedProjectIds?.includes(project.id);
                                return (
                                    <div 
                                        key={project.id} 
                                        onClick={() => handleAssignProject(project.id)}
                                        className={`p-4 border-b border-white/5 last:border-0 flex items-center justify-between cursor-pointer transition hover:bg-white/5 ${isAssigned ? 'bg-blue-500/10' : ''}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition ${isAssigned ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-600 bg-transparent'}`}>
                                                {isAssigned && <Check size={12} />}
                                            </div>
                                            <div>
                                                <div className={`text-sm font-medium ${isAssigned ? 'text-white' : 'text-slate-300'}`}>{project.name}</div>
                                                <div className="text-xs text-slate-500 font-mono">{project.projectCode}</div>
                                            </div>
                                        </div>
                                        {isAssigned && <span className="text-xs text-blue-400 font-bold">Access Granted</span>}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button onClick={() => setEditingUser(null)} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition shadow-lg">Done</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
