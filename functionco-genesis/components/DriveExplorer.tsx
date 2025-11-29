
import React, { useState, useEffect, useMemo } from 'react';
import { Project } from '../types';
import { googleService } from '../services/googleIntegration';
import { Shield, Cloud, ChevronRight, ExternalLink, X, Plus, Users, ArrowLeft, LayoutGrid, MoreVertical, Folder, FileText, Image as ImageIcon, File, FolderOpen, Link as LinkIcon } from 'lucide-react';

interface DriveExplorerProps {
    project: Project;
    onClose: () => void;
    onSaveLink: (url: string) => void;
}

interface DriveFile {
    name: string;
    type: 'folder' | 'pdf' | 'xls' | 'sheet' | 'img' | 'doc';
    size: string;
    date: string;
}

interface DriveFolderContent {
    folders: string[];
    files: DriveFile[];
}

const SidebarItem: React.FC<{ active: boolean, label: string, icon: React.ReactNode }> = ({ active, label, icon }) => (
    <div className={`px-3 py-2 rounded-lg flex items-center gap-3 text-xs font-medium cursor-pointer transition ${active ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
        {icon}
        {label}
    </div>
);

const FileIconType: React.FC<{ type: string }> = ({ type }) => {
    if (type === 'pdf') return <FileText size={16} className="text-red-400" />;
    if (type === 'xls' || type === 'sheet') return <FileText size={16} className="text-emerald-400" />;
    if (type === 'img') return <ImageIcon size={16} className="text-blue-400" />;
    return <File size={16} className="text-slate-400" />;
};

export const DriveExplorer: React.FC<DriveExplorerProps> = ({ project, onClose, onSaveLink }) => {
    
    // Navigation State
    const [currentPath, setCurrentPath] = useState<string[]>([]);
    const [isSyncing, setIsSyncing] = useState(false);
    const [newLink, setNewLink] = useState('');
    const [realFiles, setRealFiles] = useState<DriveFile[]>([]); 

    // Fetch Real Files if Connected
    useEffect(() => {
        const fetchDrive = async () => {
            setIsSyncing(true);
            try {
                // Check if GAPI is ready and user likely logged in
                if (window.gapi?.client?.drive) {
                    const files = await googleService.listFiles();
                    if (files && files.length > 0) {
                        setRealFiles(files.map((f: any) => ({
                            name: f.name,
                            type: f.mimeType.includes('folder') ? 'folder' : f.mimeType.includes('pdf') ? 'pdf' : f.mimeType.includes('spreadsheet') ? 'xls' : 'doc',
                            size: f.size ? `${(parseInt(f.size)/1024).toFixed(0)} KB` : '-',
                            date: new Date(f.modifiedTime).toLocaleDateString()
                        })));
                    }
                }
            } catch (e) {
                console.log("Drive fetch failed (likely not logged in)", e);
            }
            setIsSyncing(false);
        };
        
        if (project.driveFolderUrl) {
            fetchDrive();
        }
    }, [project]);

    const driveData = useMemo<Record<string, DriveFolderContent>>(() => { 
        const code = project.projectCode || 'NEW';
        return {
            root: {
                folders: ['Architecture & Design', 'Site Photos', 'Contract Administration', 'Financials', 'Safety & Compliance'],
                files: realFiles.length > 0 ? realFiles : [ 
                    { name: `${code} - Master Schedule.pdf`, type: 'pdf', size: '2.4 MB', date: '2 days ago' },
                    { name: `${code} - Stakeholder List.xlsx`, type: 'xls', size: '45 KB', date: '1 week ago' },
                ]
            },
             'Architecture & Design': {
                folders: ['DWG Files', 'Permit Set', 'Client Presentations'],
                files: [
                    { name: `${code}_Level_1_Floorplan.pdf`, type: 'pdf', size: '12.1 MB', date: '3 days ago' },
                    { name: `${code}_Elevations.pdf`, type: 'pdf', size: '8.5 MB', date: '3 days ago' },
                    { name: 'Finish_Schedule_Rev3.xlsx', type: 'xls', size: '150 KB', date: 'Yesterday' }
                ]
            },
            'Site Photos': {
                folders: ['Pre-Construction', 'Progress - Oct', 'Progress - Nov'],
                files: [
                    { name: 'Site_Establishment_01.jpg', type: 'img', size: '4.1 MB', date: 'Oct 2' },
                    { name: 'Site_Establishment_02.jpg', type: 'img', size: '3.8 MB', date: 'Oct 2' },
                ]
            },
            'Contract Administration': {
                folders: ['RFIs', 'Variations', 'EOTs'],
                files: [
                    { name: 'Signed_Contract_Executed.pdf', type: 'pdf', size: '5 MB', date: 'Sep 15' },
                    { name: 'Insurance_Certificate_2024.pdf', type: 'pdf', size: '1.2 MB', date: 'Sep 10' }
                ]
            }
        };
    }, [project, realFiles]);
    
    // Get current folder content
    const getCurrentContent = (): DriveFolderContent => {
        if (currentPath.length === 0) return driveData['root'];
        const folderName = currentPath[currentPath.length - 1];
        return driveData[folderName] || { folders: [], files: [] };
    };

    const { folders, files } = getCurrentContent();

    const handleFolderClick = (folderName: string) => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 300); 
        setCurrentPath([...currentPath, folderName]);
    };

    const handleBreadcrumbClick = (index: number) => {
        if (index === -1) setCurrentPath([]);
        else setCurrentPath(currentPath.slice(0, index + 1));
    };

    const hasDriveLink = !!project.driveFolderUrl;

    const handleSaveNewLink = () => {
        if(newLink) {
            onSaveLink(newLink);
            setIsSyncing(true);
            setTimeout(() => setIsSyncing(false), 1000);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[70] p-0 md:p-6 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-full md:max-w-5xl h-full md:h-[700px] md:rounded-2xl bg-[#1e2024] border-0 md:border border-white/10 shadow-2xl flex flex-col overflow-hidden relative">
                
                {/* Explorer Header */}
                <div className="h-16 bg-[#2b2d31] border-b border-white/5 flex items-center justify-between px-4 md:px-6">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 border border-blue-500/20">
                            <Shield size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-sm flex items-center gap-2">
                                FunctionCo Drive
                                {isSyncing && <span className="text-[10px] font-normal text-slate-400 animate-pulse flex items-center gap-1"><Cloud size={10}/> Syncing...</span>}
                            </h3>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5 overflow-hidden">
                                <span 
                                    onClick={() => handleBreadcrumbClick(-1)} 
                                    className="hover:text-white cursor-pointer transition font-medium text-slate-300 whitespace-nowrap"
                                >
                                    Shared
                                </span> 
                                {currentPath.length > 0 && (
                                    <>
                                        <ChevronRight size={10} /> 
                                        <span className={`transition truncate max-w-[100px] ${currentPath.length === 0 ? 'text-white font-bold' : 'text-slate-300'}`}>
                                            {currentPath[currentPath.length - 1]}
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {hasDriveLink && (
                            <a 
                                href={project.driveFolderUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition border border-white/10 shadow-lg"
                                title="Open actual Google Drive folder in new tab"
                            >
                                <ExternalLink size={14} /> Open Drive
                            </a>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition"><X size={20} /></button>
                    </div>
                </div>

                {/* Explorer Body */}
                {hasDriveLink ? (
                    <div className="flex flex-1 overflow-hidden">
                        {/* Sidebar (Hidden on Mobile) */}
                        <div className="w-56 bg-[#232529] border-r border-white/5 p-4 space-y-1 hidden md:block">
                            <button className="w-full mb-6 px-3 py-2.5 rounded-lg bg-white text-slate-900 text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition shadow-lg">
                                <Plus size={16} /> New Upload
                            </button>
                            <SidebarItem active={false} label="Priority Workspaces" icon={<Shield size={14} />} />
                            <SidebarItem active={true} label="Shared Drives" icon={<Users size={14} />} />
                            <div className="pl-6 space-y-1 border-l border-white/10 ml-2 mt-1 mb-4">
                                <div className="text-xs text-slate-400 py-1 hover:text-white cursor-pointer">Function Operations</div>
                                <div className="text-xs text-blue-400 font-medium py-1 cursor-pointer bg-blue-500/10 rounded px-2 -ml-2 truncate">{project.name}</div>
                            </div>
                            
                            <div className="mt-auto pt-8 px-3">
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                    <span>Storage</span>
                                    <span>85% used</span>
                                </div>
                                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                    <div className="w-[85%] h-full bg-orange-500"></div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 bg-[#1e2024] p-4 md:p-6 overflow-y-auto">
                            
                            {/* Syncing Overlay */}
                            {isSyncing && (
                                <div className="absolute inset-0 bg-[#1e2024]/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-slate-400">
                                    <Cloud size={48} className="text-blue-500 animate-bounce" />
                                    <p className="mt-4 text-sm font-medium">Syncing files...</p>
                                </div>
                            )}

                            {/* Back Button if deep */}
                            {currentPath.length > 0 && (
                                <button 
                                    onClick={() => setCurrentPath(currentPath.slice(0, -1))}
                                    className="mb-4 flex items-center gap-1 text-xs text-slate-400 hover:text-white transition"
                                >
                                    <ArrowLeft size={14} /> Back
                                </button>
                            )}

                            {/* Section Header */}
                            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                                <h4 className="text-sm font-bold text-white flex items-center gap-2 truncate">
                                    {currentPath.length === 0 ? 'Project Folders' : currentPath[currentPath.length - 1]}
                                </h4>
                                <div className="flex gap-2 text-slate-500">
                                    <LayoutGrid size={18} className="text-white cursor-pointer" />
                                </div>
                            </div>
                            
                            {/* Folders Grid */}
                            {folders.length > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
                                    {folders.map((f: string, i: number) => (
                                        <div 
                                            key={i} 
                                            onClick={() => handleFolderClick(f)}
                                            className="bg-[#2b2d31] p-3 rounded-xl border border-white/5 hover:bg-[#32353a] hover:border-white/10 cursor-pointer transition group flex flex-col justify-between h-24 shadow-sm"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <Folder size={24} className="text-slate-400 group-hover:text-blue-400 fill-current transition-colors" />
                                                <MoreVertical size={16} className="text-transparent group-hover:text-slate-500 hover:text-white" />
                                            </div>
                                            <div className="text-xs font-medium text-slate-200 truncate" title={f}>{f}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Files List */}
                            <h4 className="text-sm font-bold text-white mb-4">Files</h4>
                            <div className="space-y-1">
                                {/* File Header - Hidden on Mobile */}
                                <div className="hidden md:grid grid-cols-12 text-[10px] uppercase tracking-wider text-slate-500 px-4 pb-2 border-b border-white/5 font-medium">
                                    <div className="col-span-6">Name</div>
                                    <div className="col-span-2">Owner</div>
                                    <div className="col-span-2">Last Modified</div>
                                    <div className="col-span-2 text-right">File Size</div>
                                </div>
                                {files.map((file, i) => (
                                    <div key={i} className="grid grid-cols-12 items-center px-3 md:px-4 py-3 rounded-lg hover:bg-[#2b2d31] cursor-pointer transition group text-xs text-slate-300 border border-transparent hover:border-white/5">
                                        <div className="col-span-10 md:col-span-6 flex items-center gap-3">
                                            <FileIconType type={file.type} />
                                            <span className="font-medium text-white truncate">{file.name}</span>
                                        </div>
                                        <div className="hidden md:flex col-span-2 items-center gap-2">
                                            <div className="w-5 h-5 rounded-full bg-indigo-500 text-[9px] flex items-center justify-center text-white border border-white/10 shadow-sm">FE</div>
                                            Function...
                                        </div>
                                        <div className="hidden md:block col-span-2">{file.date}</div>
                                        <div className="col-span-2 text-right text-slate-500 font-mono">{file.size}</div>
                                    </div>
                                ))}
                                {files.length === 0 && folders.length === 0 && (
                                    <div className="py-12 text-center text-xs text-slate-500 italic flex flex-col items-center gap-2">
                                        <FolderOpen size={32} className="opacity-20"/>
                                        This folder is empty
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    // Empty State if no Link
                    <div className="flex-1 flex flex-col items-center justify-center bg-[#1e2024] p-12 text-center">
                         <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-6">
                            <LinkIcon size={32} className="text-slate-600" />
                         </div>
                         <h3 className="text-xl font-bold text-white mb-2">Drive Not Connected</h3>
                         <p className="text-slate-400 max-w-md mx-auto mb-6">
                             This project does not have a Google Drive folder assigned. 
                             Enter a link below to connect your Shared Drive.
                         </p>
                         <div className="flex gap-2 w-full max-w-md flex-col md:flex-row">
                             <input 
                                type="text" 
                                className="flex-1 glass-input rounded-xl px-4 py-3 text-sm"
                                placeholder="Paste Google Drive URL here..."
                                value={newLink}
                                onChange={(e) => setNewLink(e.target.value)}
                             />
                             <button onClick={handleSaveNewLink} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 transition shadow-lg">
                                 Connect
                             </button>
                         </div>
                    </div>
                )}
            </div>
        </div>
    );
};
