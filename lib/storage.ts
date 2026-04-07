import type { User, Lead, Customer, Conversation } from './types';

const USERS_KEY = 'crm_users';
const LEADS_KEY = 'crm_leads';
const CUSTOMERS_KEY = 'crm_customers';
const CONVERSATIONS_KEY = 'crm_conversations';

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function getStoredUsers(): User[] {
  if (typeof window === 'undefined') return [];
  return safeParse<User[]>(localStorage.getItem(USERS_KEY), []);
}

export function setStoredUsers(users: User[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getStoredLeads(): Lead[] {
  if (typeof window === 'undefined') return [];
  return safeParse<Lead[]>(localStorage.getItem(LEADS_KEY), []);
}

export function setStoredLeads(leads: Lead[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
}

export function getStoredCustomers(): Customer[] {
  if (typeof window === 'undefined') return [];
  return safeParse<Customer[]>(localStorage.getItem(CUSTOMERS_KEY), []);
}

export function setStoredCustomers(customers: Customer[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
}

export function getStoredConversations(): Conversation[] {
  if (typeof window === 'undefined') return [];
  return safeParse<Conversation[]>(localStorage.getItem(CONVERSATIONS_KEY), []);
}

export function setStoredConversations(conversations: Conversation[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
}

