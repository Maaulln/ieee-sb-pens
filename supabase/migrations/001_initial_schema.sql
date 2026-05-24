-- Run this in your Supabase SQL editor to create all required tables.
-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  nrp TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'anggota',
  division TEXT NOT NULL DEFAULT '',
  "photoURL" TEXT DEFAULT '',
  "createdAt" TEXT DEFAULT ''
);

-- NRP index for login (NRP -> email lookup)
CREATE TABLE IF NOT EXISTS nrp_index (
  nrp TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  uid UUID,
  "createdAt" TEXT DEFAULT ''
);

-- Public members (for landing page display)
CREATE TABLE IF NOT EXISTS public_members (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'Anggota',
  division TEXT DEFAULT '',
  "photoURL" TEXT DEFAULT ''
);

-- Kas (financial transactions per division)
CREATE TABLE IF NOT EXISTS kas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'pemasukan',
  amount NUMERIC NOT NULL DEFAULT 0,
  description TEXT DEFAULT '',
  date TEXT DEFAULT '',
  division TEXT DEFAULT '',
  "createdBy" TEXT DEFAULT '',
  "createdAt" TEXT DEFAULT ''
);

-- Events & workshops
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  type TEXT DEFAULT '',
  date TEXT DEFAULT '',
  description TEXT DEFAULT '',
  division TEXT DEFAULT '',
  published BOOLEAN DEFAULT FALSE,
  "createdAt" TEXT DEFAULT ''
);

-- Contribution tracking (attendance per event per member)
CREATE TABLE IF NOT EXISTS kontribusi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  "userId" TEXT DEFAULT '',
  "eventId" TEXT DEFAULT '',
  division TEXT DEFAULT '',
  hadir BOOLEAN DEFAULT FALSE,
  catatan TEXT DEFAULT '',
  "createdAt" TEXT DEFAULT ''
);

-- Personal/team achievements per division
CREATE TABLE IF NOT EXISTS prestasi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  type TEXT DEFAULT 'individual',
  members TEXT[] DEFAULT '{}',
  division TEXT DEFAULT '',
  date TEXT DEFAULT '',
  attachment TEXT DEFAULT '',
  "createdAt" TEXT DEFAULT ''
);

-- Landing page: publications list
CREATE TABLE IF NOT EXISTS landing_publications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  type TEXT DEFAULT '',
  year TEXT DEFAULT '',
  href TEXT DEFAULT '#',
  published BOOLEAN DEFAULT TRUE,
  "createdAt" TEXT DEFAULT '',
  "updatedAt" TEXT DEFAULT '',
  "createdBy" TEXT DEFAULT '',
  "createdByName" TEXT DEFAULT '',
  "createdByRole" TEXT DEFAULT '',
  "updatedBy" TEXT DEFAULT '',
  "updatedByName" TEXT DEFAULT '',
  "updatedByRole" TEXT DEFAULT ''
);

-- Landing page: news articles
CREATE TABLE IF NOT EXISTS landing_news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  badge TEXT DEFAULT 'NEWS',
  title TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  date TEXT DEFAULT '',
  images TEXT[] DEFAULT '{}',
  image TEXT DEFAULT '',
  published BOOLEAN DEFAULT TRUE,
  "createdAt" TEXT DEFAULT '',
  "updatedAt" TEXT DEFAULT '',
  "createdBy" TEXT DEFAULT '',
  "createdByName" TEXT DEFAULT '',
  "createdByRole" TEXT DEFAULT '',
  "updatedBy" TEXT DEFAULT '',
  "updatedByName" TEXT DEFAULT '',
  "updatedByRole" TEXT DEFAULT ''
);

-- Landing page: achievements showcase
CREATE TABLE IF NOT EXISTS landing_achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  year TEXT DEFAULT '',
  note TEXT DEFAULT '',
  published BOOLEAN DEFAULT TRUE,
  "createdAt" TEXT DEFAULT '',
  "updatedAt" TEXT DEFAULT '',
  "createdBy" TEXT DEFAULT '',
  "createdByName" TEXT DEFAULT '',
  "createdByRole" TEXT DEFAULT '',
  "updatedBy" TEXT DEFAULT '',
  "updatedByName" TEXT DEFAULT '',
  "updatedByRole" TEXT DEFAULT ''
);

-- Landing page: hero/overview section (single row)
CREATE TABLE IF NOT EXISTS landing_overview (
  id TEXT PRIMARY KEY DEFAULT 'main',
  "bannerImage" TEXT DEFAULT '',
  "bannerImages" TEXT[] DEFAULT '{}',
  "updatedAt" TEXT DEFAULT '',
  "updatedBy" TEXT DEFAULT '',
  "updatedByName" TEXT DEFAULT '',
  "updatedByRole" TEXT DEFAULT ''
);

-- RLS: disable for all tables (server uses service_role key which bypasses RLS)
-- Or enable RLS with permissive policies for public read where needed:

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE nrp_index ENABLE ROW LEVEL SECURITY;
ALTER TABLE public_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE kas ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE kontribusi ENABLE ROW LEVEL SECURITY;
ALTER TABLE prestasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_overview ENABLE ROW LEVEL SECURITY;

-- Allow public (anon) read on nrp_index for NRP->email login lookup
CREATE POLICY "public read nrp_index" ON nrp_index FOR SELECT USING (true);

-- Allow public read on public_members for landing page
CREATE POLICY "public read public_members" ON public_members FOR SELECT USING (true);

-- Allow clients to read their own profile (for AuthContext loadProfile)
CREATE POLICY "user read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
