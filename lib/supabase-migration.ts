import { supabase } from '@/lib/supabaseClient';
import { mockUsers } from '@/lib/mock-data';
import {
  getDeletedUserEmails,
  getStoredUsers,
  getStoredLeads,
  getStoredCustomers,
  getStoredConversations,
} from '@/lib/storage';

const MIGRATION_DONE_KEY = 'crm_supabase_migration_v5_done';

function toKey(parts: Array<string | number | undefined | null>): string {
  return parts.map((p) => String(p ?? '').trim().toLowerCase()).join('|');
}

export async function migrateLocalDataToSupabase(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(MIGRATION_DONE_KEY) === '1') return;

  try {
    await migrateUsers();
    await migrateLeads();
    await migrateCustomers();
    await migrateConversations();
    localStorage.setItem(MIGRATION_DONE_KEY, '1');
  } catch (error) {
    // Keep app usable even if migration partially fails.
    console.warn('Local to Supabase migration failed.', error);
  }
}

async function migrateUsers(): Promise<void> {
  const localUsers = getStoredUsers();
  const deletedEmails = new Set(getDeletedUserEmails().map((e) => e.toLowerCase()));

  // Only migrate users created/available in this app storage context.
  const mergedUsers = [...localUsers]
    .filter((u) => Boolean(u?.email))
    .filter((u) => !deletedEmails.has(String(u.email).toLowerCase()));

  const uniqueUsers = new Map<string, any>();
  mergedUsers.forEach((u) => {
    uniqueUsers.set(String(u.email).toLowerCase(), u);
  });

  const usersToMigrate = [...uniqueUsers.values()];
  const allowedEmails = new Set(usersToMigrate.map((u) => String(u.email).toLowerCase()));
  const mockEmails = mockUsers.map((u) => String(u.email).toLowerCase());

  // Cleanup: remove accidental demo/mock users from Supabase unless user actually has them in local app data.
  const removableMockEmails = mockEmails.filter((email) => !allowedEmails.has(email));
  if (removableMockEmails.length > 0) {
    const { error: cleanupError } = await supabase
      .from('crm_users')
      .delete()
      .in('email', removableMockEmails);
    if (cleanupError) {
      console.warn('Failed to cleanup mock users from Supabase.', cleanupError);
    }
  }

  if (usersToMigrate.length === 0) return;

  const { data: existingUsers, error: fetchError } = await supabase
    .from('crm_users')
    .select('email');

  if (fetchError) {
    console.warn('Failed to fetch existing Supabase users.', fetchError);
    return;
  }

  const existingEmails = new Set((existingUsers ?? []).map((u: any) => String(u.email).toLowerCase()));
  const rows = usersToMigrate
    .filter((u) => !existingEmails.has(u.email.toLowerCase()))
    .map((u) => ({
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department ?? null,
      phone: u.phone ?? null,
      join_date: u.joinDate ?? null,
    }));

  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from('crm_users').insert(rows);
  if (insertError) {
    console.warn('Failed to migrate users to Supabase.', insertError);
  }
}

async function migrateLeads(): Promise<void> {
  const localLeads = getStoredLeads();
  if (localLeads.length === 0) return;

  const { data: existingLeads, error: fetchError } = await supabase
    .from('crm_leads')
    .select('name, phone, created_at');

  if (fetchError) {
    console.warn('Failed to fetch existing Supabase leads.', fetchError);
    return;
  }

  const existingLeadKeys = new Set(
    (existingLeads ?? []).map((l: any) => toKey([l.name, l.phone, l.created_at]))
  );

  const rows = localLeads
    .filter((l) => !existingLeadKeys.has(toKey([l.name, l.phone, l.createdAt])))
    .map((l) => ({
      name: l.name,
      email: l.email || null,
      phone: l.phone,
      status: l.status,
      assigned_agent: l.assignedAgent ?? null,
      created_at: l.createdAt,
      value: l.value ?? null,
    }));

  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from('crm_leads').insert(rows);
  if (insertError) {
    console.warn('Failed to migrate leads to Supabase.', insertError);
  }
}

async function migrateCustomers(): Promise<void> {
  const localCustomers = getStoredCustomers();
  if (localCustomers.length === 0) return;

  const { data: existingCustomers, error: fetchError } = await supabase
    .from('crm_customers')
    .select('email, phone');

  if (fetchError) {
    console.warn('Failed to fetch existing Supabase customers.', fetchError);
    return;
  }

  const existingCustomerKeys = new Set(
    (existingCustomers ?? []).map((c: any) => toKey([c.email, c.phone]))
  );

  const rows = localCustomers
    .filter((c) => !existingCustomerKeys.has(toKey([c.email, c.phone])))
    .map((c) => ({
      name: c.name,
      email: c.email,
      phone: c.phone,
      company_name: c.companyName ?? null,
      total_value: c.totalValue ?? 0,
      status: c.status ?? 'active',
      created_at: c.createdAt || new Date().toISOString(),
      payment_status: c.paymentStatus ?? 'unpaid',
      amount_paid: c.amountPaid ?? 0,
    }));

  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from('crm_customers').insert(rows);
  if (insertError) {
    console.warn('Failed to migrate customers to Supabase.', insertError);
  }
}

async function migrateConversations(): Promise<void> {
  const localConversations = getStoredConversations();
  if (localConversations.length === 0) return;

  const { data: existingConversations, error: fetchError } = await supabase
    .from('crm_conversations')
    .select('contact_phone, timestamp, agent_id');

  if (fetchError) {
    console.warn('Failed to fetch existing Supabase conversations.', fetchError);
    return;
  }

  const existingConversationKeys = new Set(
    (existingConversations ?? []).map((c: any) =>
      toKey([c.contact_phone, c.timestamp, c.agent_id])
    )
  );

  const rows = localConversations
    .filter((c) =>
      !existingConversationKeys.has(toKey([c.contactPhone, c.timestamp, c.agentId]))
    )
    .map((c) => ({
      contact_name: c.contactName,
      contact_phone: c.contactPhone ?? '',
      agent_name: c.agentName,
      agent_id: c.agentId,
      duration: c.duration ?? 0,
      timestamp: c.timestamp ?? new Date().toISOString(),
      type: c.type ?? 'outbound',
      status: c.status ?? 'completed',
      notes: c.notes ?? null,
    }));

  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from('crm_conversations').insert(rows);
  if (insertError) {
    console.warn('Failed to migrate conversations to Supabase.', insertError);
  }
}
