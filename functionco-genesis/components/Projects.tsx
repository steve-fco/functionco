
import React, { useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { Project, CompanyId } from '../types';
import { Plus, Folder } from 'lucide-react';
import { DriveExplorer } from './DriveExplorer';

export const Projects: React.FC = () => {
    const { filterByCompany, selectedCompany } = useCompany();
    const { state, actions } = useData();
    const projects = filterByCompany(state.projects);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);

    // Form State
    const [newProject, setNewProject] = useState<Partial<Project>>({
        name: '',
        client: '',
        budget: 0,
        status: 'Discovery',
        location: '',
        startDate: '',
        endDate: '',
        lead: '',
        description: ''
    });

    const handleCreate = () => {
        if (!newProject.name) return;
        actions.projects.create({
            ...newProject,
            cmpny: selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany,
            projectCode: `PRJ-${Date.now().toString().slice(-4)}`
        });
        setIsCreateModalOpen(false);
        setNewProject({ name: '', client: '', budget: 0, status: 'Discovery', location: '', startDate: '', endDate: '', lead: '', description: '' });
    };

    const handleOpenDrive = (project: Project) => {
        setSelectedProject(project);
        setIsDriveModalOpen(true);
    };

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-white">Projects</h1>
                    <p className="text-slate-400 mt-1">Manage construction sites, budgets and timelines.</p>
                </div>
                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg text-sm hover:translate-y-[-1px] transition"
                >
                    <Plus size={18} /> New Project
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(project => (
                    <div key={project.id} className="glass-card rounded-2xl p-6 border border-white/5 hover:border-white/20 transition group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-1 rounded-lg bg-white/10 text-xs font-mono text-white">{project.projectCode}</span>
                                {project.status === 'Active' && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>}
                            </div>
                            <button onClick={() => handleOpenDrive(project)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-blue-400 transition" title="Open Drive Files">
                                <Folder size={18} />
                            </button>
                        </div>
                        
                        <h3 className="text-xl font-bold text-white mb-1 truncate">{project.name}</h3>
                        <p className="text-sm text-slate-400 mb-4">{project.client} • {project.location}</p>
                        
                        <div className="flex items-center gap-4 text-xs text-slate-500 mb-6">
                             <div>Lead: <span className="text-slate-300">{project.lead}</span></div>
                             <div>Due: <span className="text-slate-300">{project.endDate || 'TBD'}</span></div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <div className="text-lg font-bold text-white">${project.budget.toLocaleString()}</div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                project.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 
                                project.status === 'Discovery' ? 'bg-blue-500/10 text-blue-400' : 'bg-slate-500/10 text-slate-400'
                            }`}>
                                {project.status}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Project Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-2xl bg-[#0f121a] border border-white/10 rounded-2xl p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
                        <h2 className="text-xl font-bold text-white mb-6">Create New Project</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Project Name</label>
                                <input className="w-full glass-input rounded-xl px-4 py-3 text-sm" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} placeholder="e.g. Skyline Apartments"/>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Client</label>
                                <input className="w-full glass-input rounded-xl px-4 py-3 text-sm" value={newProject.client} onChange={e => setNewProject({...newProject, client: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Budget</label>
                                <input type="number" className="w-full glass-input rounded-xl px-4 py-3 text-sm" value={newProject.budget} onChange={e => setNewProject({...newProject, budget: Number(e.target.value)})} />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Location</label>
                                <input className="w-full glass-input rounded-xl px-4 py-3 text-sm" value={newProject.location} onChange={e => setNewProject({...newProject, location: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Project Lead</label>
                                <input className="w-full glass-input rounded-xl px-4 py-3 text-sm" value={newProject.lead} onChange={e => setNewProject({...newProject, lead: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
                                <input type="date" className="w-full glass-input rounded-xl px-4 py-3 text-sm [color-scheme:dark]" value={newProject.startDate} onChange={e => setNewProject({...newProject, startDate: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">End Date</label>
                                <input type="date" className="w-full glass-input rounded-xl px-4 py-3 text-sm [color-scheme:dark]" value={newProject.endDate} onChange={e => setNewProject({...newProject, endDate: e.target.value})} />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Description</label>
                                <textarea className="w-full glass-input rounded-xl px-4 py-3 text-sm h-24" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-8">
                            <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-white text-sm px-4">Cancel</button>
                            <button onClick={handleCreate} className="bg-gradient-to-r from-[#de755d] to-[#ee3e23] text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">Launch Project</button>
                        </div>
                    </div>
                </div>
            )}

            {isDriveModalOpen && selectedProject && (
                <DriveExplorer 
                    project={selectedProject} 
                    onClose={() => setIsDriveModalOpen(false)}
                    onSaveLink={(url) => actions.projects.updateLinks(selectedProject.id, selectedProject.googleSheetUrl || '', url)}
                />
            )}
        </div>
    );
};
