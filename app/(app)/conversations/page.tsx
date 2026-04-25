'use client';

import { UserAvatar } from '@/components/user-avatar';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, Phone, Clock, MessageSquare, Edit, Check, X, Trash2, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Conversation, User } from '@/lib/types';
import { getStoredConversations, setStoredConversations } from '@/lib/storage';
import { supabase } from '@/lib/supabaseClient';

export default function ConversationsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingConversation, setEditingConversation] = useState<Conversation | null>(null);
  const [formData, setFormData] = useState<Partial<Conversation>>({
    contactName: '',
    contactPhone: '',
    notes: '',
  });

  useEffect(() => {
    const load = async () => {
      const currentUserJson = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
      const parsedCurrentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
      setCurrentUser(parsedCurrentUser);

      const stored = getStoredConversations();
      setConversations(stored);

      try {
        const { data, error } = await supabase
          .from('crm_conversations')
          .select('*')
          .order('timestamp', { ascending: false });

        if (!error && data) {
          const mapped: Conversation[] = data.map((c: any) => ({
            id: c.id,
            supabaseId: c.id,
            contactName: c.contact_name,
            contactPhone: c.contact_phone ?? '',
            agentName: c.agent_name,
            agentId: c.agent_id,
            duration: c.duration ?? 0,
            timestamp: c.timestamp,
            type: c.type ?? 'outbound',
            status: c.status ?? 'completed',
            notes: c.notes ?? '',
          }));
          setConversations(mapped);
          setStoredConversations(mapped);
        }
      } catch (supabaseLoadError) {
        console.warn('Supabase load conversations failed, using local conversations.', supabaseLoadError);
      }
    };

    void load();
  }, []);

  const visibleConversations = conversations.filter((conv) => {
    if (!currentUser || currentUser.role === 'admin') return true;
    return conv.agentId === currentUser.id;
  });

  const filteredConversations = visibleConversations.filter((conv) =>
    conv.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (conv.contactPhone ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startEditingNotes = (id: string, currentNotes: string) => {
    setEditingId(id);
    setEditingNotes(currentNotes);
  };

  const saveNotes = (id: string) => {
    setConversations((prev) => {
      const next = prev.map((c) =>
        c.id === id
          ? {
              ...c,
              notes: editingNotes,
            }
          : c
      );
      setStoredConversations(next);
      const updatedConv = next.find((c) => c.id === id);
      if (updatedConv?.supabaseId) {
        void supabase.from('crm_conversations').update({ notes: editingNotes }).eq('id', updatedConv.supabaseId);
      }
      return next;
    });
    setEditingId(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingNotes('');
  };

  const handleFormChange = (field: keyof Conversation, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setEditingConversation(null);
    setFormData({
      contactName: '',
      contactPhone: '',
      notes: '',
    });
  };

  const persistConversations = (next: Conversation[]) => {
    setConversations(next);
    setStoredConversations(next);
  };

  const handleSubmit = () => {
    if (!formData.contactName || !formData.contactPhone) {
      return;
    }

    const now = new Date().toISOString();
    const currentUserJson = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
    const currentUser = currentUserJson ? JSON.parse(currentUserJson) : null;

    if (editingConversation) {
      const updated: Conversation = {
        ...editingConversation,
        ...formData,
      } as Conversation;
      const next = conversations.map((c) => (c.id === editingConversation.id ? updated : c));
      persistConversations(next);
      if (editingConversation.supabaseId) {
        void supabase
          .from('crm_conversations')
          .update({
            contact_name: updated.contactName,
            contact_phone: updated.contactPhone ?? '',
            notes: updated.notes ?? null,
          })
          .eq('id', editingConversation.supabaseId);
      }
    } else {
      const agentName = currentUser?.name ?? 'Unknown Agent';
      const agentId = currentUser?.id ?? 'unknown';

      const newConv: Conversation = {
        id: Date.now().toString(),
        contactName: formData.contactName!,
        contactPhone: formData.contactPhone!,
        agentName,
        agentId,
        duration: 0,
        timestamp: now,
        type: 'outbound',
        status: 'completed',
        notes: formData.notes,
      };
      const next = [...conversations, newConv];
      persistConversations(next);
      void supabase
        .from('crm_conversations')
        .insert({
          contact_name: newConv.contactName,
          contact_phone: newConv.contactPhone ?? '',
          agent_name: newConv.agentName,
          agent_id: newConv.agentId,
          duration: newConv.duration,
          timestamp: newConv.timestamp,
          type: newConv.type,
          status: newConv.status,
          notes: newConv.notes ?? null,
        })
        .select('id')
        .single()
        .then(({ data }) => {
          const insertedId = (data as any)?.id as string | undefined;
          if (!insertedId) return;
          setConversations((prev) => {
            const updated = prev.map((c) => (c.id === newConv.id ? { ...c, supabaseId: insertedId } : c));
            setStoredConversations(updated);
            return updated;
          });
        });
    }

    resetForm();
    setIsFormOpen(false);
  };

  const handleEditConversation = (conv: Conversation) => {
    setEditingConversation(conv);
    setFormData({
      contactName: conv.contactName,
      contactPhone: conv.contactPhone,
      notes: conv.notes,
    });
    setIsFormOpen(true);
  };

  const handleDeleteConversation = (id: string) => {
    const toDelete = conversations.find((c) => c.id === id);
    const next = conversations.filter((c) => c.id !== id);
    persistConversations(next);
    if (toDelete?.supabaseId) {
      void supabase.from('crm_conversations').delete().eq('id', toDelete.supabaseId);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-500/10 to-cyan-600/10 dark:from-teal-900/20 dark:to-cyan-900/20 border-b border-border">
        <div className="px-6 md:px-8 py-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">Conversations & Calls</h1>
              <p className="text-muted-foreground mt-2">Add and review call logs and conversation history</p>
            </div>
            <Button
              className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white h-11 whitespace-nowrap"
              onClick={() => {
                if (isFormOpen && editingConversation) {
                  resetForm();
                }
                setIsFormOpen((prev) => !prev);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              {editingConversation ? 'Edit Conversation' : 'Add Conversation'}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8">
        {/* Add / Edit Conversation Form */}
        {isFormOpen && (
          <div className="mb-6 bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                placeholder="Contact name"
                value={formData.contactName ?? ''}
                onChange={(e) => handleFormChange('contactName', e.target.value)}
              />
              <Input
                placeholder="Phone number"
                value={formData.contactPhone ?? ''}
                onChange={(e) => handleFormChange('contactPhone', e.target.value)}
              />
            </div>
            <textarea
              placeholder="Conversation notes"
              value={formData.notes ?? ''}
              onChange={(e) => handleFormChange('notes', e.target.value)}
              className="w-full min-h-24 px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  resetForm();
                  setIsFormOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmit}>
                {editingConversation ? 'Save Changes' : 'Add Conversation'}
              </Button>
            </div>
          </div>
        )}
        {/* Search */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Conversations List */}
        <div className="space-y-4">
          {filteredConversations.map((conv) => {
            return (
              <Card
                key={conv.id}
                className="p-6 hover:shadow-lg transition-all duration-300 cursor-pointer border-border hover:scale-[1.02]"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Contact Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                        {conv.contactName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold">{conv.contactName}</h3>
                        {conv.contactPhone && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{conv.contactPhone}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 pl-12">
                      {editingId === conv.id ? (
                        <div className="flex gap-2 items-end">
                          <textarea
                            value={editingNotes}
                            onChange={(e) => setEditingNotes(e.target.value)}
                            placeholder="Add notes..."
                            className="flex-1 min-h-16 px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800"
                          />
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => saveNotes(conv.id)}
                              className="text-green-600 hover:bg-green-500/10"
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={cancelEditing}
                              className="text-red-600 hover:bg-red-500/10"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                              <MessageSquare className="w-4 h-4" />
                              Notes
                            </p>
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                              {conv.notes && conv.notes.trim().length > 0 ? conv.notes : 'No notes yet'}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEditingNotes(conv.id, conv.notes ?? '')}
                            className="text-teal-600 hover:bg-teal-500/10"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Agent & Details */}
                  <div className="md:text-right space-y-3">
                    <div className="flex md:justify-end items-center gap-2">
                      <span className="text-sm text-muted-foreground">Agent:</span>
                      <UserAvatar name={conv.agentName} size="sm" />
                      <span className="text-sm font-medium">{conv.agentName}</span>
                    </div>

                    {conv.duration > 0 && (
                      <div className="flex md:justify-end items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span>{formatDuration(conv.duration)}</span>
                      </div>
                    )}

                    <div className="flex md:justify-end items-center gap-2 text-sm">
                      <span className="capitalize text-muted-foreground">
                        {conv.type === 'inbound' ? 'Incoming' : 'Outgoing'}
                      </span>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {formatTime(conv.timestamp)}
                    </div>
                    <div className="flex md:justify-end gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditConversation(conv)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="hover:bg-red-50 dark:hover:bg-red-950"
                        onClick={() => handleDeleteConversation(conv.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Del
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {filteredConversations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No conversations found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
