
import React, { useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { Lead, CompanyId } from '../types';
import { Plus, MoreHorizontal, DollarSign, TrendingUp, User, Calendar } from 'lucide-react';

const STAGES = ['New', 'Contacted', 'Scoping', 'Proposal', 'Negotiation', 'Won', 'Lost'];

export const SalesCRM: React.FC = () => {
  const { filterByCompany, selectedCompany, getConfig } = useCompany();
  const { state, actions } = useData();
  const leads = filterByCompany(state.leads);
  const config = getConfig();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLead, setNewLead] = useState({
      clientName: '',
      projectName: '',
      value: 0,
      owner: 'Sarah Jenkins'
  });

  const handleCreate = () => {
      if (!newLead.clientName) return;
      actions.leads.create({ ...newLead, cmpny: selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany });
      setIsModalOpen(false);
      setNewLead({ clientName: '', projectName: '', value: 0, owner: 'Sarah Jenkins' });
  };

  // Pipeline Calculations
  const totalPipeline = leads.reduce((acc, l) => acc + (l.stage !== 'Lost' ? l.value : 0), 0);
  const weightedPipeline = leads.reduce((acc, l) => acc + (l.stage !== 'Lost' ? (l.value * l.probability / 100) : 0), 0);

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-end flex-shrink-0">
        <div>
           <h1 className="text-3xl font-semibold tracking-tight text-white">Sales Pipeline</h1>
           <p className="text-slate-400 mt-1 flex gap-4">
                <span className="flex items-center gap-1"><DollarSign size={14}/> Pipeline: ${totalPipeline.toLocaleString()}</span>
                <span className="flex items-center gap-1 text-emerald-400"><TrendingUp size={14}/> Weighted: ${weightedPipeline.toLocaleString()}</span>
           </p>
        </div>
        <button 
            onClick={() => setIsModalOpen(true)}
            className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg text-sm hover:translate-y-[-1px] transition"
        >
            <Plus size={18} /> New Lead
        </button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
          <div className="flex gap-4 h-full min-w-max">
              {STAGES.map(stage => (
                  <div key={stage} className="w-72 flex flex-col h-full rounded-2xl bg-white/5 border border-white/5">
                      {/* Column Header */}
                      <div className="p-4 border-b border-white/5 flex justify-between items-center">
                          <h3 className="font-bold text-sm text-slate-200">{stage}</h3>
                          <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-slate-400">
                              {leads.filter(l => l.stage === stage).length}
                          </span>
                      </div>
                      
                      {/* Cards */}
                      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                          {leads.filter(l => l.stage === stage).map(lead => (
                              <div key={lead.id} className="bg-[#1e293b] p-4 rounded-xl border border-white/5 hover:border-white/20 hover:shadow-lg transition-all group cursor-grab active:cursor-grabbing relative">
                                  <div className="flex justify-between items-start mb-2">
                                      <div className={`text-[10px] font-bold px-2 py-0.5 rounded bg-${config.color}-500/10 text-${config.color}-400`}>
                                          {lead.probability}% Prob
                                      </div>
                                      <button className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition">
                                          <MoreHorizontal size={16} />
                                      </button>
                                  </div>
                                  <h4 className="font-bold text-white text-sm mb-1">{lead.projectName}</h4>
                                  <div className="text-xs text-slate-400 mb-3">{lead.clientName}</div>
                                  
                                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                                      <div className="font-mono text-emerald-400 text-xs font-medium">${(lead.value/1000).toFixed(0)}k</div>
                                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                                          <User size={10} /> {lead.owner.split(' ')[0]}
                                      </div>
                                  </div>

                                  {/* Mock Drag Actions (In a real app, use dnd-kit) */}
                                  <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100"></div>
                              </div>
                          ))}
                      </div>
                  </div>
              ))}
          </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-[#0f121a] border border-white/10 rounded-2xl p-6 shadow-2xl">
                <h2 className="text-xl font-bold text-white mb-4">Add New Lead</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Client Name</label>
                        <input 
                            className="w-full glass-input rounded-xl px-4 py-2 text-sm" 
                            value={newLead.clientName}
                            onChange={e => setNewLead({...newLead, clientName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Project Name</label>
                        <input 
                            className="w-full glass-input rounded-xl px-4 py-2 text-sm" 
                            value={newLead.projectName}
                            onChange={e => setNewLead({...newLead, projectName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Est. Value ($)</label>
                        <input 
                            type="number"
                            className="w-full glass-input rounded-xl px-4 py-2 text-sm" 
                            value={newLead.value}
                            onChange={e => setNewLead({...newLead, value: Number(e.target.value)})}
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-sm px-4">Cancel</button>
                    <button onClick={handleCreate} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-500">Create Lead</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
