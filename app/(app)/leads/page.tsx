'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserAvatar } from '@/components/user-avatar';
import { LeadDetailsModal } from '@/components/modals/lead-details-modal';
import { DashboardHeader } from '@/components/dashboard-header';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Search, Filter, Plus, Trash2, Pencil } from 'lucide-react';
import { type Lead } from '@/lib/types';
import { getStoredLeads, setStoredLeads, getStoredCustomers, setStoredCustomers } from '@/lib/storage';
import type { Customer, User } from '@/lib/types';
import { supabase } from '@/lib/supabaseClient';

const statusColors = {
  new: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200',
  contacted: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200',
  qualified: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200',
  proposal: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200',
  converted: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200',
};

export default function LeadsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [formData, setFormData] = useState<Partial<Lead>>({
    name: '',
    email: '',
    phone: '',
    status: 'new',
    value: undefined,
  });

  useEffect(() => {
    const load = async () => {
      const currentUserJson = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
      const parsedCurrentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
      setCurrentUser(parsedCurrentUser);

      let sourceLeads = getStoredLeads();

      try {
        const { data, error } = await supabase
          .from('crm_leads')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          sourceLeads = data.map((l: any) => ({
            id: l.id,
            supabaseId: l.id,
            name: l.name,
            email: l.email ?? '',
            phone: l.phone,
            status: l.status,
            assignedAgent: l.assigned_agent ?? undefined,
            createdAt: l.created_at,
            value: l.value ?? undefined,
          }));
          setStoredLeads(sourceLeads);
        }
      } catch (supabaseLoadError) {
        console.warn('Supabase load leads failed, using local leads.', supabaseLoadError);
      }

      const storedCustomers = getStoredCustomers();
      const movableStatuses: Lead['status'][] = ['contacted', 'qualified', 'proposal', 'converted'];
      const customerIds = new Set(storedCustomers.map((c) => c.id));

      const leadsToKeep: Lead[] = [];
      const customersToAdd: Customer[] = [];

      for (const lead of sourceLeads) {
        if (!movableStatuses.includes(lead.status)) {
          leadsToKeep.push(lead);
          continue;
        }

        const ownerId = parsedCurrentUser?.id;
        const ownerName = lead.assignedAgent ?? parsedCurrentUser?.name;
        const customerId = `c-${lead.id}`;

        if (!customerIds.has(customerId)) {
          customerIds.add(customerId);
          customersToAdd.push({
            id: customerId,
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            companyName: lead.name,
            totalValue: lead.value ?? 0,
            status: 'active',
            createdAt: lead.createdAt,
            paymentStatus: 'unpaid',
            amountPaid: 0,
            ownerId,
            ownerName,
          });
        }

        await supabase.from('crm_customers').insert({
          name: lead.name,
          email: lead.email || `${lead.phone}@migrated.local`,
          phone: lead.phone,
          company_name: lead.name,
          total_value: lead.value ?? 0,
          status: 'active',
          created_at: new Date(lead.createdAt).toISOString(),
          payment_status: 'unpaid',
          amount_paid: 0,
        });

        if (lead.supabaseId) {
          await supabase.from('crm_leads').delete().eq('id', lead.supabaseId);
        }
      }

      if (customersToAdd.length > 0) {
        setStoredCustomers([...storedCustomers, ...customersToAdd]);
      }
      if (leadsToKeep.length !== sourceLeads.length) {
        setStoredLeads(leadsToKeep);
      }

      setLeads(leadsToKeep);
    };

    void load();
  }, []);

  const visibleLeads = leads.filter((lead) => {
    if (!currentUser || currentUser.role === 'admin') return true;
    return lead.assignedAgent === currentUser.name;
  });

  const filteredLeads = visibleLeads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleFormChange = (field: keyof Lead, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]:
        field === 'value'
          ? (value === '' ? undefined : Number(value))
          : value,
    }));
  };

  const resetForm = () => {
    setEditingLead(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      status: 'new',
      value: undefined,
    });
  };

  const persistLeads = (next: Lead[]) => {
    setLeads(next);
    setStoredLeads(next);
  };

  const upsertCustomerFromLead = (lead: Lead) => {
    const customerId = `c-${lead.id}`;
    const customers = getStoredCustomers();
    const existing = customers.find((c) => c.id === customerId);
    const ownerId = currentUser?.id;
    const ownerName = lead.assignedAgent ?? currentUser?.name;

    if (existing) {
      const updatedCustomers = customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              name: lead.name,
              email: lead.email,
              phone: lead.phone,
              companyName: lead.name,
              totalValue: lead.value ?? c.totalValue,
              ownerId: c.ownerId ?? ownerId,
              ownerName: c.ownerName ?? ownerName,
            }
          : c
      );
      setStoredCustomers(updatedCustomers);
      return;
    }

    const newCustomer: Customer = {
      id: customerId,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      companyName: lead.name,
      totalValue: lead.value ?? 0,
      status: 'active',
      createdAt: lead.createdAt,
      paymentStatus: 'unpaid',
      amountPaid: 0,
      ownerId,
      ownerName,
    };

    setStoredCustomers([...customers, newCustomer]);

    void supabase.from('crm_customers').insert({
      name: lead.name,
      email: lead.email || `${lead.phone}@migrated.local`,
      phone: lead.phone,
      company_name: lead.name,
      total_value: lead.value ?? 0,
      status: 'active',
      created_at: new Date(lead.createdAt).toISOString(),
      payment_status: 'unpaid',
      amount_paid: 0,
    });
  };

  const removeCustomerFromLead = (leadId: string) => {
    const customerId = `c-${leadId}`;
    const customers = getStoredCustomers();
    const nextCustomers = customers.filter((c) => c.id !== customerId);
    if (nextCustomers.length !== customers.length) {
      setStoredCustomers(nextCustomers);
    }
  };

  const shouldMoveToCustomers = (status: Lead['status']) =>
    ['contacted', 'qualified', 'proposal', 'converted'].includes(status);

  const handleSubmit = () => {
    if (!formData.name || !formData.phone) {
      return;
    }

    const now = new Date().toISOString().split('T')[0];

    const assignedAgentName = currentUser?.name;

    if (editingLead) {
      const updated: Lead = {
        ...editingLead,
        ...formData,
        createdAt: editingLead.createdAt,
        assignedAgent: assignedAgentName ?? editingLead.assignedAgent,
      } as Lead;

      if (shouldMoveToCustomers(updated.status)) {
        upsertCustomerFromLead(updated);
        persistLeads(leads.filter((l) => l.id !== editingLead.id));
        if (editingLead.supabaseId) {
          void supabase.from('crm_leads').delete().eq('id', editingLead.supabaseId);
        }
      } else {
        const next = leads.map((l) => (l.id === editingLead.id ? updated : l));
        persistLeads(next);
        removeCustomerFromLead(updated.id);
        if (editingLead.supabaseId) {
          void supabase
            .from('crm_leads')
            .update({
              name: updated.name,
              email: updated.email || null,
              phone: updated.phone,
              status: updated.status,
              assigned_agent: updated.assignedAgent ?? null,
              created_at: updated.createdAt,
              value: updated.value ?? null,
            })
            .eq('id', editingLead.supabaseId);
        }
      }
    } else {
      const newLead: Lead = {
        id: Date.now().toString(),
        name: formData.name!,
        email: formData.email || '',
        phone: formData.phone!,
        status: (formData.status as Lead['status']) || 'new',
        createdAt: now,
        value: formData.value,
        assignedAgent: assignedAgentName,
      };
      if (shouldMoveToCustomers(newLead.status)) {
        upsertCustomerFromLead(newLead);
      } else {
        const next = [...leads, newLead];
        persistLeads(next);
        void supabase
          .from('crm_leads')
          .insert({
            name: newLead.name,
            email: newLead.email || null,
            phone: newLead.phone,
            status: newLead.status,
            assigned_agent: newLead.assignedAgent ?? null,
            created_at: newLead.createdAt,
            value: newLead.value ?? null,
          })
          .select('id')
          .single()
          .then(({ data }) => {
            const insertedId = (data as any)?.id as string | undefined;
            if (!insertedId) return;
            setLeads((prev) => {
              const updated = prev.map((l) => (l.id === newLead.id ? { ...l, supabaseId: insertedId } : l));
              setStoredLeads(updated);
              return updated;
            });
          });
      }
    }

    resetForm();
    setIsFormOpen(false);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      status: lead.status,
      value: lead.value,
      assignedAgent: lead.assignedAgent,
    });
    setIsFormOpen(true);
  };

  const handleDeleteLead = (id: string) => {
    const leadToDelete = leads.find((l) => l.id === id);
    const next = leads.filter((l) => l.id !== id);
    persistLeads(next);
    if (leadToDelete?.supabaseId) {
      void supabase.from('crm_leads').delete().eq('id', leadToDelete.supabaseId);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <DashboardHeader
        title="Leads Management"
        subtitle="Track and manage all your sales leads efficiently"
      >
        <Button
          className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white h-11 whitespace-nowrap"
          onClick={() => {
            if (isFormOpen && editingLead) {
              resetForm();
            }
            setIsFormOpen((prev) => !prev);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          {editingLead ? 'Edit Lead' : 'New Lead'}
        </Button>
      </DashboardHeader>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8">
        {/* New / Edit Lead Form */}
        {isFormOpen && (
          <div className="mb-6 bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                placeholder="Lead name"
                value={formData.name ?? ''}
                onChange={(e) => handleFormChange('name', e.target.value)}
              />
              <Input
                placeholder="Email (optional)"
                type="email"
                value={formData.email ?? ''}
                onChange={(e) => handleFormChange('email', e.target.value)}
              />
              <Input
                placeholder="Phone"
                value={formData.phone ?? ''}
                onChange={(e) => handleFormChange('phone', e.target.value)}
              />
              <Input
                placeholder="Value (GBP)"
                type="number"
                value={formData.value?.toString() ?? ''}
                onChange={(e) => handleFormChange('value', e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <Select
                value={formData.status ?? 'new'}
                onValueChange={(value) => handleFormChange('status', value)}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="proposal">Proposal</SelectItem>
                  <SelectItem value="converted">Converted</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { resetForm(); setIsFormOpen(false); }}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit}>
                  {editingLead ? 'Save Changes' : 'Add Lead'}
                </Button>
              </div>
            </div>
          </div>
        )}
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="proposal">Proposal</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Leads Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead) => (
            <Card
              key={lead.id}
              className="p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer border-border hover:border-teal-400"
              onClick={() => {
                setSelectedLead(lead);
                setIsModalOpen(true);
              }}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{lead.name}</h3>
                    <p className="text-sm text-muted-foreground">{lead.email}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      statusColors[lead.status as keyof typeof statusColors]
                    }`}
                  >
                    {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone</span>
                    <span className="font-medium">{lead.phone}</span>
                  </div>
                  {lead.value && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Value</span>
                      <span className="font-medium text-green-600 dark:text-green-400">
                        £{lead.value.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span className="font-medium">{lead.createdAt}</span>
                  </div>
                </div>

                {/* Agent */}
                {lead.assignedAgent && (
                  <div className="flex items-center gap-2 pt-2 border-t border-border">
                    <UserAvatar name={lead.assignedAgent} size="sm" />
                    <span className="text-sm">{lead.assignedAgent}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <Button
                    variant="outline"
                    className="w-full hover:bg-teal-50 dark:hover:bg-teal-950 border-teal-200 dark:border-teal-800"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLead(lead);
                      setIsModalOpen(true);
                    }}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditLead(lead);
                    }}
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full hover:bg-red-50 dark:hover:bg-red-950"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteLead(lead.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Del
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredLeads.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No leads found. Try adjusting your filters.</p>
          </div>
        )}
      </div>

      <LeadDetailsModal
        lead={selectedLead}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
