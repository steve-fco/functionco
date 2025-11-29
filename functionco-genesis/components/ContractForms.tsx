
import React, { useState, useEffect } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { ContractForm, CompanyId } from '../types';
import { Plus, FileText, Paperclip, Clock, Send, Info, Upload, CheckCircle, AlertCircle, File, Filter, Edit3, Settings, Save, X } from 'lucide-react';

export const ContractForms: React.FC = () => {
  const { filterByCompany, getConfig, selectedCompany, selectedProjectId } = useCompany();
  const { state, actions } = useData();
  const config = getConfig();

  // Filters
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  let forms = filterByCompany(state.contractForms);
  // Apply Project Filter
  if (selectedProjectId !== 'all') {
      forms = forms.filter(f => f.projectCode === selectedProjectId);
  }
  // Apply Local Filters
  if (typeFilter !== 'All') {
      forms = forms.filter(f => f.formType === typeFilter);
  }
  if (statusFilter !== 'All') {
      forms = forms.filter(f => f.status === statusFilter);
  }

  const projects = filterByCompany(state.projects); // For project selector

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false); // New modal state
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
      projectId: '',
      formType: 'RFI' as ContractForm['formType'],
      documentId: '',
      subject: '',
      issueDate: '',
      revision: '',
      issuedBy: 'Function Homes',
      status: 'Pending' as ContractForm['status'],
      documentLink: '',
  });

  // Link Configuration State
  const [linkConfig, setLinkConfig] = useState({
      projectId: '',
      sheetUrl: '',
      driveUrl: ''
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Auto-select project if filter is active (Only when creating)
  useEffect(() => {
    if (isModalOpen && !editingId && selectedProjectId !== 'all') {
        setFormData(prev => ({ ...prev, projectId: selectedProjectId }));
    }
  }, [isModalOpen, editingId, selectedProjectId]);

  // Init Link Config when opening Link Modal
  useEffect(() => {
    if (isLinkModalOpen) {
        const targetId = selectedProjectId !== 'all' ? selectedProjectId : formData.projectId;
        if (targetId) {
            const proj = projects.find(p => p.id === targetId);
            if (proj) {
                setLinkConfig({
                    projectId: proj.id,
                    sheetUrl: proj.googleSheetUrl || '',
                    driveUrl: proj.driveFolderUrl || ''
                });
            }
        }
    }
  }, [isLinkModalOpen, selectedProjectId, formData.projectId]);

  // Auto-generate Document ID (Only when creating)
  useEffect(() => {
    if (isModalOpen && !editingId && formData.projectId && formData.formType) {
        // Filter by project ID (stored in projectCode in the data model)
        const relevantForms = state.contractForms.filter(f => 
            f.projectCode === formData.projectId && 
            f.formType === formData.formType
        );

        let maxNum = 0;
        relevantForms.forEach(f => {
            if (f.documentId) {
                // Expected format: TYPE-XXX (e.g. RFI-001)
                const parts = f.documentId.split('-');
                if (parts.length > 1) {
                    const num = parseInt(parts[parts.length - 1]);
                    if (!isNaN(num) && num > maxNum) maxNum = num;
                }
            }
        });

        const nextNum = (maxNum + 1).toString().padStart(3, '0');
        setFormData(prev => ({ ...prev, documentId: `${formData.formType}-${nextNum}` }));
    }
  }, [formData.projectId, formData.formType, state.contractForms, isModalOpen, editingId]);

  const handleRowClick = (form: ContractForm) => {
      setEditingId(form.id);
      setFormData({
          projectId: form.projectCode,
          formType: form.formType,
          documentId: form.documentId,
          subject: form.subject,
          issueDate: form.issueDate,
          revision: form.revision,
          issuedBy: form.issuedBy,
          status: form.status,
          documentLink: form.documentLink || '',
      });
      setSelectedFile(null); // Reset file input
      setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.projectId || !formData.subject || !formData.documentId) return;

    const selectedProject = projects.find(p => p.id === formData.projectId);
    const projectCode = selectedProject ? selectedProject.id : 'UNK';
    const projectName = selectedProject ? selectedProject.name : 'Unknown';
    
    // Simulate File Upload Link if file selected
    let docLink = formData.documentLink;
    if (selectedFile) {
        // In a real app, this would be the URL returned from the upload service
        docLink = `blob:${selectedFile.name}`; 
    }

    if (editingId) {
        // Update Existing
        actions.contractForms.update(editingId, {
            ...formData,
            projectCode: projectCode,
            projectId: projectName,
            documentLink: docLink,
        });
    } else {
        // Create New
        actions.contractForms.create({
            projectId: projectName,
            projectCode: projectCode,
            formType: formData.formType,
            documentId: formData.documentId,
            subject: formData.subject,
            issueDate: formData.issueDate,
            revision: formData.revision,
            issuedBy: formData.issuedBy,
            status: formData.status,
            documentLink: docLink,
            cmpny: selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany
        });
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleSaveLinks = () => {
      if (linkConfig.projectId) {
          actions.projects.updateLinks(linkConfig.projectId, linkConfig.sheetUrl, linkConfig.driveUrl);
          setIsLinkModalOpen(false);
      }
  };

  const resetForm = () => {
      setEditingId(null);
      setFormData({ 
          projectId: '', 
          formType: 'RFI', 
          documentId: '', 
          subject: '', 
          issueDate: '', 
          revision: '', 
          issuedBy: 'Function Homes', 
          status: 'Pending', 
          documentLink: '' 
      });
      setSelectedFile(null);
  }

  // Get selected project details for UI feedback
  const activeProjectData = projects.find(p => p.id === formData.projectId);

  const getStatusColor = (status: string) => {
    switch (status) {
        case 'Sent': return 'text-blue-400 border-blue-400/20 bg-blue-400/10';
        case 'Received': return 'text-teal-400 border-teal-400/20 bg-teal-400/10';
        case 'Actioned': return 'text-indigo-400 border-indigo-400/20 bg-indigo-400/10';
        case 'Pending': return 'text-red-300 border-red-400/20 bg-red-400/10';
        case 'Approved': return 'text-emerald-400 border-emerald-400/20 bg-emerald-400/10';
        case 'Rejected': return 'text-red-500 border-red-600/20 bg-red-600/10';
        default: return 'text-slate-400 border-slate-400/20 bg-white/5';
    }
  };

  const formTypes = ['RFI', 'NOD', 'EOT', 'Variation', 'Claim', 'Invoice', 'Contractor Notice', 'Architect Notice', 'Programme'];
  const statusOptions = ['Sent', 'Received', 'Actioned', 'Pending', 'Approved', 'Rejected'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
           <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-1 md:mb-2">Contract Forms Register</h1>
           <p className="text-slate-400 text-sm">Manage RFIs, Variations, and EOTs linked to Taskade & Google Drive.</p>
        </div>
        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            {/* Show 'Configure Sheet' button only when a project is selected */}
            {selectedProjectId !== 'all' && (
                <button 
                    onClick={() => setIsLinkModalOpen(true)}
                    className="flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-emerald-500/20 transition"
                    title="Configure Google Sheet Link"
                >
                    <FileText size={16} /> Configure Sheet
                </button>
            )}

             <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 border border-white/10">
                <Filter size={16} className="text-slate-400" />
                <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="bg-transparent text-sm text-white py-2.5 focus:outline-none cursor-pointer w-full"
                >
                    <option value="All" className="bg-[#0f121a]">All Types</option>
                    {formTypes.map(t => <option key={t} value={t} className="bg-[#0f121a]">{t}</option>)}
                </select>
             </div>
             
             <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 border border-white/10">
                <Filter size={16} className="text-slate-400" />
                <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent text-sm text-white py-2.5 focus:outline-none cursor-pointer w-full"
                >
                    <option value="All" className="bg-[#0f121a]">All Statuses</option>
                    {statusOptions.map(s => <option key={s} value={s} className="bg-[#0f121a]">{s}</option>)}
                </select>
             </div>

            <button 
                onClick={() => { resetForm(); setIsModalOpen(true); }}
                className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg transition hover:translate-y-[-1px]"
            >
                <Plus size={18} /> New Form
            </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
        <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-white/5">
                    <tr>
                        <th className="px-6 py-4">Doc ID / Project</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Subject</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Links</th>
                        <th className="px-6 py-4">Issue Date</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {forms.map(form => (
                        <tr 
                            key={form.id} 
                            onClick={() => handleRowClick(form)}
                            className="hover:bg-white/5 transition-colors group cursor-pointer"
                        >
                            <td className="px-6 py-4">
                                <div className="font-mono text-accent text-xs mb-1 group-hover:underline">{form.documentId}</div>
                                <div className="font-medium text-white">{form.projectId}</div>
                                <div className="text-[10px] text-slate-500">Rev {form.revision} • {form.issuedBy}</div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-white/10 text-white border border-white/10">
                                    {form.formType}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="text-slate-200 font-medium max-w-[200px] truncate">{form.subject}</div>
                                {form.documentLink && (
                                    <div 
                                        className="text-[10px] text-blue-400 hover:underline truncate max-w-[150px] block" 
                                        onClick={(e) => e.stopPropagation()} 
                                    >
                                        <a href={form.documentLink} target="_blank" rel="noreferrer">
                                            {form.documentLink.startsWith('blob:') ? 'View Attachment' : 'External Link'}
                                        </a>
                                    </div>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                <div onClick={(e) => e.stopPropagation()}>
                                    <select
                                        value={form.status}
                                        onChange={(e) => actions.contractForms.updateStatus(form.id, e.target.value as any)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide border bg-transparent cursor-pointer outline-none focus:ring-1 focus:ring-accent appearance-none ${getStatusColor(form.status)}`}
                                    >
                                        {statusOptions.map(s => <option key={s} className="bg-slate-900" value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                    {form.googleSheetUrl && (
                                        <a href={form.googleSheetUrl} target="_blank" className="p-1.5 rounded bg-[#0f9d58]/10 text-[#0f9d58] hover:bg-[#0f9d58]/20 transition border border-[#0f9d58]/20" title="View Google Sheet Row">
                                            <FileText size={14} />
                                        </a>
                                    )}
                                    {form.googleDocUrl && (
                                        <a href={form.googleDocUrl} target="_blank" className="p-1.5 rounded bg-[#4285f4]/10 text-[#4285f4] hover:bg-[#4285f4]/20 transition border border-[#4285f4]/20" title="View Generated Doc">
                                            <Paperclip size={14} />
                                        </a>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <Clock size={14} />
                                    {form.issueDate || 'No Date'}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        {forms.length === 0 && (
            <div className="p-12 text-center text-slate-500 italic">No forms found for {selectedProjectId !== 'all' ? selectedProjectId : 'this selection'}. Start a new workflow.</div>
        )}
      </div>

      {/* Link Configuration Modal */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-0 md:p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-full h-full md:h-auto md:max-w-lg md:rounded-3xl bg-[#0f121a] border-0 md:border border-white/10 shadow-2xl p-6 md:p-8 relative flex flex-col">
                 <h2 className="text-xl font-bold text-white mb-2 mt-8 md:mt-0">Configure Project Links</h2>
                 <p className="text-slate-400 text-sm mb-6">Assign the master Google Sheet and Drive folder for this project.</p>

                 <div className="space-y-4 flex-1">
                     <div>
                         <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Google Sheet URL</label>
                         <div className="relative">
                             <FileText size={16} className="absolute left-3 top-3.5 text-emerald-500" />
                             <input 
                                type="text"
                                className="w-full glass-input rounded-xl pl-10 pr-4 py-3 text-sm placeholder-slate-600 focus:ring-2 focus:ring-emerald-500/50"
                                placeholder="https://docs.google.com/spreadsheets/..."
                                value={linkConfig.sheetUrl}
                                onChange={(e) => setLinkConfig({...linkConfig, sheetUrl: e.target.value})}
                             />
                         </div>
                     </div>
                     <div>
                         <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Google Drive Folder URL</label>
                         <div className="relative">
                             <Upload size={16} className="absolute left-3 top-3.5 text-blue-500" />
                             <input 
                                type="text"
                                className="w-full glass-input rounded-xl pl-10 pr-4 py-3 text-sm placeholder-slate-600 focus:ring-2 focus:ring-blue-500/50"
                                placeholder="https://drive.google.com/drive/folders/..."
                                value={linkConfig.driveUrl}
                                onChange={(e) => setLinkConfig({...linkConfig, driveUrl: e.target.value})}
                             />
                         </div>
                     </div>
                 </div>

                 <div className="flex gap-3 mt-8 flex-shrink-0">
                     <button onClick={() => setIsLinkModalOpen(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition text-sm">Cancel</button>
                     <button onClick={handleSaveLinks} className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm shadow-lg hover:bg-emerald-500 transition flex items-center justify-center gap-2">
                        <Save size={16} /> Save Links
                     </button>
                 </div>
            </div>
        </div>
      )}

      {/* Main Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-0 md:p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-full h-full md:h-auto md:max-w-3xl md:rounded-3xl bg-[#0f121a] border-0 md:border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.7)] p-6 md:p-8 relative overflow-hidden animate-[scaleIn_0.2s_ease-out] flex flex-col max-h-[100dvh] md:max-h-[95vh]">
                {/* Header with Icon */}
                <div className="flex items-start justify-between mb-6 flex-shrink-0 mt-8 md:mt-0">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                            {editingId ? <Edit3 size={24} /> : <FileText size={24} />}
                        </div>
                        <div>
                            <h2 className="text-xl md:text-2xl font-bold text-white leading-tight">{editingId ? 'Edit Contract Form' : 'Submit Contract Form'}</h2>
                            <p className="text-slate-400 text-sm mt-1">Form will sync to job-specific Google Sheet automatically</p>
                        </div>
                    </div>
                    <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="text-slate-400 hover:text-white p-2"><X size={24}/></button>
                </div>
                
                {/* Scrollable Form Area */}
                <div className="overflow-y-auto pr-2 custom-scrollbar flex-1 pb-24 md:pb-0">
                    {/* Form Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 mb-8">
                        {/* Select Job - Full Width */}
                        <div className="col-span-1 md:col-span-2">
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Select Job <span className="text-red-400">*</span></label>
                            <select 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                value={formData.projectId}
                                onChange={(e) => setFormData({...formData, projectId: e.target.value})}
                                disabled={!!editingId} // Lock project on edit to maintain data integrity
                            >
                                <option value="">Select a job...</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id} className="bg-slate-900">{p.name} ({p.id})</option>
                                ))}
                            </select>
                            
                            {/* Project Sheet Status Indicator */}
                            {formData.projectId && activeProjectData && (
                                <button 
                                    onClick={() => !activeProjectData.googleSheetUrl ? setIsLinkModalOpen(true) : null}
                                    className={`mt-2 w-full text-left p-2 rounded-lg flex items-center gap-2 text-xs border transition-colors ${
                                    activeProjectData.googleSheetUrl 
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 cursor-default' 
                                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20 cursor-pointer'
                                }`}>
                                    {activeProjectData.googleSheetUrl ? (
                                        <>
                                            <CheckCircle size={12} />
                                            <span>Synced to Project Sheet: <strong>{activeProjectData.name} Register</strong></span>
                                        </>
                                    ) : (
                                        <>
                                            <AlertCircle size={12} />
                                            <span className="underline decoration-dashed">No Google Sheet assigned. Click to configure.</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>

                        {/* Row 2: Type & ID */}
                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Form Type <span className="text-red-400">*</span></label>
                            <select 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50"
                                value={formData.formType}
                                onChange={(e) => setFormData({...formData, formType: e.target.value as any})}
                                disabled={!!editingId} // Lock type on edit to keep ID consistent
                            >
                                {formTypes.map(type => (
                                    <option key={type} className="bg-slate-900" value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        <div className="relative">
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Document ID <span className="text-red-400">*</span></label>
                            <input 
                                type="text" 
                                readOnly
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder-slate-600 bg-white/5 opacity-75 cursor-not-allowed font-mono text-accent"
                                value={formData.documentId}
                                placeholder="Auto-generated"
                            />
                            <div className="absolute right-3 top-9 text-[10px] text-slate-500 uppercase tracking-wider">{editingId ? 'Locked' : 'Auto'}</div>
                        </div>

                        {/* Row 3: Title */}
                        <div className="col-span-1 md:col-span-2">
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Document Title <span className="text-red-400">*</span></label>
                            <input 
                                type="text" 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder-slate-600 focus:ring-2 focus:ring-blue-500/50 transition-all"
                                placeholder="e.g., Engineering Specification Query"
                                value={formData.subject}
                                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                            />
                        </div>

                        {/* Row 4: Issue Date & Revision */}
                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Issue Date <span className="text-red-400">*</span></label>
                            <input 
                                type="date" 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm [color-scheme:dark] focus:ring-2 focus:ring-blue-500/50 transition-all"
                                value={formData.issueDate}
                                onChange={(e) => setFormData({...formData, issueDate: e.target.value})}
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Revision <span className="text-red-400">*</span></label>
                            <input 
                                type="text" 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder-slate-600 focus:ring-2 focus:ring-blue-500/50 transition-all"
                                placeholder="e.g., A, B, C"
                                value={formData.revision}
                                onChange={(e) => setFormData({...formData, revision: e.target.value})}
                            />
                        </div>

                        {/* Row 5: Issued By & Status */}
                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Issued By <span className="text-red-400">*</span></label>
                            <input 
                                type="text" 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder-slate-600 focus:ring-2 focus:ring-blue-500/50 transition-all"
                                placeholder="e.g., Function Homes"
                                value={formData.issuedBy}
                                onChange={(e) => setFormData({...formData, issuedBy: e.target.value})}
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Status <span className="text-red-400">*</span></label>
                            <select 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/50 transition-all"
                                value={formData.status}
                                onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                            >
                                {statusOptions.map(s => <option key={s} className="bg-slate-900" value={s}>{s}</option>)}
                            </select>
                        </div>

                        {/* Row 6: File Upload Area */}
                        <div className="col-span-1 md:col-span-2">
                             <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Supporting Documents</label>
                             <div 
                                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-colors ${
                                    selectedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                                }`}
                             >
                                <input 
                                    type="file" 
                                    id="fileUpload" 
                                    className="hidden" 
                                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                />
                                {selectedFile ? (
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-full bg-emerald-500/20 text-emerald-400">
                                            <File size={20} />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-medium text-white">{selectedFile.name}</p>
                                            <p className="text-xs text-slate-500">Ready to upload to Drive</p>
                                        </div>
                                        <button onClick={() => setSelectedFile(null)} className="ml-4 text-xs text-red-400 hover:text-red-300">Remove</button>
                                    </div>
                                ) : (
                                    <label htmlFor="fileUpload" className="cursor-pointer flex flex-col items-center">
                                        <div className="p-3 rounded-full bg-slate-800 mb-3">
                                            <Upload size={20} className="text-slate-400" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-300">
                                            {editingId && formData.documentLink ? 'Replace existing file' : 'Click to upload file'}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">or drag and drop here (PDF, DOCX, JPG)</p>
                                    </label>
                                )}
                             </div>
                             {editingId && formData.documentLink && !selectedFile && (
                                <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                                    <Paperclip size={12}/> Current Link: 
                                    <a href={formData.documentLink} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate max-w-[300px]">
                                        {formData.documentLink}
                                    </a>
                                </div>
                             )}
                        </div>

                        {/* Row 7: Manual Link (Optional) */}
                        <div className="col-span-1 md:col-span-2">
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-1.5 block">Or External Link (Optional)</label>
                            <input 
                                type="text" 
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder-slate-600 focus:ring-2 focus:ring-blue-500/50 transition-all"
                                placeholder="https://..."
                                value={formData.documentLink}
                                onChange={(e) => setFormData({...formData, documentLink: e.target.value})}
                                disabled={!!selectedFile}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-white/5 mt-4 flex-shrink-0 bg-[#0f121a] md:bg-transparent">
                    <button 
                        onClick={() => { setIsModalOpen(false); resetForm(); }}
                        className="flex-1 py-3.5 rounded-xl border border-white/10 text-white/80 hover:bg-white/5 hover:text-white transition font-medium text-sm"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={!formData.projectId || !formData.subject}
                        className="flex-1 py-3.5 rounded-xl bg-slate-700 text-slate-400 font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed enabled:bg-gradient-to-r enabled:from-slate-600 enabled:to-slate-500 enabled:text-white enabled:hover:bg-slate-600"
                    >
                        {editingId ? <CheckCircle size={16} /> : <Send size={16} />}
                        {editingId ? 'Update Record' : 'Submit & Sync'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
