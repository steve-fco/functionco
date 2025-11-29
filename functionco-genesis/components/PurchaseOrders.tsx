
import React, { useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { PurchaseOrder, CompanyId } from '../types';
import { Plus, ShoppingCart, FileText, DollarSign, CheckCircle, Clock, Truck } from 'lucide-react';

export const PurchaseOrders: React.FC = () => {
  const { filterByCompany, selectedCompany, selectedProjectId } = useCompany();
  const { state, actions } = useData();
  
  let pos = filterByCompany(state.purchaseOrders);
  if (selectedProjectId !== 'all') {
      pos = pos.filter(p => p.projectId === selectedProjectId);
  }

  const projects = filterByCompany(state.projects);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPO, setNewPO] = useState({
      projectId: selectedProjectId !== 'all' ? selectedProjectId : '',
      supplier: '',
      description: '',
      totalAmount: 0,
      deliveryDate: ''
  });

  const handleCreate = () => {
      if (!newPO.projectId || !newPO.supplier) return;
      actions.purchaseOrders.create({ 
          ...newPO, 
          cmpny: selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany 
      });
      setIsModalOpen(false);
      setNewPO({ projectId: '', supplier: '', description: '', totalAmount: 0, deliveryDate: '' });
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'Draft': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
          case 'Sent': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
          case 'Fully Received': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
          default: return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
           <h1 className="text-3xl font-semibold tracking-tight text-white">Purchase Orders</h1>
           <p className="text-slate-400 mt-1">Manage material procurement and supplier invoices.</p>
        </div>
        <button 
            onClick={() => setIsModalOpen(true)}
            className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg text-sm hover:translate-y-[-1px] transition"
        >
            <Plus size={18} /> Create PO
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
              <thead className="bg-white/5 text-slate-400 uppercase text-xs font-semibold tracking-wider border-b border-white/5">
                  <tr>
                      <th className="px-6 py-4">PO Number</th>
                      <th className="px-6 py-4">Project</th>
                      <th className="px-6 py-4">Supplier</th>
                      <th className="px-6 py-4">Description</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Delivery</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                  {pos.map(po => (
                      <tr key={po.id} className="hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-4 font-mono text-accent text-xs">{po.poNumber}</td>
                          <td className="px-6 py-4 text-white font-medium">{po.projectId}</td>
                          <td className="px-6 py-4 text-slate-300">{po.supplier}</td>
                          <td className="px-6 py-4 text-slate-400">{po.description}</td>
                          <td className="px-6 py-4 text-right font-mono text-white">${po.totalAmount.toLocaleString()}</td>
                          <td className="px-6 py-4">
                              <select 
                                value={po.status}
                                onChange={(e) => actions.purchaseOrders.updateStatus(po.id, e.target.value as any)}
                                className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border bg-transparent cursor-pointer outline-none ${getStatusColor(po.status)}`}
                              >
                                  {['Draft', 'Sent', 'Partially Received', 'Fully Received', 'Invoiced'].map(s => (
                                      <option key={s} value={s} className="bg-slate-900">{s}</option>
                                  ))}
                              </select>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-400">{po.deliveryDate}</td>
                      </tr>
                  ))}
                  {pos.length === 0 && (
                      <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-slate-500 italic">No purchase orders found.</td>
                      </tr>
                  )}
              </tbody>
          </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-lg bg-[#0f121a] border border-white/10 rounded-2xl p-8 shadow-2xl">
                <h2 className="text-xl font-bold text-white mb-6">Create Purchase Order</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Project</label>
                        <select 
                            className="w-full glass-input rounded-xl px-4 py-2 text-sm bg-slate-900"
                            value={newPO.projectId}
                            onChange={e => setNewPO({...newPO, projectId: e.target.value})}
                        >
                            <option value="">Select Project...</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Supplier</label>
                        <input 
                            className="w-full glass-input rounded-xl px-4 py-2 text-sm" 
                            value={newPO.supplier}
                            onChange={e => setNewPO({...newPO, supplier: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Items Description</label>
                        <input 
                            className="w-full glass-input rounded-xl px-4 py-2 text-sm" 
                            value={newPO.description}
                            onChange={e => setNewPO({...newPO, description: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Total Amount</label>
                            <input 
                                type="number"
                                className="w-full glass-input rounded-xl px-4 py-2 text-sm" 
                                value={newPO.totalAmount}
                                onChange={e => setNewPO({...newPO, totalAmount: Number(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Est. Delivery</label>
                            <input 
                                type="date"
                                className="w-full glass-input rounded-xl px-4 py-2 text-sm [color-scheme:dark]" 
                                value={newPO.deliveryDate}
                                onChange={e => setNewPO({...newPO, deliveryDate: e.target.value})}
                            />
                        </div>
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-8">
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-sm px-4">Cancel</button>
                    <button onClick={handleCreate} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-500">Issue PO</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
