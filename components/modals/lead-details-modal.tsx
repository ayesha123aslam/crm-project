import { Lead } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, DollarSign, Calendar, User } from 'lucide-react';

interface LeadDetailsModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

const statusColors = {
  new: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  contacted: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  qualified: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  proposal: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  converted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
};

export function LeadDetailsModal({ lead, isOpen, onClose }: LeadDetailsModalProps) {
  if (!lead) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{lead.name}</DialogTitle>
          <DialogDescription>Lead information and details</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Status</span>
            <Badge className={statusColors[lead.status]}>
              {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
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
                  <p className="text-sm font-medium">{lead.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                  <p className="text-sm font-medium">{lead.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Deal Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Deal Information</h3>
            <div className="space-y-3">
              {lead.value && (
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Deal Value</p>
                    <p className="text-sm font-medium">£{lead.value.toLocaleString()}</p>
                  </div>
                </div>
              )}
              {lead.assignedAgent && (
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Assigned Agent</p>
                    <p className="text-sm font-medium">{lead.assignedAgent}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Created Date</p>
                  <p className="text-sm font-medium">{new Date(lead.createdAt).toLocaleDateString('en-GB')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
