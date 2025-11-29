import React, { useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { ChangeOrder, CompanyId } from '../types';
import { Plus, AlertCircle, Clock } from 'lucide-react';

export const ChangeDesk: React.FC = () => {
  const { filterByCompany, getConfig, selectedCompany } = useCompany();
  const { state, actions } = useData();
  const config = getConfig();
  
  const changes = filterByCompany(state.changeOrders);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCost, setNewCost] = useState(0);

  const handleCreate = () => {
    if (!newTitle) return;
    actions.changeOrders.create({
        title: newTitle,
        prior: 'Medium',
        cstIm: newCost,
        tmImp: 0,
        description: 'New change request.',
        submittedBy: 'Current User',
        cmpny: selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany,
    });
    setIsModalOpen(false);
    setNewTitle('');
    setNewCost(0);
  };

  const handleStatusChange = (id: string, newStatus: ChangeOrder['stats']) => {
      actions.changeOrders.updateStatus(id, newStatus);
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <div>
           <h1 className="text-3xl font-semibold tracking-tight text-white flex items-center gap-2">
            ChangeDesk <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-${config.color}-500/20 text-${config.color}-400 border border-${config.color}-500/20 uppercase`}>Workflow</span>
           </h1>
           <p className="text-slate-400 mt-1">Manage scope, cost, and time impacts.</p>
        </div>
        <button 
            onClick={() => setIsModalOpen(true)}
            className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg text-sm hover:translate-y-[-1px] transition"
        >
            <Plus size={18} /> New Request
        </button>
      </div>

      {/* Kanban-lite Board */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {['Draft', 'Pending', 'Approved', 'Rejected'].map((status) => (
              <div key={status} className="glass-card rounded-2xl p-4 flex flex-col h-full bg-white/5 border border-white/5">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="font-semibold text-slate-300 text-sm uppercase tracking-wide">{status}</h3>
                      <span className="bg-white/10 px-2 py-0.5 rounded text-xs text-slate-400">
                          {changes.filter(c => c.stats === status).length}
                      </span>
                  </div>
                  <div className="space-y-3 flex-1">
                      {changes.filter(c => c.stats === status).map(co => (
                          <div key={co.chgId} className="bg-white/5 p-3 rounded-xl border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                              <div className="flex justify-between items-start mb-2">
                                  <span className="text-[10px] font-mono text-accent">{co.chgId}</span>
                                  {co.prior === 'Critical' && <AlertCircle size={14} className="text-red-500 animate-pulse" />}
                              </div>
                              <h4 className="font-medium text-slate-200 text-sm mb-2 leading-tight">{co.title}</h4>
                              <div className="flex gap-2 text-xs text-slate-500 mb-2">
                                  <span className="flex items-center gap-1"><DollarSignIcon /> {co.cstIm}</span>
                                  <span className="flex items-center gap-1"><ClockIcon /> {co.tmImp}d</span>
                              </div>
                              <div className="pt-2 border-t border-white/5 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                  {status === 'Draft' && (
                                      <button onClick={() => handleStatusChange(co.chgId, 'Pending')} className="text-[10px] text-blue-400 hover:text-blue-300">Submit</button>
                                  )}
                              </div>
                          </div>
                      ))}
                      {changes.filter(c => c.stats === status).length === 0 && (
                          <div className="text-center py-8 text-slate-600 text-xs border-2 border-dashed border-white/5 rounded-lg">
                              No items
                          </div>
                      )}
                  </div>
              </div>
          ))}
      </div>

      {/* Glass Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="w-full max-w-md rounded-3xl bg-[#0f121a] border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.7)] p-8 relative">
                <h2 className="text-xl font-bold text-white mb-6">Create Change Order</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Title</label>
                        <input 
                            autoFocus
                            type="text" 
                            className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-accent"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="e.g., Upgrade Kitchen Fixtures"
                        />
                    </div>
                    <div>
                        <label className="block text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Est. Cost Impact</label>
                        <input 
                            type="number" 
                            className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-accent"
                            value={newCost}
                            onChange={(e) => setNewCost(Number(e.target.value))}
                        />
                    </div>
                     <div className="p-3 bg-white/5 rounded-xl text-xs text-slate-400 border border-white/5">
                        <p>Auto-Generated ID: <span className="font-mono text-accent">CO-{Date.now().toString().slice(-6)}</span></p>
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-8">
                    <button onClick={() => setIsModalOpen(false)} className="px-5 py-2 text-slate-400 hover:text-white transition text-sm">Cancel</button>
                    <button onClick={handleCreate} className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#de755d] to-[#ee3e23] text-white font-semibold text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all">Create Draft</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const DollarSignIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;