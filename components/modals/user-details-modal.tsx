import { User } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Briefcase, Calendar, Shield, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface UserDetailsModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (userId: string) => void;
}

export function UserDetailsModal({ user, isOpen, onClose, onDelete }: UserDetailsModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!user) return null;

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to remove ${user.name}? This action cannot be undone.`)) {
      setIsDeleting(true);
      setTimeout(() => {
        onDelete?.(user.id);
        setIsDeleting(false);
        onClose();
      }, 500);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{user.avatar}</span>
              <div>
                <DialogTitle>{user.name}</DialogTitle>
                <DialogDescription className="mt-1">{user.email}</DialogDescription>
              </div>
            </div>
            <Badge className={user.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'}>
              {user.role.toUpperCase()}
            </Badge>
          </div>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                  <p className="text-sm font-medium">{user.email}</p>
                </div>
              </div>
              {user.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                    <p className="text-sm font-medium">{user.phone}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Work Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Work Information</h3>
            <div className="space-y-3">
              {user.department && (
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Department</p>
                    <p className="text-sm font-medium">{user.department}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Role</p>
                  <p className="text-sm font-medium capitalize">{user.role === 'admin' ? 'Administrator' : 'Agent'}</p>
                </div>
              </div>
              {user.joinDate && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Joined</p>
                    <p className="text-sm font-medium">{new Date(user.joinDate).toLocaleDateString('en-GB')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Delete Button */}
          <div className="border-t pt-6 flex justify-end">
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {isDeleting ? 'Removing...' : 'Remove User'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
