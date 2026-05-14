export type ProjectStatus = 'active' | 'cooling' | 'risk' | 'lost' | 'completed' | 'paused';
export type StageStatus = 'pending' | 'in_progress' | 'completed' | 'blocked';
export type DocumentType = 'contract' | 'technical' | 'report' | 'photo' | 'other';
export type CallStatus = 'scheduled' | 'completed' | 'cancelled';
export type CostStatus = 'pending' | 'approved' | 'paid';
export type CostCategory = 'material' | 'labor' | 'equipment' | 'subcontract' | 'other';
export type TimelineEntryType = 'update' | 'stage_change' | 'document' | 'call' | 'checklist';
export type UserStatus = 'invited' | 'active' | 'suspended' | 'revoked';
export type PortalRole = 'contato_principal' | 'acompanhante' | 'aprovador' | 'observador';
export type AccountType = 'client' | 'internal';

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  companyId: string;
  projectIds: string[];
  portalRole: PortalRole;
  accountType: AccountType;
  status: UserStatus;
  invitedAt: string;
  activatedAt?: string;
  lastAccessAt?: string;
  
}

export type ManagedUserStatus = 'invited' | 'active' | 'banned';

export interface ManagedUserClient {
  clientId: string;
  company: string;
  portalRole: string;
}

export interface ManagedUser {
  id: string;
  email: string;
  fullName: string;
  title: string;
  phone: string;
  avatarUrl: string | null;
  accountType: AccountType;
  portalRole: PortalRole;
  clientId: string | null;
  company: string | null;
  createdAt: string;
  lastSignInAt: string | null;
  emailConfirmedAt: string | null;
  isBanned: boolean;
  onboardingCompleted: boolean;
  clients: ManagedUserClient[];
  status: ManagedUserStatus;
}

export interface TimelineEntry {
  id: string;
  projectId: string;
  type: TimelineEntryType;
  title: string;
  content: string;
  createdAt: string;
  authorId: string;
  isClientVisible: boolean;
  metadata?: {
    updateId?: string;
    stageId?: string;
    documentType?: DocumentType;
    callStatus?: CallStatus;
    callDuration?: number;
    attendees?: string[];
    fileSize?: string;
    checklistLabel?: string;
    stageName?: string;
  };
}

export interface Client {
  id: string;
  name: string;
  company: string;
  cnpj?: string;
  email: string;
  phone?: string;
  logoUrl?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar?: string;
  phone?: string;
}

export interface Project {
  id: string;
  name: string;
  clientId: string;
  status: ProjectStatus;
  currentStageId: string;
  startDate: string;
  deadline: string;
  budget: number;
  spent: number;
  description: string;
  address?: string;
  cep?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
  latitude?: number;
  longitude?: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  completedAt?: string;
}

export interface Stage {
  id: string;
  projectId: string;
  name: string;
  order: number;
  status: StageStatus;
  leaderId: string;
  memberIds: string[];
  startDate: string;
  endDate: string;
  progress: number;
  checklist?: ChecklistItem[];
}

export interface Update {
  id: string;
  projectId: string;
  stageId?: string;
  title: string;
  content: string;
  createdAt: string;
  authorId: string;
  isClientVisible: boolean;
}

export interface Comment {
  id: string;
  updateId: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  name: string;
  type: DocumentType;
  url: string;
  size?: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface Call {
  id: string;
  projectId: string;
  title: string;
  date: string;
  duration?: number;
  notes?: string;
  status: CallStatus;
  attendees: string[];
}

export interface Cost {
  id: string;
  projectId: string;
  stageId?: string;
  description: string;
  amount: number;
  category: CostCategory;
  date: string;
  status: CostStatus;
  vendor?: string;
  invoice?: string;
}
