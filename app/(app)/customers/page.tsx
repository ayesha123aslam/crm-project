'use client';

import { useEffect, useState } from 'react';
import { CustomerDetailsModal } from '@/components/modals/customer-details-modal';
import { DashboardHeader } from '@/components/dashboard-header';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Search, Plus, Building, DollarSign, Calendar, Trash2, Pencil } from 'lucide-react';
import { type Customer } from '@/lib/types';
import { getStoredCustomers, setStoredCustomers } from '@/lib/storage';
import type { User } from '@/lib/types';
import { supabase } from '@/lib/supabaseClient';

export default function CustomersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    totalValue: 0,
    status: 'active',
    paymentStatus: 'unpaid',
  });

  useEffect(() => {
    const load = async () => {
      const currentUserJson = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
      const parsedCurrentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
      setCurrentUser(parsedCurrentUser);

      const stored = getStoredCustomers();
      setCustomers(stored);

      try {
        const { data, error } = await supabase
          .from('crm_customers')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          const mapped: Customer[] = data.map((c: any) => ({
            id: c.id,
            supabaseId: c.id,
            name: c.name,
            email: c.email,
            phone: c.phone,
            companyName: c.company_name ?? undefined,
            totalValue: c.total_value ?? 0,
            status: c.status ?? 'active',
            createdAt: c.created_at,
            paymentStatus: c.payment_status ?? 'unpaid',
            amountPaid: c.amount_paid ?? 0,
            ownerId: c.owner_id ?? undefined,
            ownerName: c.owner_name ?? undefined,
          }));
          setCustomers(mapped);
          setStoredCustomers(mapped);
        }
      } catch (supabaseLoadError) {
        console.warn('Supabase load customers failed, using local customers.', supabaseLoadError);
      }
    };

    void load();
  }, []);

  const visibleCustomers = customers.filter((customer) => {
    if (!currentUser || currentUser.role === 'admin') return true;
    return customer.ownerId === currentUser.id || customer.ownerName === currentUser.name;
  });

  const filteredCustomers = visibleCustomers.filter((customer) =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFormChange = (field: keyof Customer, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]:
        field === 'totalValue' || field === 'amountPaid'
          ? (value === '' ? undefined : Number(value))
          : value,
    }));
  };

  const resetForm = () => {
    setEditingCustomer(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      companyName: '',
      totalValue: 0,
      status: 'active',
      paymentStatus: 'unpaid',
      amountPaid: 0,
    });
  };

  const persistCustomers = (next: Customer[]) => {
    setCustomers(next);
    setStoredCustomers(next);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.email || !formData.phone) {
      return;
    }

    const now = new Date().toISOString();

    if (editingCustomer) {
      const updated: Customer = {
        ...editingCustomer,
        ...formData,
      } as Customer;
      const next = customers.map((c) => (c.id === editingCustomer.id ? updated : c));
      persistCustomers(next);
      if (editingCustomer.supabaseId) {
        void supabase
          .from('crm_customers')
          .update({
            name: updated.name,
            email: updated.email,
            phone: updated.phone,
            company_name: updated.companyName ?? null,
            total_value: updated.totalValue ?? 0,
            status: updated.status ?? 'active',
            created_at: updated.createdAt,
            payment_status: updated.paymentStatus ?? 'unpaid',
            amount_paid: updated.amountPaid ?? 0,
          })
          .eq('id', editingCustomer.supabaseId);
      }
    } else {
      const newCustomer: Customer = {
        id: Date.now().toString(),
        name: formData.name!,
        email: formData.email!,
        phone: formData.phone!,
        companyName: formData.companyName,
        totalValue: formData.totalValue ?? 0,
        status: (formData.status as Customer['status']) || 'active',
        createdAt: now,
        paymentStatus: (formData.paymentStatus as Customer['paymentStatus']) || 'unpaid',
        amountPaid: formData.amountPaid ?? 0,
        ownerId: currentUser?.id,
        ownerName: currentUser?.name,
      };
      const next = [...customers, newCustomer];
      persistCustomers(next);
      void supabase
        .from('crm_customers')
        .insert({
          name: newCustomer.name,
          email: newCustomer.email,
          phone: newCustomer.phone,
          company_name: newCustomer.companyName ?? null,
          total_value: newCustomer.totalValue ?? 0,
          status: newCustomer.status ?? 'active',
          created_at: newCustomer.createdAt,
          payment_status: newCustomer.paymentStatus ?? 'unpaid',
          amount_paid: newCustomer.amountPaid ?? 0,
        })
        .select('id')
        .single()
        .then(({ data }) => {
          const insertedId = (data as any)?.id as string | undefined;
          if (!insertedId) return;
          setCustomers((prev) => {
            const updated = prev.map((c) => (c.id === newCustomer.id ? { ...c, supabaseId: insertedId } : c));
            setStoredCustomers(updated);
            return updated;
          });
        });
    }

    resetForm();
    setIsFormOpen(false);
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      companyName: customer.companyName,
      totalValue: customer.totalValue,
      status: customer.status,
      paymentStatus: customer.paymentStatus ?? 'unpaid',
      amountPaid: customer.amountPaid ?? 0,
      createdAt: customer.createdAt,
    });
    setIsFormOpen(true);
  };

  const handleDeleteCustomer = (id: string) => {
    const toDelete = customers.find((c) => c.id === id);
    const next = customers.filter((c) => c.id !== id);
    persistCustomers(next);
    if (toDelete?.supabaseId) {
      void supabase.from('crm_customers').delete().eq('id', toDelete.supabaseId);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <DashboardHeader
        title="Customers"
        subtitle="View and manage your customer accounts and relationships"
      >
        <Button
          className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white h-11 whitespace-nowrap"
          onClick={() => {
            if (isFormOpen && editingCustomer) {
              resetForm();
            }
            setIsFormOpen((prev) => !prev);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          {editingCustomer ? 'Edit Customer' : 'New Customer'}
        </Button>
      </DashboardHeader>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8">
        {/* New / Edit Customer Form */}
        {isFormOpen && (
          <div className="mb-6 bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                placeholder="Customer name"
                value={formData.name ?? ''}
                onChange={(e) => handleFormChange('name', e.target.value)}
              />
              <Input
                placeholder="Email"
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
                placeholder="Company (optional)"
                value={formData.companyName ?? ''}
                onChange={(e) => handleFormChange('companyName', e.target.value)}
              />
              <Input
                placeholder="Total value (GBP)"
                type="number"
                value={formData.totalValue?.toString() ?? ''}
                onChange={(e) => handleFormChange('totalValue', e.target.value)}
              />
              <Input
                placeholder="Amount paid (GBP)"
                type="number"
                value={formData.amountPaid?.toString() ?? ''}
                onChange={(e) => handleFormChange('amountPaid', e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="flex gap-2">
                <Button
                  variant={formData.status === 'active' ? 'default' : 'outline'}
                  onClick={() => handleFormChange('status', 'active')}
                >
                  Active
                </Button>
                <Button
                  variant={formData.status === 'inactive' ? 'default' : 'outline'}
                  onClick={() => handleFormChange('status', 'inactive')}
                >
                  Inactive
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={formData.paymentStatus === 'unpaid' ? 'default' : 'outline'}
                  onClick={() => handleFormChange('paymentStatus', 'unpaid')}
                >
                  Unpaid
                </Button>
                <Button
                  variant={formData.paymentStatus === 'partial' ? 'default' : 'outline'}
                  onClick={() => handleFormChange('paymentStatus', 'partial')}
                >
                  Partial
                </Button>
                <Button
                  variant={formData.paymentStatus === 'paid' ? 'default' : 'outline'}
                  onClick={() => handleFormChange('paymentStatus', 'paid')}
                >
                  Paid
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { resetForm(); setIsFormOpen(false); }}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit}>
                  {editingCustomer ? 'Save Changes' : 'Add Customer'}
                </Button>
              </div>
            </div>
          </div>
        )}
        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Customers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card
              key={customer.id}
              className="p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer border-border hover:border-teal-400"
              onClick={() => {
                setSelectedCustomer(customer);
                setIsModalOpen(true);
              }}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg">
                    <Building className="w-5 h-5 text-teal-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">{customer.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">{customer.email}</p>
                  </div>
                </div>

                {/* Company */}
                {customer.companyName && (
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{customer.companyName}</span>
                  </div>
                )}

                {/* Details */}
                <div className="space-y-2 text-sm border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Total Value
                    </span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      £{customer.totalValue.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Joined
                    </span>
                    <span className="text-sm">{new Date(customer.createdAt).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs font-medium text-muted-foreground">Status</span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    customer.status === 'active'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200'
                  }`}>
                    {customer.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Payment:{' '}
                  {customer.paymentStatus ?? 'unpaid'}{' '}
                  {typeof customer.amountPaid === 'number' && customer.amountPaid > 0
                    ? `• Paid £${customer.amountPaid.toLocaleString()}`
                    : null}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 pt-3">
                  <Button
                    variant="outline"
                    className="w-full hover:bg-teal-50 dark:hover:bg-teal-950 border-teal-200 dark:border-teal-800"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCustomer(customer);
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
                      handleEditCustomer(customer);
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
                      handleDeleteCustomer(customer.id);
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

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No customers found. Try adjusting your search.</p>
          </div>
        )}
      </div>

      <CustomerDetailsModal
        customer={selectedCustomer}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
