

import React, { useState, useEffect, useMemo } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { CompanyId, UserProfile, DailyReport, Project } from '../types';
import { Camera, Upload, Clock, Calendar, Building, X, FileText, Image as ImageIcon, LayoutGrid, List, Download, Printer, FileSpreadsheet, DollarSign, CheckCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface DailyReportsProps {
    currentUser?: UserProfile;
}

export const DailyReports: React.FC<DailyReportsProps> = ({ currentUser }) => {
  const { filterByCompany, selectedCompany, selectedProjectId } = useCompany();
  const { state, actions } = useData();
  const reports = filterByCompany(state.dailyReports);
  const projects = filterByCompany(state.projects);
  const users = filterByCompany(state.users);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [timeFilter, setTimeFilter] = useState<'Week' | 'Month' | 'Quarter' | 'Year' | 'All'>('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
      workerCompany: 'Functionco',
      reportDate: new Date().toISOString().split('T')[0],
      projectId: '',
      startTime: '07:00',
      lunchStart: '12:00',
      lunchEnd: '12:30',
      finishTime: '15:30',
      billableHours: 8,
      weather: 'Sunny' as any,
      notes: '',
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Determine if User is Staff (can see costs)
  const isStaff = currentUser?.role === 'staff';

  // Apply filters
  const filteredReports = useMemo(() => {
      let filtered = selectedProjectId !== 'all' 
        ? reports.filter(r => r.projectId === selectedProjectId)
        : reports;

      if (timeFilter !== 'All') {
          const now = new Date();
          const pastDate = new Date();
          if (timeFilter === 'Week') pastDate.setDate(now.getDate() - 7);
          if (timeFilter === 'Month') pastDate.setMonth(now.getMonth() - 1);
          if (timeFilter === 'Quarter') pastDate.setMonth(now.getMonth() - 3);
          if (timeFilter === 'Year') pastDate.setFullYear(now.getFullYear() - 1);
          
          filtered = filtered.filter(r => new Date(r.reportDate) >= pastDate);
      }
      return filtered;
  }, [reports, selectedProjectId, timeFilter]);

  // Calculate KPIs
  const stats = useMemo(() => {
      let totalHours = 0;
      let totalCost = 0;
      let approvedCount = 0;

      filteredReports.forEach(r => {
          totalHours += r.billableHours;
          if (r.status === 'Approved') approvedCount++;
          
          // Cost Calc: Try to find user rate by foreman name or fallback (ideally use ID)
          if (isStaff) {
              const worker = users.find(u => u.name === r.foreman);
              const rate = worker?.hourlyRate || 0;
              totalCost += (r.billableHours * rate);
          }
      });

      return { totalReports: filteredReports.length, totalHours, totalCost, approvedCount };
  }, [filteredReports, isStaff, users]);


  // Apply project filter to form if active
  useEffect(() => {
      if (isModalOpen && !editingReportId && selectedProjectId !== 'all') {
          setFormData(prev => ({ ...prev, projectId: selectedProjectId }));
      }
  }, [isModalOpen, editingReportId, selectedProjectId]);

  // Calculate Billable Hours form logic
  useEffect(() => {
      const getMinutes = (time: string) => {
          const [h, m] = time.split(':').map(Number);
          return h * 60 + m;
      };

      const start = getMinutes(formData.startTime);
      const finish = getMinutes(formData.finishTime);
      const lunchStart = getMinutes(formData.lunchStart);
      const lunchEnd = getMinutes(formData.lunchEnd);

      if (finish > start && lunchEnd > lunchStart) {
          const totalMinutes = (finish - start) - (lunchEnd - lunchStart);
          const hours = parseFloat((totalMinutes / 60).toFixed(2));
          setFormData(prev => ({ ...prev, billableHours: hours > 0 ? hours : 0 }));
      }
  }, [formData.startTime, formData.finishTime, formData.lunchStart, formData.lunchEnd]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
          setUploadedFiles(prev => [...prev, ...Array.from(e.target.files!)]);
      }
  };

  const removeFile = (index: number) => {
      setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
      if (!formData.projectId || !formData.notes || (uploadedFiles.length === 0 && !editingReportId)) {
          alert("Please fill in required fields and upload at least 1 photo.");
          return;
      }

      if (editingReportId) {
          actions.reports.update(editingReportId, formData);
      } else {
          actions.reports.submit({
              ...formData,
              // Ideally map current user name to foreman if auto-generated
              foreman: currentUser?.name || 'Unknown', 
              cmpny: selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany,
              uploadedFiles
          });
      }

      closeModal();
  };

  const handleEdit = (report: DailyReport) => {
      setEditingReportId(report.id);
      setFormData({
          workerCompany: report.workerCompany,
          reportDate: report.reportDate,
          projectId: report.projectId,
          startTime: report.startTime,
          lunchStart: report.lunchStart,
          lunchEnd: report.lunchEnd,
          finishTime: report.finishTime,
          billableHours: report.billableHours,
          weather: report.weather,
          notes: report.notes,
      });
      setIsModalOpen(true);
  };

  const handleApprove = (id: string) => {
      if (confirm("Approve this daily report?")) {
          actions.reports.updateStatus(id, 'Approved');
          closeModal();
      }
  };

  const handleReject = (id: string) => {
      if (confirm("Reject this daily report?")) {
          actions.reports.updateStatus(id, 'Rejected');
          closeModal();
      }
  };

  const closeModal = () => {
      setIsModalOpen(false);
      setEditingReportId(null);
      setFormData({
        workerCompany: 'Functionco',
        reportDate: new Date().toISOString().split('T')[0],
        projectId: '',
        startTime: '07:00',
        lunchStart: '12:00',
        lunchEnd: '12:30',
        finishTime: '15:30',
        billableHours: 8,
        weather: 'Sunny',
        notes: '',
      });
      setUploadedFiles([]);
  };

  const getStatusColor = (status: string | undefined) => {
      switch(status) {
          case 'Approved': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20';
          case 'Rejected': return 'bg-red-500/20 text-red-400 border-red-500/20';
          case 'Submitted': return 'bg-blue-500/20 text-blue-400 border-blue-500/20';
          default: return 'bg-slate-500/20 text-slate-400 border-slate-500/20';
      }
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-1 md:mb-2">Daily Reports</h1>
                <p className="text-slate-400 text-sm">Site updates, timesheets, and progress photos.</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                 <button 
                    onClick={() => setIsModalOpen(true)}
                    className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg transition hover:translate-y-[-1px]"
                >
                    <FileText size={18} /> <span className="hidden md:inline">New Activity Report</span>
                </button>
                <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                    <button 
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <LayoutGrid size={18} />
                    </button>
                    <button 
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <List size={18} />
                    </button>
                </div>
            </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-xl border border-white/5 bg-[#1e1c1f]">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2"><FileText size={14}/> Reports</div>
                <div className="text-3xl font-bold text-white">{stats.totalReports}</div>
                <div className="text-[10px] text-slate-500 mt-1">Filtered Total</div>
            </div>
            <div className="glass-card p-4 rounded-xl border border-white/5 bg-[#112336]">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2"><Clock size={14}/> Hours</div>
                <div className="text-3xl font-bold text-white">{stats.totalHours}</div>
                <div className="text-[10px] text-slate-500 mt-1">Total Billable</div>
            </div>
            {isStaff && (
                <div className="glass-card p-4 rounded-xl border border-white/5 bg-[#0f2e26]">
                    <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2"><DollarSign size={14}/> Cost</div>
                    <div className="text-3xl font-bold text-white">${stats.totalCost.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-500 mt-1">Calculated Expense</div>
                </div>
            )}
            <div className="glass-card p-4 rounded-xl border border-white/5 bg-[#122b2b]">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2"><CheckCircle size={14}/> Approved</div>
                <div className="text-3xl font-bold text-white">{stats.approvedCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">Reports Verified</div>
            </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="glass-card p-2 rounded-xl border border-white/5 flex flex-col md:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
                <input type="text" placeholder="Search reports..." className="w-full bg-white/5 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none" />
                <div className="absolute left-3 top-2.5 text-slate-500"><List size={14}/></div>
            </div>
            <div className="flex bg-white/5 rounded-lg p-1 w-full md:w-auto overflow-x-auto">
                {['Week', 'Month', 'Quarter', 'Year', 'All'].map(tf => (
                    <button
                        key={tf}
                        onClick={() => setTimeFilter(tf as any)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap ${timeFilter === tf ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        {tf}
                    </button>
                ))}
            </div>
            <button 
                onClick={() => setIsExportModalOpen(true)}
                className="px-4 py-2 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20 hover:bg-blue-600/20 text-xs font-bold flex items-center gap-2"
            >
                <Download size={14} /> Export
            </button>
        </div>

        {/* List View */}
        {viewMode === 'list' && (
            <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
                <table className="w-full text-sm text-left">
                    <thead className="bg-white/5 text-slate-400 uppercase text-xs font-semibold tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Project</th>
                            <th className="px-6 py-4">Site / Foreman</th>
                            <th className="px-6 py-4">Company</th>
                            <th className="px-6 py-4">Hours</th>
                            {isStaff && <th className="px-6 py-4">Est. Cost</th>}
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredReports.map(report => {
                            const worker = users.find(u => u.name === report.foreman);
                            const rate = worker?.hourlyRate || 0;
                            const cost = report.billableHours * rate;

                            return (
                                <tr key={report.id} className="hover:bg-white/5 transition-colors group cursor-pointer" onClick={() => handleEdit(report)}>
                                    <td className="px-6 py-4 text-white font-medium">{report.reportDate}</td>
                                    <td className="px-6 py-4 text-slate-300">
                                        {projects.find(p => p.id === report.projectId)?.name || report.projectId}
                                    </td>
                                    <td className="px-6 py-4 text-slate-400">{report.site} <span className="text-slate-500 text-xs">({report.foreman})</span></td>
                                    <td className="px-6 py-4 text-slate-300">{report.workerCompany}</td>
                                    <td className="px-6 py-4 font-mono text-accent">{report.billableHours}h</td>
                                    {isStaff && <td className="px-6 py-4 font-mono text-emerald-400 text-xs">${cost.toLocaleString()}</td>}
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${getStatusColor(report.status)}`}>
                                            {report.status || 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-blue-400 hover:text-white text-xs underline">View</button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        )}

        {/* Grid View */}
        {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredReports.map(report => {
                    const worker = users.find(u => u.name === report.foreman);
                    const rate = worker?.hourlyRate || 0;
                    const cost = report.billableHours * rate;

                    return (
                        <div 
                            key={report.id} 
                            onClick={() => handleEdit(report)}
                            className="glass-card p-6 rounded-2xl group hover:bg-white/10 transition border border-white/5 relative overflow-hidden cursor-pointer"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                                    <Calendar size={14} /> {report.reportDate}
                                </div>
                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${getStatusColor(report.status)}`}>
                                    {report.status || 'Draft'}
                                </span>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-1 truncate">
                                {projects.find(p => p.id === report.projectId)?.name || report.projectId}
                            </h3>
                            <div className="text-sm text-slate-500 mb-4 flex items-center gap-2">
                                <Building size={14} /> {report.workerCompany} <span className="w-1 h-1 bg-slate-600 rounded-full"></span> {report.foreman}
                            </div>
                            <p className="text-sm text-slate-300 line-clamp-2 mb-4 h-10">{report.notes}</p>
                            
                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <ImageIcon size={14} /> {report.photos.length} Photos
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-xs font-mono text-accent">{report.billableHours}h</div>
                                    {isStaff && <div className="text-xs font-mono text-emerald-400 font-bold">${cost.toLocaleString()}</div>}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        )}

        {filteredReports.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 italic border-2 border-dashed border-white/5 rounded-2xl">
                No reports submitted for this selection.
            </div>
        )}

        {/* Create/Edit Modal */}
        {isModalOpen && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-0 md:p-4 animate-[fadeIn_0.2s_ease-out]">
                <div className="w-full h-full md:h-auto md:max-w-2xl md:rounded-3xl bg-[#0f121a] border-0 md:border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.7)] p-6 md:p-8 relative flex flex-col max-h-[100dvh] md:max-h-[95vh]">
                    <div className="flex justify-between items-center mb-6 mt-8 md:mt-0 flex-shrink-0">
                        <h2 className="text-xl font-bold text-white">{editingReportId ? 'Edit / Approve Report' : 'Submit Daily Report'}</h2>
                        <button onClick={closeModal} className="text-slate-400 p-2 hover:text-white"><X size={24}/></button>
                    </div>
                    
                    <div className="space-y-6 overflow-y-auto custom-scrollbar flex-1 pb-24 md:pb-0 pr-2">
                        {/* Approval Banner */}
                        {editingReportId && isStaff && (
                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex justify-between items-center">
                                <div className="text-sm text-blue-200">
                                    <span className="font-bold">Review Mode:</span> Verify details before approving.
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleReject(editingReportId)} className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs font-bold transition">Reject</button>
                                    <button onClick={() => handleApprove(editingReportId)} className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold transition">Approve</button>
                                </div>
                            </div>
                        )}

                        {/* Row 1 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase tracking-[0.1em] text-slate-400 mb-2 flex items-center gap-2"><Building size={12}/> Worker Company</label>
                                <input 
                                    type="text" 
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                    value={formData.workerCompany}
                                    onChange={e => setFormData({...formData, workerCompany: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-[0.1em] text-slate-400 mb-2 flex items-center gap-2"><Calendar size={12}/> Date of Service *</label>
                                <input 
                                    type="date" 
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm [color-scheme:dark]"
                                    value={formData.reportDate}
                                    onChange={e => setFormData({...formData, reportDate: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* Project Select */}
                        <div>
                            <label className="block text-xs uppercase tracking-[0.1em] text-slate-400 mb-2">Project * ({projects.length} available)</label>
                            <select 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-accent"
                                value={formData.projectId}
                                onChange={e => setFormData({...formData, projectId: e.target.value})}
                            >
                                <option value="">Select a project...</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id} className="bg-slate-900">{p.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Times */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1">Start *</label>
                                <input type="time" className="w-full glass-input rounded-xl px-2 py-2 text-sm [color-scheme:dark]" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1">Lunch Start</label>
                                <input type="time" className="w-full glass-input rounded-xl px-2 py-2 text-sm [color-scheme:dark]" value={formData.lunchStart} onChange={e => setFormData({...formData, lunchStart: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1">Lunch End</label>
                                <input type="time" className="w-full glass-input rounded-xl px-2 py-2 text-sm [color-scheme:dark]" value={formData.lunchEnd} onChange={e => setFormData({...formData, lunchEnd: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1">Finish *</label>
                                <input type="time" className="w-full glass-input rounded-xl px-2 py-2 text-sm [color-scheme:dark]" value={formData.finishTime} onChange={e => setFormData({...formData, finishTime: e.target.value})} />
                            </div>
                        </div>

                        {/* Billable Hours & Cost (Staff View) */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase tracking-[0.1em] text-slate-400 mb-2 flex items-center gap-2"><Clock size={12}/> Billable Hours</label>
                                <input 
                                    type="number" 
                                    readOnly
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm bg-white/5 opacity-75 font-mono text-accent"
                                    value={formData.billableHours}
                                />
                            </div>
                            {/* In real app, we might check if user is editing someone else to show rate */}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-xs uppercase tracking-[0.1em] text-slate-400 mb-2">Work Description *</label>
                            <textarea 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm h-24 resize-none"
                                placeholder="Describe the work completed today..."
                                value={formData.notes}
                                onChange={e => setFormData({...formData, notes: e.target.value})}
                            />
                        </div>

                        {/* Photos */}
                        <div>
                            <label className="block text-xs uppercase tracking-[0.1em] text-slate-400 mb-2 flex items-center gap-2"><Camera size={14}/> Photos * (At least 1 required)</label>
                            
                            {!editingReportId && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <button className="py-3 rounded-xl bg-[#1e293b] text-white border border-white/10 hover:bg-[#283548] transition flex items-center justify-center gap-2" onClick={() => document.getElementById('photo-upload')?.click()}>
                                        <Camera size={18} className="text-blue-400" /> Take Photo
                                    </button>
                                    <button className="py-3 rounded-xl bg-[#3b2b52] text-white border border-white/10 hover:bg-[#483563] transition flex items-center justify-center gap-2" onClick={() => document.getElementById('photo-upload')?.click()}>
                                        <Upload size={18} className="text-purple-400" /> Choose Files
                                    </button>
                                    <input type="file" id="photo-upload" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                                </div>
                            )}

                            {/* Preview */}
                            {(uploadedFiles.length > 0 || (editingReportId)) && (
                                <div className="mt-4 grid grid-cols-3 md:grid-cols-4 gap-2">
                                    {/* Mock showing existing if editing */}
                                    {editingReportId && (
                                        <div className="relative aspect-square rounded-lg bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                                            <span className="text-[10px] text-slate-500">Existing Photo</span>
                                        </div>
                                    )}
                                    {uploadedFiles.map((file, i) => (
                                        <div key={i} className="relative aspect-square rounded-lg bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden group">
                                            <span className="text-[10px] text-slate-500 truncate px-1">{file.name}</span>
                                            <button onClick={() => removeFile(i)} className="absolute top-1 right-1 p-1 bg-red-500/80 rounded-full text-white opacity-100 md:opacity-0 group-hover:opacity-100 transition"><X size={10}/></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-4 mt-4 pt-4 border-t border-white/10 flex-shrink-0 bg-[#0f121a] md:bg-transparent pb-6 md:pb-0">
                        <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition">Cancel</button>
                        <button onClick={handleSubmit} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg hover:shadow-xl transition">
                            {editingReportId ? 'Save Changes' : 'Submit Report'}
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Export Modal */}
        {isExportModalOpen && (
            <ExportReportModal 
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                reports={filteredReports}
                projects={projects}
            />
        )}
    </div>
  );
};

const ExportReportModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    reports: DailyReport[];
    projects: Project[];
}> = ({ isOpen, onClose, reports, projects }) => {
    
    const handleExportCSV = () => {
        const headers = ['Date', 'Project', 'Site', 'Worker/Company', 'Start', 'Finish', 'Hours', 'Status', 'Notes'];
        const rows = reports.map(r => {
            const project = projects.find(p => p.id === r.projectId)?.name || r.projectId;
            const escape = (str: string) => `"${str.replace(/"/g, '""')}"`;
            return [
                r.reportDate,
                escape(project),
                escape(r.site),
                escape(r.workerCompany),
                r.startTime,
                r.finishTime,
                r.billableHours,
                r.status || 'Draft',
                escape(r.notes)
            ].join(',');
        });

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Daily_Reports_Export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        onClose();
    };

    const handleExportPDF = () => {
        const doc = new jsPDF({ orientation: 'landscape' });
        
        // Theme Constants (Matched to Estimating)
        const COLOR_HEADER_BG = '#000000'; 
        const COLOR_ACCENT = '#FFC20E'; 
        const COLOR_ROW_ALT = '#faf9f5'; 
        const COLOR_TEXT = '#111827'; 

        // Header
        const pageWidth = doc.internal.pageSize.getWidth();
        doc.setFillColor(COLOR_HEADER_BG);
        doc.rect(0, 0, pageWidth, 30, 'F');
        doc.setFont("helvetica", "bold");
        doc.setFontSize(20);
        doc.setTextColor("#FFFFFF");
        doc.text("functionco.", 20, 20);
        doc.setFontSize(12);
        doc.setTextColor(COLOR_ACCENT);
        doc.text("Daily Activity Reports", pageWidth - 20, 20, { align: "right" });

        const tableBody = reports.map(r => {
            const project = projects.find(p => p.id === r.projectId)?.name || r.projectId;
            return [
                r.reportDate,
                project,
                r.site,
                r.workerCompany,
                `${r.startTime} - ${r.finishTime}`,
                `${r.billableHours}h`,
                r.status || 'Draft',
                r.notes
            ];
        });

        autoTable(doc, {
            startY: 40,
            head: [['Date', 'Project', 'Site', 'Company', 'Time', 'Hrs', 'Status', 'Notes']],
            body: tableBody,
            theme: 'plain',
            styles: { fontSize: 9, cellPadding: 3, textColor: COLOR_TEXT, lineColor: [230, 230, 230], lineWidth: 0.1 },
            headStyles: { fillColor: COLOR_HEADER_BG, textColor: '#FFFFFF', fontStyle: 'bold' },
            alternateRowStyles: { fillColor: COLOR_ROW_ALT },
            columnStyles: {
                0: { cellWidth: 25, fontStyle: 'bold' }, // Date
                7: { cellWidth: 'auto' } // Notes
            }
        });

        doc.save(`Daily_Reports_${new Date().toISOString().split('T')[0]}.pdf`);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-full max-w-sm rounded-3xl bg-[#0f121a] border border-white/10 shadow-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-white">Export Reports</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20}/></button>
                </div>
                
                <div className="space-y-3">
                    <button onClick={handleExportCSV} className="w-full p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition flex items-center gap-4 group text-left">
                        <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition">
                            <FileSpreadsheet size={20} />
                        </div>
                        <div>
                            <div className="font-bold text-white text-sm">Export CSV</div>
                            <div className="text-[10px] text-slate-400">Raw data for Excel/Sheets</div>
                        </div>
                    </button>

                    <button onClick={handleExportPDF} className="w-full p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition flex items-center gap-4 group text-left">
                        <div className="p-3 rounded-full bg-red-500/10 text-red-400 group-hover:scale-110 transition">
                            <Printer size={20} />
                        </div>
                        <div>
                            <div className="font-bold text-white text-sm">Print PDF</div>
                            <div className="text-[10px] text-slate-400">Branded report summary</div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};
