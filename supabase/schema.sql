-- Pak Macron Engineering Services Pvt. Ltd. — Supabase PostgreSQL Schema & Row-Level Security
-- Run this entire script once inside your Supabase Dashboard -> SQL Editor -> New Query -> Run.

-- 1. Helper trigger for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.pak_macron_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Admin Email allowlist & Access Requests tables (created before helper functions)
CREATE TABLE IF NOT EXISTS public.admin_emails (
  email TEXT PRIMARY KEY,
  label TEXT NOT NULL DEFAULT 'Client Admin',
  role TEXT NOT NULL DEFAULT 'admin',
  added_by TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.access_requests (
  email TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  uid TEXT NOT NULL DEFAULT '',
  domain TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Security-definer helper functions for RLS
CREATE OR REPLACE FUNCTION public.is_pak_macron_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(coalesce(auth.jwt() ->> 'email', '')) IN (
    'hasnainqura11@gmail.com',
    'hasnainali.hasnainq11@gmail.com',
    'hasnainaliqura@gmail.com'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_pak_macron_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_pak_macron_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.admin_emails ae
    WHERE lower(ae.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 4. Core CMS & Catalog Tables
CREATE TABLE IF NOT EXISTS public.site_content (
  id TEXT PRIMARY KEY,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  owner_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.equipment (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT '',
  spec_highlight TEXT NOT NULL DEFAULT '',
  warranty TEXT NOT NULL DEFAULT '',
  price_pkr BIGINT NOT NULL DEFAULT 0,
  unit_label TEXT NOT NULL DEFAULT 'per unit',
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  in_stock BOOLEAN NOT NULL DEFAULT true,
  owner_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  sector TEXT NOT NULL DEFAULT 'Commercial',
  status TEXT NOT NULL DEFAULT 'Completed',
  capacity_kw NUMERIC NOT NULL DEFAULT 0,
  storage_kwh NUMERIC NOT NULL DEFAULT 0,
  annual_mwh TEXT NOT NULL DEFAULT '',
  savings_note TEXT NOT NULL DEFAULT '',
  full_description TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '2026',
  completion_date TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  client_review_author TEXT NOT NULL DEFAULT '',
  client_review_quote TEXT NOT NULL DEFAULT '',
  client_review_rating NUMERIC NOT NULL DEFAULT 0,
  owner_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  rating NUMERIC NOT NULL DEFAULT 5,
  quote TEXT NOT NULL DEFAULT '',
  date_label TEXT NOT NULL DEFAULT '',
  review_url TEXT NOT NULL DEFAULT '',
  visible BOOLEAN NOT NULL DEFAULT true,
  owner_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'image',
  data_url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  size_bytes BIGINT NOT NULL DEFAULT 0,
  owner_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.leads (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  interest TEXT NOT NULL DEFAULT 'Solar Inquiry',
  owner_id TEXT NOT NULL DEFAULT 'public-guest',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  ref_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  service_type TEXT NOT NULL,
  area TEXT NOT NULL,
  preferred_date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  estimated_total_pkr BIGINT NOT NULL DEFAULT 0,
  items_count INTEGER NOT NULL DEFAULT 0,
  items_summary TEXT NOT NULL DEFAULT '',
  spec_summary TEXT NOT NULL DEFAULT '',
  owner_id TEXT NOT NULL DEFAULT 'public-guest',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.quotes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  recommended_kw NUMERIC NOT NULL DEFAULT 0,
  connected_watts NUMERIC NOT NULL DEFAULT 0,
  panel_count INTEGER NOT NULL DEFAULT 0,
  battery_kwh NUMERIC NOT NULL DEFAULT 0,
  season_mode TEXT NOT NULL DEFAULT 'summer',
  estimated_budget_pkr BIGINT NOT NULL DEFAULT 0,
  owner_id TEXT NOT NULL DEFAULT 'public-guest',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.backups (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  record_count INTEGER NOT NULL DEFAULT 0,
  exported_by TEXT NOT NULL DEFAULT '',
  owner_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Attach updated_at triggers safely
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_emails',
    'access_requests',
    'site_content',
    'equipment',
    'projects',
    'reviews',
    'media',
    'leads',
    'bookings',
    'quotes',
    'backups'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.pak_macron_set_updated_at();',
      tbl,
      tbl
    );
  END LOOP;
END $$;

-- 6. Enable Row-Level Security on all tables
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;

-- 7. Clean Policies
-- Public catalog & CMS read + Admin full write
DROP POLICY IF EXISTS "Public read site_content" ON public.site_content;
CREATE POLICY "Public read site_content" ON public.site_content FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write site_content" ON public.site_content;
CREATE POLICY "Admin write site_content" ON public.site_content FOR ALL
  USING (public.is_pak_macron_admin())
  WITH CHECK (public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Public read equipment" ON public.equipment;
CREATE POLICY "Public read equipment" ON public.equipment FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write equipment" ON public.equipment;
CREATE POLICY "Admin write equipment" ON public.equipment FOR ALL
  USING (public.is_pak_macron_admin())
  WITH CHECK (public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Public read projects" ON public.projects;
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write projects" ON public.projects;
CREATE POLICY "Admin write projects" ON public.projects FOR ALL
  USING (public.is_pak_macron_admin())
  WITH CHECK (public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Public read reviews" ON public.reviews;
CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write reviews" ON public.reviews;
CREATE POLICY "Admin write reviews" ON public.reviews FOR ALL
  USING (public.is_pak_macron_admin())
  WITH CHECK (public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Public read media" ON public.media;
CREATE POLICY "Public read media" ON public.media FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin write media" ON public.media;
CREATE POLICY "Admin write media" ON public.media FOR ALL
  USING (public.is_pak_macron_admin())
  WITH CHECK (public.is_pak_macron_admin());

-- Leads & Bookings (Visitors can submit; Admins can read/update/delete)
DROP POLICY IF EXISTS "Public insert leads" ON public.leads;
CREATE POLICY "Public insert leads" ON public.leads FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Admin manage leads" ON public.leads;
CREATE POLICY "Admin manage leads" ON public.leads FOR SELECT USING (public.is_pak_macron_admin());
DROP POLICY IF EXISTS "Admin update leads" ON public.leads;
CREATE POLICY "Admin update leads" ON public.leads FOR UPDATE
  USING (public.is_pak_macron_admin()) WITH CHECK (public.is_pak_macron_admin());
DROP POLICY IF EXISTS "Admin delete leads" ON public.leads;
CREATE POLICY "Admin delete leads" ON public.leads FOR DELETE USING (public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Public insert bookings" ON public.bookings;
CREATE POLICY "Public insert bookings" ON public.bookings FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Admin read bookings" ON public.bookings;
CREATE POLICY "Admin read bookings" ON public.bookings FOR SELECT
  USING (public.is_pak_macron_admin() OR (auth.uid() IS NOT NULL AND owner_id = auth.uid()::text));
DROP POLICY IF EXISTS "Admin update bookings" ON public.bookings;
CREATE POLICY "Admin update bookings" ON public.bookings FOR UPDATE
  USING (public.is_pak_macron_admin()) WITH CHECK (public.is_pak_macron_admin());
DROP POLICY IF EXISTS "Admin delete bookings" ON public.bookings;
CREATE POLICY "Admin delete bookings" ON public.bookings FOR DELETE USING (public.is_pak_macron_admin());

-- Calculator Quotes
DROP POLICY IF EXISTS "Public insert quotes" ON public.quotes;
CREATE POLICY "Public insert quotes" ON public.quotes FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Admin read quotes" ON public.quotes;
CREATE POLICY "Admin read quotes" ON public.quotes FOR SELECT
  USING (public.is_pak_macron_admin() OR (auth.uid() IS NOT NULL AND owner_id = auth.uid()::text));
DROP POLICY IF EXISTS "Admin delete quotes" ON public.quotes;
CREATE POLICY "Admin delete quotes" ON public.quotes FOR DELETE
  USING (public.is_pak_macron_admin() OR (auth.uid() IS NOT NULL AND owner_id = auth.uid()::text));

-- Backups (Admin only)
DROP POLICY IF EXISTS "Admin manage backups" ON public.backups;
CREATE POLICY "Admin manage backups" ON public.backups FOR ALL
  USING (public.is_pak_macron_admin())
  WITH CHECK (public.is_pak_macron_admin());

-- Admin Emails & Access Requests
DROP POLICY IF EXISTS "Read admin_emails" ON public.admin_emails;
CREATE POLICY "Read admin_emails" ON public.admin_emails FOR SELECT
  USING (
    public.is_pak_macron_admin()
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
DROP POLICY IF EXISTS "Super admin write admin_emails" ON public.admin_emails;
CREATE POLICY "Super admin write admin_emails" ON public.admin_emails FOR ALL
  USING (public.is_pak_macron_super_admin())
  WITH CHECK (public.is_pak_macron_super_admin());

DROP POLICY IF EXISTS "Self insert access_requests" ON public.access_requests;
CREATE POLICY "Self insert access_requests" ON public.access_requests FOR INSERT
  WITH CHECK (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
DROP POLICY IF EXISTS "Self update access_requests" ON public.access_requests;
CREATE POLICY "Self update access_requests" ON public.access_requests FOR UPDATE
  USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  WITH CHECK (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
DROP POLICY IF EXISTS "Super admin manage access_requests" ON public.access_requests;
CREATE POLICY "Super admin manage access_requests" ON public.access_requests FOR SELECT
  USING (public.is_pak_macron_super_admin());
DROP POLICY IF EXISTS "Super admin delete access_requests" ON public.access_requests;
CREATE POLICY "Super admin delete access_requests" ON public.access_requests FOR DELETE
  USING (public.is_pak_macron_super_admin());

-- 8. Seed super admin emails into admin_emails
INSERT INTO public.admin_emails (email, label, role, added_by)
VALUES
  ('hasnainqura11@gmail.com', 'Owner (Super Admin)', 'admin', 'system'),
  ('hasnainali.hasnainq11@gmail.com', 'Owner (Super Admin)', 'admin', 'system'),
  ('hasnainaliqura@gmail.com', 'Owner (Super Admin)', 'admin', 'system')
ON CONFLICT (email) DO NOTHING;

-- 9. Optional Supabase Storage Bucket for Photos (Public Read, Admin Upload)
INSERT INTO storage.buckets (id, name, public)
VALUES ('pak-macron-media', 'pak-macron-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read pak-macron-media" ON storage.objects;
CREATE POLICY "Public read pak-macron-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'pak-macron-media');

DROP POLICY IF EXISTS "Admin upload pak-macron-media" ON storage.objects;
CREATE POLICY "Admin upload pak-macron-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'pak-macron-media' AND public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Admin update pak-macron-media" ON storage.objects;
CREATE POLICY "Admin update pak-macron-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'pak-macron-media' AND public.is_pak_macron_admin());

DROP POLICY IF EXISTS "Admin delete pak-macron-media" ON storage.objects;
CREATE POLICY "Admin delete pak-macron-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'pak-macron-media' AND public.is_pak_macron_admin());
