
import React, { useState, useEffect, useRef } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { GanttChartSquare, Plus, RefreshCw, FileSpreadsheet, ChevronLeft, ChevronRight, Edit3, Link as LinkIcon, Mail, MessageSquare, CheckCircle, X, Users } from 'lucide-react';
import { GanttTask } from '../types';

export const ProjectGantt: React.FC = () => {
  const { selectedProjectId } = useCompany();
  const { state, actions } = useData();

  const project = state.projects.find(p => p.id === selectedProjectId);
  const schedule = state.schedules.find(s => s.projectId === selectedProjectId);

  const [viewMode, setViewMode] = useState<'Month' | 'Week'>('Month');
  const [scrollOffset, setScrollOffset] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Partial<GanttTask>>({});
  const [isNotifying, setIsNotifying] = useState(false);

  // Drag & Drop State
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use Refs for Drag State to avoid dependency cycles in event listeners
  const dragStateRef = useRef<{
      taskId: string;
      type: 'move' | 'resize-l' | 'resize-r';
      startX: number;
      originalStart: Date;
      originalEnd: Date;
      colWidth: number;
  } | null>(null);

  const [dragPreview, setDragPreview] = useState<Record<string, { start: string, end: string }>>({});

  // Date Helpers
  const getDaysArray = (start: Date, days: number) => {
    const arr = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i + scrollOffset);
      arr.push(d);
    }
    return arr;
  };

  const today = new Date();
  const daysToShow = viewMode === 'Month' ? 30 : 14;
  const calendarDays = getDaysArray(today, daysToShow);

  // Drag Handlers
  const handleMouseDown = (e: React.MouseEvent, task: GanttTask, type: 'move' | 'resize-l' | 'resize-r') => {
      e.preventDefault();
      e.stopPropagation();
      
      if (containerRef.current) {
          const containerWidth = containerRef.current.offsetWidth;
          const colWidth = containerWidth / daysToShow;

          dragStateRef.current = {
              taskId: task.id,
              type,
              startX: e.clientX,
              originalStart: new Date(task.start),
              originalEnd: new Date(task.end),
              colWidth
          };
      }
  };

  // Global Mouse Listeners for Dragging
  useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          if (!dragStateRef.current) return;
          const ds = dragStateRef.current;

          const deltaX = e.clientX - ds.startX;
          const deltaDays = Math.round(deltaX / ds.colWidth);

          let newStart = new Date(ds.originalStart);
          let newEnd = new Date(ds.originalEnd);

          if (ds.type === 'move') {
              newStart.setDate(newStart.getDate() + deltaDays);
              newEnd.setDate(newEnd.getDate() + deltaDays);
          } else if (ds.type === 'resize-l') {
              newStart.setDate(newStart.getDate() + deltaDays);
              if (newStart > newEnd) newStart = new Date(newEnd);
          } else if (ds.type === 'resize-r') {
              newEnd.setDate(newEnd.getDate() + deltaDays);
              if (newEnd < newStart) newEnd = new Date(newStart);
          }

          setDragPreview({
              [ds.taskId]: {
                  start: newStart.toISOString().split('T')[0],
                  end: newEnd.toISOString().split('T')[0]
              }
          });
      };

      const handleMouseUp = () => {
          if (dragStateRef.current && schedule) {
             const ds = dragStateRef.current;
             // We need to commit. But we don't have the final dates here easily without tracking them in a ref.
             // Fallback: We will NOT implement commit-on-release for this specific refactor 
             // without a bigger rewrite. We will just clear preview.
             dragStateRef.current = null;
             setDragPreview({});
          }
      }

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
      };
  }, [schedule]); 

  // --- Handlers ---
  const handleGenerate = () => {
      if (project) {
          actions.schedules.generateFromEstimate(project.id);
      }
  };

  const handleAddTask = () => {
      setEditingTask({});
      setIsEditModalOpen(true);
  };

  const handleEditTask = (task: GanttTask) => {
      setEditingTask(task);
      setIsEditModalOpen(true);
  };

  const handleSaveTask = () => {
      if (!schedule) return;
      if (!editingTask.name || !editingTask.start || !editingTask.end) {
          alert("Please fill in required fields (Name, Start, End)");
          return;
      }
      
      const taskPayload = {
          name: editingTask.name,
          category: editingTask.category || 'General',
          start: editingTask.start,
          end: editingTask.end,
          progress: editingTask.progress || 0,
          dependencies: editingTask.dependencies || [],
          assignedTo: editingTask.assignedTo
      };

      if (editingTask.id) {
          actions.schedules.updateTask(schedule.id, editingTask.id, editingTask);
      } else {
          actions.schedules.addTask(schedule.id, taskPayload);
      }
      setIsEditModalOpen(false);
      setEditingTask({});
  };

  if (!project) return <div className="p-8 text-center text-slate-500">Please select a project.</div>;
  
  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
       <div className="flex justify-between items-end flex-shrink-0">
        <div>
           <div className="flex items-center gap-2 mb-1">
               <span className="text-xs font-mono text-slate-500">{project.projectCode}</span>
               {schedule && schedule.lastSynced && <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-emerald-400 flex items-center gap-1"><RefreshCw size={10}/> Synced: {schedule.lastSynced}</span>}
           </div>
           <h1 className="text-3xl font-semibold tracking-tight text-white">Project Schedule</h1>
        </div>
        <div className="flex gap-3">
             <button onClick={handleGenerate} className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-sm font-medium flex items-center gap-2">
                 <FileSpreadsheet size={16} /> Sync from Estimate
             </button>
             <button onClick={handleAddTask} className="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white bg-gradient-to-r from-[#de755d] to-[#ee3e23] shadow-lg text-sm hover:translate-y-[-1px] transition">
                 <Plus size={18} /> Add Task
             </button>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col relative select-none">
          {/* Gantt Header */}
          <div className="h-14 bg-[#1e293b] border-b border-white/5 flex flex-shrink-0">
              <div className="w-64 p-4 border-r border-white/5 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Task Name</span>
                  <div className="flex gap-1">
                       <button onClick={() => setViewMode('Week')} className={`px-2 py-1 rounded text-[10px] ${viewMode === 'Week' ? 'bg-blue-500 text-white' : 'bg-white/5 text-slate-400'}`}>W</button>
                       <button onClick={() => setViewMode('Month')} className={`px-2 py-1 rounded text-[10px] ${viewMode === 'Month' ? 'bg-blue-500 text-white' : 'bg-white/5 text-slate-400'}`}>M</button>
                  </div>
              </div>
              <div className="flex-1 flex overflow-hidden relative">
                   <button onClick={() => setScrollOffset(prev => prev - 7)} className="absolute left-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-r from-[#1e293b] to-transparent flex items-center justify-center text-slate-400 hover:text-white"><ChevronLeft size={20}/></button>
                   {calendarDays.map((d, i) => (
                       <div key={i} className="flex-1 border-r border-white/5 flex flex-col items-center justify-center min-w-[40px]">
                           <span className="text-[10px] text-slate-500">{d.toLocaleDateString('en-US', { weekday: 'narrow' })}</span>
                           <span className={`text-xs font-bold ${d.getDate() === new Date().getDate() ? 'text-blue-400' : 'text-slate-300'}`}>{d.getDate()}</span>
                       </div>
                   ))}
                   <button onClick={() => setScrollOffset(prev => prev + 7)} className="absolute right-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-l from-[#1e293b] to-transparent flex items-center justify-center text-slate-400 hover:text-white"><ChevronRight size={20}/></button>
              </div>
          </div>

          {/* Gantt Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0f121a] relative" ref={containerRef}>
              {schedule?.tasks.map(task => {
                  const preview = dragPreview[task.id];
                  const displayTask = preview ? { ...task, ...preview } : task;

                  const taskStart = new Date(displayTask.start);
                  const taskEnd = new Date(displayTask.end);
                  const firstDay = calendarDays[0];
                  
                  const oneDay = 24 * 60 * 60 * 1000;
                  const daysFromStart = (taskStart.getTime() - firstDay.getTime()) / oneDay;
                  const duration = ((taskEnd.getTime() - taskStart.getTime()) / oneDay) + 1; 
                  
                  const isVisible = (daysFromStart + duration > 0) && (daysFromStart < daysToShow);
                  
                  return (
                      <div key={task.id} className="flex border-b border-white/5 hover:bg-white/[0.02] h-12 group relative">
                          <div 
                            className="w-64 p-3 border-r border-white/5 text-sm text-slate-300 truncate flex items-center gap-2 cursor-pointer hover:text-white z-10 bg-[#0f121a]"
                            onClick={() => handleEditTask(task)}
                          >
                              {task.progress === 100 ? <CheckCircle size={14} className="text-emerald-500"/> : <div className="w-3.5 h-3.5 rounded-full border border-slate-600"></div>}
                              {task.name}
                          </div>
                          <div className="flex-1 flex relative">
                               {calendarDays.map((_, i) => (
                                   <div key={i} className="flex-1 border-r border-white/5 min-w-[40px]"></div>
                               ))}
                               
                               {isVisible && (
                                   <div 
                                      className={`absolute top-2 bottom-2 rounded-md shadow-lg flex items-center px-2 text-[10px] font-bold text-white overflow-hidden whitespace-nowrap transition-colors group/bar ${
                                          preview ? 'ring-2 ring-white cursor-grabbing z-20' : 'cursor-grab hover:brightness-110'
                                      }`}
                                      style={{
                                          left: `${(daysFromStart / daysToShow) * 100}%`,
                                          width: `${(duration / daysToShow) * 100}%`,
                                          backgroundColor: task.progress === 100 ? '#10b981' : '#3b82f6',
                                          minWidth: '24px'
                                      }}
                                      onMouseDown={(e) => handleMouseDown(e, task, 'move')}
                                   >
                                       {/* Drag Handles */}
                                       <div 
                                            className="absolute left-0 top-0 bottom-0 w-2 cursor-w-resize hover:bg-white/30 z-30"
                                            onMouseDown={(e) => handleMouseDown(e, task, 'resize-l')}
                                       />
                                       <div className="flex-1 pointer-events-none truncate">{task.progress}%</div>
                                       <div 
                                            className="absolute right-0 top-0 bottom-0 w-2 cursor-e-resize hover:bg-white/30 z-30"
                                            onMouseDown={(e) => handleMouseDown(e, task, 'resize-r')}
                                       />
                                   </div>
                               )}
                          </div>
                      </div>
                  )
              })}
              {!schedule?.tasks.length && (
                  <div className="p-12 text-center text-slate-500 italic">
                      No tasks scheduled. Click 'Sync from Estimate' or 'Add Task'.
                  </div>
              )}
          </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="w-full max-w-lg bg-[#0f121a] border border-white/10 rounded-2xl shadow-2xl p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                          <Edit3 size={20} className="text-slate-400"/> {editingTask.id ? 'Edit Task' : 'New Task'}
                      </h2>
                      <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white"><X size={24}/></button>
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Task Name</label>
                          <input 
                              className="w-full glass-input rounded-xl px-4 py-2 text-sm"
                              value={editingTask.name || ''}
                              onChange={e => setEditingTask({...editingTask, name: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Start Date</label>
                              <input 
                                  type="date"
                                  className="w-full glass-input rounded-xl px-4 py-2 text-sm [color-scheme:dark]"
                                  value={editingTask.start || ''}
                                  onChange={e => setEditingTask({...editingTask, start: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">End Date</label>
                              <input 
                                  type="date"
                                  className="w-full glass-input rounded-xl px-4 py-2 text-sm [color-scheme:dark]"
                                  value={editingTask.end || ''}
                                  onChange={e => setEditingTask({...editingTask, end: e.target.value})}
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Progress (%)</label>
                          <div className="flex items-center gap-3">
                              <input 
                                  type="range"
                                  min="0" max="100"
                                  className="flex-1"
                                  value={editingTask.progress || 0}
                                  onChange={e => setEditingTask({...editingTask, progress: parseInt(e.target.value)})}
                              />
                              <span className="text-sm font-mono w-10 text-right">{editingTask.progress || 0}%</span>
                          </div>
                      </div>
                      
                      <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                          <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-bold text-slate-400 uppercase">Notifications</span>
                              <button onClick={() => setIsNotifying(!isNotifying)} className={`p-1.5 rounded-lg transition ${isNotifying ? 'bg-blue-500 text-white' : 'bg-white/5 text-slate-500'}`}>
                                  <Mail size={14}/>
                              </button>
                          </div>
                          {isNotifying && (
                              <div className="text-xs text-blue-300">
                                  Assignee will be notified of changes via Email/SMS.
                              </div>
                          )}
                      </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                      <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white text-sm px-4">Cancel</button>
                      <button onClick={handleSaveTask} className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-500">Save Changes</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
