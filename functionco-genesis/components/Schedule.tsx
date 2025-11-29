
import React, { useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { Calendar, ChevronLeft, ChevronRight, User, Mail, Phone, X, Plus, Settings, Bell } from 'lucide-react';
import { User as UserType, Allocation } from '../types';

export const Schedule: React.FC = () => {
  const { filterByCompany, selectedProjectId } = useCompany();
  const { state, actions } = useData();
  const users = filterByCompany(state.users);
  const projects = filterByCompany(state.projects);
  const allocations = state.allocations; // Allocations are cross-company or filtered? Let's keep them global for now for resource view

  const [weekStart, setWeekStart] = useState(new Date());
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isAllocModalOpen, setIsAllocModalOpen] = useState(false);
  const [newAlloc, setNewAlloc] = useState<{ userId: string, date: string, projectId: string, taskName: string }>({
      userId: '', date: '', projectId: '', taskName: ''
  });

  // Mock Date Range (Next 7 Days)
  const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return {
          day: d.toLocaleDateString('en-US', { weekday: 'short' }),
          date: d.getDate(),
          full: d.toISOString().split('T')[0],
          isToday: new Date().toISOString().split('T')[0] === d.toISOString().split('T')[0]
      };
  });

  const moveWeek = (days: number) => {
      const newDate = new Date(weekStart);
      newDate.setDate(newDate.getDate() + days);
      setWeekStart(newDate);
  };

  const handleUserClick = (user: UserType) => {
      setSelectedUser(user);
      setIsUserModalOpen(true);
  };

  const handleGridClick = (userId: string, date: string) => {
      setNewAlloc({ userId, date, projectId: selectedProjectId !== 'all' ? selectedProjectId : '', taskName: '' });
      setIsAllocModalOpen(true);
  };

  const handleSaveAllocation = () => {
      if (!newAlloc.projectId || !newAlloc.taskName) return;
      
      actions.allocations.create({
          userId: newAlloc.userId,
          projectId: newAlloc.projectId,
          taskName: newAlloc.taskName,
          startDate: newAlloc.date,
          endDate: newAlloc.date, // Single day alloc for simplicity in this view
      });
      setIsAllocModalOpen(false);
  };

  const handleUpdateUser = (data: Partial<UserType>) => {
      if (selectedUser) {
          actions.users.update(selectedUser.id, data);
          setSelectedUser({ ...selectedUser, ...data });
      }
  };

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      <div className="flex justify-between items-center flex-shrink-0">
        <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Resource Schedule</h1>
            <p className="text-slate-400 text-sm">Assign staff and contractors to sites.</p>
        </div>
        <div className="flex items-center bg-white/5 rounded-xl p-1 border border-white/10">
            <button onClick={() => moveWeek(-7)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white"><ChevronLeft size={16}/></button>
            <span className="px-4 text-sm font-medium text-slate-200 w-32 text-center">
                {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
            <button onClick={() => moveWeek(7)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white"><ChevronRight size={16}/></button>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col">
          {/* Header Row */}
          <div className="flex border-b border-white/5 bg-white/[0.02]">
              <div className="w-64 p-4 border-r border-white/5 text-xs font-bold text-slate-500 uppercase tracking-wider flex-shrink-0">Resource</div>
              {dates.map((d, i) => (
                  <div key={i} className={`flex-1 p-2 text-center border-r border-white/5 last:border-0 ${d.isToday ? 'bg-blue-500/10' : ''}`}>
                      <div className={`text-[10px] uppercase ${d.isToday ? 'text-blue-400 font-bold' : 'text-slate-500'}`}>{d.day}</div>
                      <div className={`text-sm font-bold ${d.isToday ? 'text-white' : 'text-slate-300'}`}>{d.date}</div>
                  </div>
              ))}
          </div>

          {/* Resources Rows */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
              {users.map(user => (
                  <div key={user.id} className="flex border-b border-white/5 hover:bg-white/[0.02] transition-colors min-h-[80px]">
                      <div 
                        className="w-64 p-4 border-r border-white/5 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors flex-shrink-0"
                        onClick={() => handleUserClick(user)}
                      >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-sm font-bold text-white border border-white/10 shadow-sm">
                              {user.name.charAt(0)}
                          </div>
                          <div className="overflow-hidden">
                              <div className="text-sm font-bold text-white truncate">{user.name}</div>
                              <div className="text-[10px] text-slate-500 truncate">{user.role}</div>
                              <div className="flex gap-2 mt-1">
                                  {user.email && <Mail size={10} className="text-slate-500" />}
                                  {user.phone && <Phone size={10} className="text-slate-500" />}
                              </div>
                          </div>
                      </div>
                      
                      {/* Timeline Cells */}
                      {dates.map((d, i) => {
                          // Find allocation for this user on this day
                          const userAllocations = allocations.filter(a => 
                              a.userId === user.id && 
                              a.startDate <= d.full && 
                              a.endDate >= d.full
                          );
                          
                          return (
                            <div 
                                key={i} 
                                className={`flex-1 border-r border-white/5 p-1 relative group cursor-pointer hover:bg-white/5 transition-colors ${d.isToday ? 'bg-blue-500/5' : ''}`}
                                onClick={() => handleGridClick(user.id, d.full)}
                            >
                                {userAllocations.length > 0 ? (
                                    userAllocations.map((alloc, idx) => (
                                        <div 
                                            key={alloc.id} 
                                            onClick={(e) => { e.stopPropagation(); /* Handle edit alloc */ }}
                                            className="mb-1 bg-blue-600/20 border border-blue-500/30 rounded px-2 py-1.5 hover:bg-blue-600/30 transition"
                                        >
                                            <div className="text-[10px] font-bold text-blue-100 truncate">{alloc.taskName}</div>
                                            <div className="text-[9px] text-blue-300 truncate">
                                                {projects.find(p => p.id === alloc.projectId)?.name || alloc.projectId}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="opacity-0 group-hover:opacity-100 absolute inset-0 flex items-center justify-center">
                                        <Plus size={16} className="text-slate-600" />
                                    </div>
                                )}
                            </div>
                          );
                      })}
                  </div>
              ))}
          </div>
      </div>

      {/* User Details Modal */}
      {isUserModalOpen && selectedUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="w-full max-w-lg bg-[#0f121a] border border-white/10 rounded-2xl shadow-2xl p-6">
                  <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-white border-2 border-white/10">
                              {selectedUser.name.charAt(0)}
                          </div>
                          <div>
                              <h2 className="text-xl font-bold text-white">{selectedUser.name}</h2>
                              <p className="text-sm text-slate-400">{selectedUser.role} • {selectedUser.discipline}</p>
                          </div>
                      </div>
                      <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-white"><X size={24}/></button>
                  </div>

                  <div className="space-y-6">
                      {/* Contact Info */}
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Email</label>
                              <div className="relative">
                                  <Mail size={14} className="absolute left-3 top-3 text-slate-500" />
                                  <input 
                                      className="w-full glass-input rounded-xl pl-9 pr-3 py-2.5 text-sm"
                                      value={selectedUser.email || ''}
                                      onChange={e => handleUpdateUser({ email: e.target.value })}
                                      placeholder="email@example.com"
                                  />
                              </div>
                          </div>
                          <div>
                              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Phone</label>
                              <div className="relative">
                                  <Phone size={14} className="absolute left-3 top-3 text-slate-500" />
                                  <input 
                                      className="w-full glass-input rounded-xl pl-9 pr-3 py-2.5 text-sm"
                                      value={selectedUser.phone || ''}
                                      onChange={e => handleUpdateUser({ phone: e.target.value })}
                                      placeholder="0400 000 000"
                                  />
                              </div>
                          </div>
                      </div>

                      {/* Notifications */}
                      <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2"><Bell size={14} className="text-accent"/> Automated Notifications</h3>
                          <div className="space-y-3">
                              <label className="flex items-center justify-between cursor-pointer">
                                  <span className="text-sm text-slate-300">SMS Reminder (1 Week Prior)</span>
                                  <input 
                                    type="checkbox" 
                                    checked={selectedUser.notifications?.sms1Week || false}
                                    onChange={e => handleUpdateUser({ notifications: { ...selectedUser.notifications!, sms1Week: e.target.checked } })}
                                    className="accent-emerald-500 w-4 h-4"
                                  />
                              </label>
                              <label className="flex items-center justify-between cursor-pointer">
                                  <span className="text-sm text-slate-300">SMS Reminder (1 Day Prior)</span>
                                  <input 
                                    type="checkbox" 
                                    checked={selectedUser.notifications?.sms1Day || false}
                                    onChange={e => handleUpdateUser({ notifications: { ...selectedUser.notifications!, sms1Day: e.target.checked } })}
                                    className="accent-emerald-500 w-4 h-4"
                                  />
                              </label>
                              <div className="h-px bg-white/10 my-2"></div>
                              <label className="flex items-center justify-between cursor-pointer">
                                  <span className="text-sm text-slate-300">Email Schedule (1 Week Prior)</span>
                                  <input 
                                    type="checkbox" 
                                    checked={selectedUser.notifications?.email1Week || false}
                                    onChange={e => handleUpdateUser({ notifications: { ...selectedUser.notifications!, email1Week: e.target.checked } })}
                                    className="accent-emerald-500 w-4 h-4"
                                  />
                              </label>
                          </div>
                      </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                      <button onClick={() => setIsUserModalOpen(false)} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition">Save & Close</button>
                  </div>
              </div>
          </div>
      )}

      {/* Alloc Modal */}
      {isAllocModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="w-full max-w-md bg-[#0f121a] border border-white/10 rounded-2xl shadow-2xl p-6">
                  <h2 className="text-lg font-bold text-white mb-4">Assign Resource</h2>
                  <div className="space-y-4">
                      <div className="text-sm text-slate-400 bg-white/5 p-3 rounded-lg">
                          Date: <span className="text-white font-bold">{newAlloc.date}</span><br/>
                          Resource: <span className="text-white font-bold">{users.find(u => u.id === newAlloc.userId)?.name}</span>
                      </div>
                      <div>
                          <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Project</label>
                          <select 
                              className="w-full glass-input rounded-xl px-3 py-2 text-sm"
                              value={newAlloc.projectId}
                              onChange={e => setNewAlloc({...newAlloc, projectId: e.target.value})}
                          >
                              <option value="">Select Project...</option>
                              {projects.map(p => <option key={p.id} value={p.id} className="bg-slate-900">{p.name}</option>)}
                          </select>
                      </div>
                      <div>
                          <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Task Name</label>
                          <input 
                              className="w-full glass-input rounded-xl px-3 py-2 text-sm"
                              placeholder="e.g. Rough In"
                              value={newAlloc.taskName}
                              onChange={e => setNewAlloc({...newAlloc, taskName: e.target.value})}
                          />
                      </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-6">
                      <button onClick={() => setIsAllocModalOpen(false)} className="text-slate-400 hover:text-white text-sm px-4">Cancel</button>
                      <button onClick={handleSaveAllocation} className="bg-emerald-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-emerald-500">Assign</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
