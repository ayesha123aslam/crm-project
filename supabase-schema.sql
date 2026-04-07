-- Users table
create table if not exists public.crm_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  role text not null check (role in ('admin', 'user')),
  department text,
  phone text,
  join_date date default current_date
);

-- Leads table
create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text not null,
  status text not null check (status in ('new', 'contacted', 'qualified', 'proposal', 'converted')),
  assigned_agent text,
  created_at date default current_date,
  value numeric
);

-- Customers table
create table if not exists public.crm_customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  company_name text,
  total_value numeric not null default 0,
  status text not null check (status in ('active', 'inactive')) default 'active',
  created_at timestamptz default now(),
  payment_status text check (payment_status in ('unpaid', 'partial', 'paid')) default 'unpaid',
  amount_paid numeric not null default 0
);

-- Conversations table
create table if not exists public.crm_conversations (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null,
  contact_phone text not null,
  agent_name text not null,
  agent_id text not null,
  duration integer not null default 0,
  timestamp timestamptz not null default now(),
  type text not null check (type in ('inbound', 'outbound')) default 'outbound',
  status text not null check (status in ('completed', 'ongoing')) default 'completed',
  notes text
);

