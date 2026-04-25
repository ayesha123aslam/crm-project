export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  department?: string;
  joinDate?: string;
}

export interface Lead {
  id: string;
  supabaseId?: string;
  name: string;
  email: string;
  phone: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'converted';
  assignedAgent?: string;
  createdAt: string;
  value?: number;
}

export interface Customer {
  id: string;
  supabaseId?: string;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  totalValue: number;
  status: 'active' | 'inactive';
  createdAt: string;
  paymentStatus?: 'unpaid' | 'partial' | 'paid';
  amountPaid?: number;
  ownerId?: string;
  ownerName?: string;
}

export interface Conversation {
  id: string;
  supabaseId?: string;
  contactName: string;
  contactEmail?: string;
  contactPhone?: string;
  agentName: string;
  agentId: string;
  duration: number;
  timestamp: string;
  type: 'inbound' | 'outbound';
  status: 'completed' | 'ongoing';
  notes?: string;
}

export interface PerformanceMetric {
  label: string;
  value: number;
  change?: number;
  changeType?: 'increase' | 'decrease';
}

export interface RevenueData {
  date: string;
  revenue: number;
  conversions: number;
}

export interface LeadsData {
  date: string;
  leads: number;
  converted: number;
}
