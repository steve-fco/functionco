import React from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { Activity, AlertTriangle, DollarSign, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

export const Dashboard: React.FC = () => {
  const { filterByCompany, getConfig } = useCompany();
  const { state } = useData();
  const config = getConfig();

  // Filter Data
  const projects = filterByCompany(state.projects);
  const changeOrders = filterByCompany(state.changeOrders);
  const tasks = filterByCompany(state.tasks);

  // --- KPI Calculations ---
  const activeProjects = projects.filter(p => p.status === 'Active').length;
  const coTotal = changeOrders.length;
  const coPending = changeOrders.filter(co => co.stats === 'Pending').length;
  const coApproved = changeOrders.filter(co => co.stats === 'Approved').length;
  const coRejected = changeOrders.filter(co => co.stats === 'Rejected').length;
  const costImpact = changeOrders.reduce((acc, co) => acc + (co.stats === 'Approved' ? co.cstIm : 0), 0);
  const timeImpact = changeOrders.reduce((acc, co) => acc + (co.stats === 'Approved' ? co.tmImp : 0), 0);
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.stage === 'Done').length;
  const throughput = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Chart Data
  const projectsByStatus = [
    { name: 'Discovery', value: projects.filter(p => p.status === 'Discovery').length },
    { name: 'Estimating', value: projects.filter(p => p.status === 'Estimating').length },
    { name: 'Active', value: projects.filter(p => p.status === 'Active').length },
    { name: 'Closed', value: projects.filter(p => p.status === 'Closed').length },
  ];

  const coStatusData = [
    { name: 'Draft', value: changeOrders.filter(co => co.stats === 'Draft').length, color: '#94a3b8' },
    { name: 'Pending', value: coPending, color: '#f59e0b' },
    { name: 'Approved', value: coApproved, color: '#10b981' },
    { name: 'Rejected', value: coRejected, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <div>
           <h1 className="text-3xl font-semibold tracking-tight text-white">Operational Dashboard</h1>
           <p className="text-slate-400 mt-1">Real-time KPIs for {config.name}</p>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard 
            title="Active Projects" 
            value={activeProjects} 
            icon={<Activity size={20} />} 
            subValue={`${projects.length} Total in Pipeline`}
            color="blue"
        />
        <KpiCard 
            title="Pending Changes" 
            value={coPending} 
            icon={<AlertTriangle size={20} />} 
            subValue={`${coTotal} Total Requests`}
            color="amber"
            alert={coPending > 0}
        />
        <KpiCard 
            title="Net Cost Impact" 
            value={`$${costImpact.toLocaleString()}`} 
            icon={<DollarSign size={20} />} 
            subValue={`+${timeImpact} Days Schedule Drift`}
            color="red"
        />
         <KpiCard 
            title="Task Completion" 
            value={`${throughput}%`} 
            icon={<CheckCircle size={20} />} 
            subValue={`${doneTasks} / ${totalTasks} Tasks Done`}
            color="emerald"
        />
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Pipeline */}
        <div className="glass-card p-6 rounded-2xl lg:col-span-2">
            <h3 className="font-semibold mb-6 text-slate-200">Project Pipeline Volume</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={projectsByStatus}>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                            cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                            contentStyle={{background: '#1e293b', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: 'white'}} 
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {projectsByStatus.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={config.hex} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Change Order Breakdown */}
        <div className="glass-card p-6 rounded-2xl">
            <h3 className="font-semibold mb-6 text-slate-200">Change Order Status</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                         <Tooltip contentStyle={{background: '#1e293b', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: 'white'}} />
                         <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                        <Pie
                            data={coStatusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {coStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

const KpiCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    subValue: string;
    color: string;
    alert?: boolean;
}> = ({ title, value, icon, subValue, color, alert }) => {
    return (
        <div className={`glass-card p-5 rounded-2xl relative overflow-hidden group hover:bg-white/10 transition-colors ${alert ? 'ring-1 ring-amber-500/50' : ''}`}>
            {alert && <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-amber-500 m-3 animate-pulse" />}
            <div className="flex justify-between items-start mb-3">
                <div className="text-slate-400 text-xs uppercase tracking-wider font-bold">{title}</div>
                <div className={`p-2 rounded-lg bg-${color}-500/10 text-${color}-400`}>
                    {icon}
                </div>
            </div>
            <div className="text-3xl font-bold text-white mb-1 tracking-tight group-hover:scale-105 transition-transform origin-left">{value}</div>
            <div className="text-xs text-slate-500">
                {subValue}
            </div>
        </div>
    )
}