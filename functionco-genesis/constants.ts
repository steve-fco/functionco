

import { CompanyId, CompanyConfig, AppState } from './types';

export const COMPANY_CONFIGS: Record<string, CompanyConfig> = {
  [CompanyId.ALL]: { id: CompanyId.ALL, name: 'Functionco Group', color: 'gray', icon: '🏢', hex: '#64748b' },
  [CompanyId.FITOUTS]: { id: CompanyId.FITOUTS, name: 'Function Fitouts', color: 'blue', icon: '🏢', hex: '#3b82f6' },
  [CompanyId.HOMES]: { id: CompanyId.HOMES, name: 'Function Homes', color: 'emerald', icon: '🏠', hex: '#10b981' },
  [CompanyId.JOINERY]: { id: CompanyId.JOINERY, name: 'Function Joinery', color: 'amber', icon: '🪚', hex: '#f59e0b' },
};

export const MOCK_PROJECTS = [
  { id: 'PRJ-101', projectCode: 'J1035', name: 'Downtown Office Reno', status: 'Active', lead: 'Sarah Jenkins', goLive: '2023-12-01', cmpny: CompanyId.FITOUTS, budget: 150000, location: '123 Main St', client: 'Acme Corp', startDate: '2023-10-01', endDate: '2023-12-15', description: 'Complete office fitout level 4.', googleSheetUrl: '', driveFolderUrl: '' },
  { id: 'PRJ-102', projectCode: 'H2055', name: 'Lakeside Villa', status: 'Active', lead: 'Mike Ross', goLive: '2024-02-01', cmpny: CompanyId.HOMES, budget: 450000, location: '45 Lake Rd', client: 'John Smith', startDate: '2023-09-15', endDate: '2024-03-01', description: 'New build residential.', googleSheetUrl: '', driveFolderUrl: '' },
  { id: 'PRJ-103', projectCode: 'K3011', name: 'Boutique Kitchen', status: 'Estimating', lead: 'David Wood', goLive: '2023-11-15', cmpny: CompanyId.JOINERY, budget: 35000, location: '88 High St', client: 'Cafe Bloom', startDate: '2023-11-01', endDate: '2023-11-20', description: 'Custom joinery for cafe.', googleSheetUrl: '', driveFolderUrl: '' }
];

export const MOCK_TASKS = [
    { id: 'TSK-1', title: 'Permit Application', stage: 'Done', owner: 'Sarah Jenkins', due: '2023-10-05', cmpny: CompanyId.FITOUTS, projectId: 'PRJ-101' },
    { id: 'TSK-2', title: 'Site Measure', stage: 'In Progress', owner: 'Mike Ross', due: '2023-10-25', cmpny: CompanyId.HOMES, projectId: 'PRJ-102' }
];

export const MOCK_REPORTS = [
    { id: 'RPT-1', reportDate: '2023-10-20', workerCompany: 'Functionco', projectId: 'PRJ-101', site: 'Downtown Office', foreman: 'Mike Ross', startTime: '07:00', finishTime: '15:30', lunchStart: '12:00', lunchEnd: '12:30', billableHours: 8, weather: 'Sunny', notes: 'Framing complete.', photos: [], status: 'Submitted', cmpny: CompanyId.FITOUTS }
];

export const MOCK_MATERIALS = [
    { id: 'MAT-1', vendor: 'Bunnings', item: 'Timber Studs', status: 'Delivered', eta: '2023-10-15', cmpny: CompanyId.HOMES }
];

export const MOCK_CHANGE_ORDERS = [
    { chgId: 'CO-101', title: 'Extra Power Points', stats: 'Pending', prior: 'Medium', cstIm: 1200, tmImp: 1, description: 'Client requested 4 extra GPOs.', cmpny: CompanyId.FITOUTS, submittedBy: 'Sparky' }
];

export const MOCK_APPROVALS = [
    { id: 'APR-1', recordId: 'CO-101', decision: 'Pending', owner: 'Elena Executive', cmpny: CompanyId.FITOUTS }
];

export const MOCK_PHOTOS = [
    { id: 'PH-1', project: 'Downtown Office', tag: 'Framing', url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e', cmpny: CompanyId.FITOUTS }
];

export const MOCK_DOCS = [
    { id: 'DOC-1', name: 'Contract.pdf', docType: 'Contract', version: '1.0', fileLink: '#', cmpny: CompanyId.FITOUTS }
];

export const MOCK_USERS = [
  { id: 'USR-1', name: 'Elena Executive', role: 'Executive', discipline: 'Management', cmpny: CompanyId.ALL, email: 'elena@functionco.com', phone: '0400 111 222', hourlyRate: 150, notifications: { sms1Week: true, sms1Day: true, email1Week: true, email1Day: false } },
  { id: 'USR-2', name: 'Sarah Jenkins', role: 'Brand Lead', discipline: 'Project Mgmt', cmpny: CompanyId.FITOUTS, email: 'sarah@functionco.com', phone: '0400 333 444', hourlyRate: 120 },
  { id: 'USR-3', name: 'Mike Ross', role: 'Site Supervisor', discipline: 'Construction', cmpny: CompanyId.HOMES, email: 'mike@functionco.com', phone: '0400 555 666', hourlyRate: 95 },
  { id: 'USR-4', name: 'David Wood', role: 'Brand Lead', discipline: 'Joinery Specialist', cmpny: CompanyId.JOINERY, email: 'david@functionco.com', phone: '0400 777 888', hourlyRate: 110 },
  { id: 'USR-5', name: 'ABC Plumbing', role: 'Contractor', discipline: 'Plumbing', cmpny: CompanyId.HOMES, email: 'admin@abcplumbing.com.au', phone: '0499 000 111', hourlyRate: 85, notifications: { sms1Week: true, sms1Day: true, email1Week: true, email1Day: true } },
  { id: 'USR-6', name: 'Sparky Electrics', role: 'Contractor', discipline: 'Electrical', cmpny: CompanyId.FITOUTS, email: 'jobs@sparky.com', phone: '0499 222 333', hourlyRate: 90 },
];

export const MOCK_ALLOCATIONS = [
    { id: 'AL-1', userId: 'USR-3', projectId: 'PRJ-102', taskName: 'Site Supervision', startDate: '2023-10-24', endDate: '2023-10-28', status: 'Confirmed' },
    { id: 'AL-2', userId: 'USR-5', projectId: 'PRJ-102', taskName: 'Rough In', startDate: '2023-10-25', endDate: '2023-10-26', status: 'Scheduled' }
];

export const MOCK_LOGS = [
  { id: 'LOG-1', event: 'Project Created', actor: 'Sarah Jenkins', timestamp: '2023-10-01 09:00', cmpny: CompanyId.FITOUTS },
  { id: 'LOG-2', event: 'CO-83921 Approved', actor: 'Elena Executive', timestamp: '2023-10-20 14:30', cmpny: CompanyId.FITOUTS },
];

export const MOCK_CONTRACT_FORMS = [
  { 
    id: 'CF-001', 
    projectCode: 'PRJ-101', 
    projectId: 'Downtown Office Reno', 
    formType: 'RFI', 
    documentId: 'RFI-001',
    subject: 'Ceiling Height Clarification', 
    description: 'Discrepancy between arch and mech drawings regarding plenum space.', 
    status: 'Sent', 
    assignedTo: 'Sarah Jenkins', 
    issueDate: '2023-11-01',
    revision: 'A',
    issuedBy: 'Function Fitouts',
    googleSheetUrl: '#', 
    googleDocUrl: '#', 
    submissionLog: [{ timestamp: '2023-11-01 10:00', submittedBy: 'Jim B.', note: 'Initial submission' }], 
    cmpny: CompanyId.FITOUTS 
  },
  { 
    id: 'CF-002', 
    projectCode: 'PRJ-102', 
    projectId: 'Lakeside Villa', 
    formType: 'Variation', 
    documentId: 'VAR-003',
    subject: 'Additional Retaining Wall', 
    description: 'Client requested extension of wall by 5m.', 
    status: 'Pending', 
    assignedTo: 'Mike Ross', 
    issueDate: '2023-11-20',
    revision: 'B',
    issuedBy: 'Function Homes',
    googleSheetUrl: '#', 
    googleDocUrl: '#', 
    submissionLog: [], 
    cmpny: CompanyId.HOMES 
  }
];

export const MOCK_ESTIMATES = [
  {
    id: 'EST-102',
    projectId: 'PRJ-102',
    status: 'Accepted',
    cmpny: CompanyId.HOMES,
    totalExTax: 262170.80,
    totalMarkup: 0,
    totalTax: 26217.08,
    quoteTotal: 288387.88,
    categories: [
      {
        id: 'CAT-1',
        title: 'Preliminaries',
        items: [
          { id: 'ITM-1', description: 'Building permit and surveyor fees', type: 'Labour', qty: 1, uom: 'each', unitCost: 4500, markupPercent: 20, taxPercent: 10 },
          { id: 'ITM-2', description: 'Domestic Builders Insurance (VMIA)', type: 'Material', qty: 1, uom: 'each', unitCost: 9600, markupPercent: 20, taxPercent: 10 },
          { id: 'ITM-4', description: 'Temp Fencing', type: 'Equipment', qty: 52, uom: 'weeks', unitCost: 43, markupPercent: 20, taxPercent: 10 },
          { id: 'ITM-6', description: 'Site Labour - General', type: 'Labour', qty: 26, uom: 'weeks', unitCost: 2600, markupPercent: 20, taxPercent: 10 },
        ]
      },
      {
        id: 'CAT-2',
        title: 'Structure & Framing',
        items: [
            { 
                id: 'ITM-7', 
                description: 'Wall Framing - Ground Floor', 
                type: 'Assembly', 
                qty: 120, 
                uom: 'lm', 
                unitCost: 110.50, 
                markupPercent: 20, 
                taxPercent: 10,
                subItems: [
                    { id: 'SUB-1', description: '90x45 MGP10 Pine Stud', type: 'Material', qty: 2.5, uom: 'm', unitCost: 14.00 },
                    { id: 'SUB-2', description: 'Carpenter Labor', type: 'Labour', qty: 0.5, uom: 'hr', unitCost: 90.00 },
                    { id: 'SUB-3', description: 'Nails & Fixings', type: 'Material', qty: 1, uom: 'lot', unitCost: 30.50 } 
                ]
            }
        ]
      }
    ]
  }
];

export const MOCK_LEADS = [
    { id: 'LD-001', clientName: 'Nexus Corp', projectName: 'Office Expansion', stage: 'Proposal', value: 150000, probability: 60, owner: 'Sarah Jenkins', lastContact: '2 days ago', cmpny: CompanyId.FITOUTS },
    { id: 'LD-002', clientName: 'Green Valley Cafe', projectName: 'Fitout', stage: 'Negotiation', value: 80000, probability: 85, owner: 'Sarah Jenkins', lastContact: 'Yesterday', cmpny: CompanyId.FITOUTS },
    { id: 'LD-003', clientName: 'Mr. & Mrs. Chen', projectName: 'Toorak Reno', stage: 'Scoping', value: 550000, probability: 40, owner: 'Mike Ross', lastContact: '1 week ago', cmpny: CompanyId.HOMES },
    { id: 'LD-004', clientName: 'Boutique Hotel', projectName: 'Lobby Joinery', stage: 'Contacted', value: 30000, probability: 10, owner: 'David Wood', lastContact: 'Today', cmpny: CompanyId.JOINERY },
];

export const MOCK_POS = [
    { id: 'PO-1021', poNumber: 'PO-2024-055', projectId: 'PRJ-101', supplier: 'Global Steel', description: 'Structural Steel Columns', status: 'Fully Received', totalAmount: 12500, deliveryDate: '2023-10-10', cmpny: CompanyId.FITOUTS },
    { id: 'PO-1022', poNumber: 'PO-2024-056', projectId: 'PRJ-102', supplier: 'Bunnings Trade', description: 'Timber Framing Pack', status: 'Sent', totalAmount: 4500, deliveryDate: '2023-11-15', cmpny: CompanyId.HOMES },
    { id: 'PO-1023', poNumber: 'PO-2024-057', projectId: 'PRJ-103', supplier: 'Hafele', description: 'Cabinet Hardware', status: 'Draft', totalAmount: 1200, deliveryDate: 'TBD', cmpny: CompanyId.JOINERY },
];

export const MOCK_SCHEDULES = [
    {
        id: 'SCH-102',
        projectId: 'PRJ-102',
        cmpny: CompanyId.HOMES,
        googleSheetUrl: 'https://docs.google.com/spreadsheets/d/mock-gantt-102',
        lastSynced: '2023-10-24 10:00',
        tasks: [
            { id: 'GT-1', name: 'Site Establishment', category: 'Preliminaries', start: '2023-11-01', end: '2023-11-05', progress: 0, dependencies: [] },
            { id: 'GT-2', name: 'Demolition', category: 'Demolition', start: '2023-11-06', end: '2023-11-15', progress: 0, dependencies: ['GT-1'] },
            { id: 'GT-3', name: 'Substructure / Slab', category: 'Substructure', start: '2023-11-16', end: '2023-12-01', progress: 0, dependencies: ['GT-2'] },
            { id: 'GT-4', name: 'Wall Framing', category: 'Structure', start: '2023-12-02', end: '2023-12-20', progress: 0, dependencies: ['GT-3'] }
        ]
    }
];

export const INITIAL_STATE: AppState = {
  projects: MOCK_PROJECTS as any,
  dailyReports: MOCK_REPORTS as any,
  tasks: MOCK_TASKS as any,
  materials: MOCK_MATERIALS as any,
  changeOrders: MOCK_CHANGE_ORDERS as any,
  approvals: MOCK_APPROVALS as any,
  photos: MOCK_PHOTOS as any,
  documents: MOCK_DOCS as any,
  users: MOCK_USERS as any,
  allocations: MOCK_ALLOCATIONS as any,
  auditLogs: MOCK_LOGS as any,
  contractForms: MOCK_CONTRACT_FORMS as any,
  estimates: MOCK_ESTIMATES as any,
  leads: MOCK_LEADS as any,
  purchaseOrders: MOCK_POS as any,
  schedules: MOCK_SCHEDULES as any,
};