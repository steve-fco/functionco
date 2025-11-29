

export enum CompanyId {
  FITOUTS = 'fitouts',
  HOMES = 'homes',
  JOINERY = 'joinery',
  ALL = 'all',
}

export type CompanyColor = 'blue' | 'emerald' | 'amber' | 'gray';

export interface CompanyConfig {
  id: CompanyId;
  name: string;
  color: CompanyColor;
  icon: string;
  hex: string;
}

// 1. Projects
export interface Project {
  id: string;
  projectCode: string; // New: J1035
  name: string;
  status: 'Discovery' | 'Estimating' | 'Active' | 'Closed';
  lead: string;
  goLive: string;
  cmpny: CompanyId;
  budget: number;
  location?: string;    // New
  client?: string;      // New
  startDate?: string;   // New
  endDate?: string;     // New
  description?: string; // New
  googleSheetUrl?: string; 
  driveFolderUrl?: string; 
}

// 2. Daily Reports
export interface DailyReport {
  id: string;
  reportDate: string;
  workerCompany: string;
  projectId: string;
  site: string;
  foreman: string;
  startTime: string;
  finishTime: string;
  lunchStart: string;
  lunchEnd: string;
  billableHours: number;
  weather: 'Sunny' | 'Rain' | 'Cloudy' | 'Storm';
  notes: string;
  photos: string[];
  status?: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
  cmpny: CompanyId;
}

// 3. Tasks
export interface Task {
  id: string;
  title: string;
  stage: 'Backlog' | 'In Progress' | 'QC' | 'Done';
  owner: string;
  due: string;
  cmpny: CompanyId;
  projectId: string;
}

// 4. Materials (Now Legacy - transitioning to POs)
export interface Material {
  id: string;
  vendor: string;
  item: string;
  status: 'Ordered' | 'Shipped' | 'Delivered' | 'Delayed';
  eta: string;
  cmpny: CompanyId;
}

// 5. ChangeDesk (Change Orders)
export interface ChangeOrder {
  chgId: string;
  title: string;
  stats: 'Draft' | 'Pending' | 'Approved' | 'Rejected';
  prior: 'Low' | 'Medium' | 'High' | 'Critical';
  cstIm: number;
  tmImp: number;
  description: string;
  cmpny: CompanyId;
  submittedBy: string;
}

// 6. Approvals
export interface Approval {
  id: string;
  recordId: string;
  decision: 'Pending' | 'Approved' | 'Rejected';
  owner: string;
  cmpny: CompanyId;
}

// 7. Photo Album
export interface Photo {
  id: string;
  project: string;
  tag: string;
  url: string;
  cmpny: CompanyId;
}

// 8. Documents
export interface Document {
  id: string;
  name: string;
  docType: 'Contract' | 'Blueprint' | 'Permit' | 'Invoice';
  version: string;
  fileLink: string;
  cmpny: CompanyId;
}

// 9. Users & Resources
export interface UserProfile {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role: 'staff' | 'subcontractor';
    company?: string;
    googleToken?: string; // OAuth Access Token
}

export interface User {
  id: string;
  name: string;
  role: 'Executive' | 'Brand Lead' | 'Site Supervisor' | 'Commercial Manager' | 'Contractor';
  discipline: string;
  cmpny: CompanyId;
  company?: string;
  email?: string;
  phone?: string;
  status?: 'Active' | 'Pending' | 'Inactive';
  address?: string;
  abn?: string;
  emergencyContact?: { name: string, phone: string };
  assignedProjectIds?: string[];
  hourlyRate?: number; // New: Contractor Rate
  notifications?: {
      sms1Week: boolean;
      sms1Day: boolean;
      email1Week: boolean;
      email1Day: boolean;
  };
}

export interface Allocation {
    id: string;
    userId: string;
    projectId: string;
    taskName: string;
    startDate: string;
    endDate: string;
    status: 'Scheduled' | 'Confirmed' | 'Complete';
}

// 10. Audit Logs
export interface AuditLog {
  id: string;
  event: string;
  actor: string;
  timestamp: string;
  cmpny: CompanyId;
}

// 11. Contract Forms Register
export interface ContractForm {
  id: string;
  projectCode: string;
  projectId: string;
  formType: 'RFI' | 'NOD' | 'EOT' | 'Variation' | 'Claim' | 'Invoice' | 'Contractor Notice' | 'Architect Notice' | 'Programme';
  documentId: string;
  subject: string;
  description?: string;
  status: 'Draft' | 'Sent' | 'Received' | 'Actioned' | 'Pending' | 'Approved' | 'Rejected';
  assignedTo?: string;
  issueDate: string;
  revision: string;
  issuedBy: string;
  documentLink?: string;
  googleSheetUrl?: string;
  googleDocUrl?: string;
  submissionLog: { timestamp: string; submittedBy: string; note: string }[];
  cmpny: CompanyId;
}

// 12. Estimating
export interface EstimateSubItem {
  id: string;
  description: string;
  type: 'Material' | 'Labour' | 'Subcontract' | 'Equipment';
  qty: number;
  uom: string;
  unitCost: number;
}

export interface EstimateItem {
  id: string;
  description: string;
  type: 'Material' | 'Labour' | 'Subcontract' | 'Equipment' | 'Assembly';
  qty: number;
  uom: string;
  unitCost: number;
  markupPercent: number;
  taxPercent: number; 
  subItems?: EstimateSubItem[]; 
}

export interface EstimateCategory {
  id: string;
  title: string;
  items: EstimateItem[];
}

export interface Estimate {
  id: string;
  projectId: string;
  status: 'Draft' | 'Review' | 'Approved' | 'Accepted';
  totalExTax: number;
  totalMarkup: number;
  totalTax: number;
  quoteTotal: number;
  categories: EstimateCategory[];
  cmpny: CompanyId;
}

// 13. Sales & Lead Management (New)
export interface Lead {
    id: string;
    clientName: string;
    projectName: string;
    stage: 'New' | 'Contacted' | 'Scoping' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';
    value: number;
    probability: number; // 0-100
    owner: string;
    lastContact: string;
    cmpny: CompanyId;
}

// 14. Purchase Orders (New)
export interface PurchaseOrder {
    id: string;
    poNumber: string; // PO-2023-001
    projectId: string;
    supplier: string;
    description: string;
    status: 'Draft' | 'Sent' | 'Partially Received' | 'Fully Received' | 'Invoiced';
    totalAmount: number;
    deliveryDate: string;
    cmpny: CompanyId;
}

// 15. Gantt Schedule (New)
export interface GanttTask {
    id: string;
    name: string;
    category: string; // Groups tasks visually
    start: string; // ISO Date
    end: string; // ISO Date
    progress: number; // 0-100
    dependencies: string[]; // IDs of tasks that must finish before this starts
    assignedTo?: string; // User Name or ID
    linkedTaskId?: string; // To link back to the main Task board
    linkedAllocationId?: string; // To link to Resource Schedule
}

export interface ProjectSchedule {
    id: string;
    projectId: string;
    cmpny: CompanyId;
    googleSheetUrl?: string;
    lastSynced?: string;
    tasks: GanttTask[];
}

export interface AppState {
  projects: Project[];
  dailyReports: DailyReport[];
  tasks: Task[];
  materials: Material[];
  changeOrders: ChangeOrder[];
  approvals: Approval[];
  photos: Photo[];
  documents: Document[];
  users: User[];
  allocations: Allocation[]; // New
  auditLogs: AuditLog[];
  contractForms: ContractForm[];
  estimates: Estimate[];
  leads: Lead[]; 
  purchaseOrders: PurchaseOrder[];
  schedules: ProjectSchedule[]; 
}