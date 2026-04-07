import { Customer } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, DollarSign, Calendar, Building } from 'lucide-react';

interface CustomerDetailsModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CustomerDetailsModal({ customer, isOpen, onClose }: CustomerDetailsModalProps) {
  if (!customer) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{customer.name}</DialogTitle>
          <DialogDescription>Customer profile and account details</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Account Status</span>
            <Badge className={customer.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}>
              {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
            </Badge>
          </div>

          {/* Contact Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                  <p className="text-sm font-medium">{customer.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                  <p className="text-sm font-medium">{customer.phone}</p>
                </div>
              </div>
              {customer.companyName && (
                <div className="flex items-center gap-3">
                  <Building className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Company</p>
                    <p className="text-sm font-medium">{customer.companyName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Financial Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Financial Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Customer Value</p>
                  <p className="text-lg font-bold text-green-600">£{customer.totalValue.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Member Since</p>
                  <p className="text-sm font-medium">{new Date(customer.createdAt).toLocaleDateString('en-GB')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Summary */}
          <div className="border-t pt-6 bg-teal-50 dark:bg-teal-950/30 p-4 rounded-lg">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <span className="font-semibold">{customer.name}</span> has been a valued customer since {new Date(customer.createdAt).toLocaleDateString('en-GB')} with a total account value of <span className="font-bold text-teal-600">£{customer.totalValue.toLocaleString()}</span>.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
