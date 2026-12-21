-- ============================================================================
-- Vyapar Hindi Multi-Tenant Seed for Shared Saurashtra Trust PostgreSQL DB
-- Compatible with: C:\projects\Janmabhoomi\janmabhoomi\backend\prisma\schema.prisma
-- Safe to run multiple times (idempotent ON CONFLICT DO UPDATE).
-- ============================================================================

-- 1. Register Vyapar Hindi Publication (code: VH)
INSERT INTO publications (
  id,
  code,
  slug,
  publication_type,
  name_en,
  name_gu,
  tagline_en,
  tagline_gu,
  frequency_en,
  frequency_gu,
  established_year,
  primary_city,
  website_url,
  epaper_url,
  logo_placeholder_code,
  epaper_free_preview_pages,
  settings,
  status,
  created_at,
  updated_at
) VALUES (
  'pub-vyapar-hindi',
  'VH',
  'vyapar-hindi',
  'WEEKLY_NEWSPAPER',
  'Vyapar Hindi',
  'व्यापार हिंदी',
  'Business, Industry, Textiles & Commodity Journalism',
  'व्यापार, उद्योग, टेक्सटाइल और कमोडिटी की विश्वसनीय पत्रकारिता',
  'Weekly Broadsheet + Daily Digital Updates',
  'साप्ताहिक ई-पेपर एवं दैनिक व्यापार समाचार',
  1986,
  'Mumbai',
  'https://vyaparhindi.com',
  'https://vyaparhindi.com/epaper',
  'व्यापार',
  1,
  '{"defaultLanguage":"hi","supportedLanguages":["hi","en"],"nameHi":"व्यापार हिंदी","taglineHi":"व्यापार, उद्योग, टेक्सटाइल और कमोडिटी समाचार","annualPriceInr":250}'::jsonb,
  'ACTIVE',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  name_en = EXCLUDED.name_en,
  name_gu = EXCLUDED.name_gu,
  tagline_en = EXCLUDED.tagline_en,
  tagline_gu = EXCLUDED.tagline_gu,
  epaper_free_preview_pages = EXCLUDED.epaper_free_preview_pages,
  settings = EXCLUDED.settings,
  status = 'ACTIVE',
  updated_at = NOW();

-- 2. Register Vyapar Hindi Business & Trade Categories
-- Note: name_gu column stores native Devanagari label when consumed by Vyapar Hindi
-- until a dedicated name_hi migration is added.
INSERT INTO categories (id, slug, name_en, name_gu, display_order, is_active, created_at, updated_at)
VALUES
  ('cat-mukhya-samachar', 'mukhya-samachar', 'Main News', 'मुख्य समाचार', 1, true, NOW(), NOW()),
  ('cat-udyog', 'udyog', 'Industry & Business', 'उद्योग', 2, true, NOW(), NOW()),
  ('cat-corporate', 'corporate', 'Corporate', 'कॉर्पोरेट', 3, true, NOW(), NOW()),
  ('cat-company-news', 'company-news', 'Company News', 'कंपनी समाचार', 4, true, NOW(), NOW()),
  ('cat-commodity', 'commodity', 'Commodities', 'कमोडिटी', 5, true, NOW(), NOW()),
  ('cat-textile', 'textile', 'Textiles', 'टेक्सटाइल', 6, true, NOW(), NOW()),
  ('cat-vyapar-textile', 'vyapar-textile', 'Vyapar Textile', 'व्यापार टेक्सटाइल', 7, true, NOW(), NOW()),
  ('cat-editorial-hi', 'editorial', 'Editorial', 'संपादकीय', 8, true, NOW(), NOW()),
  ('cat-columns-hi', 'columns', 'Columns', 'स्तंभ लेख', 9, true, NOW(), NOW()),
  ('cat-budget', 'budget', 'Budget & Policy', 'बजट', 10, true, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
  name_en = EXCLUDED.name_en,
  name_gu = EXCLUDED.name_gu,
  display_order = EXCLUDED.display_order,
  is_active = true,
  updated_at = NOW();

-- 3. Bind Categories to pub-vyapar-hindi
INSERT INTO publication_categories (publication_id, category_id, display_order, is_nav_visible)
VALUES
  ('pub-vyapar-hindi', 'cat-mukhya-samachar', 1, true),
  ('pub-vyapar-hindi', 'cat-udyog', 2, true),
  ('pub-vyapar-hindi', 'cat-corporate', 3, true),
  ('pub-vyapar-hindi', 'cat-company-news', 4, true),
  ('pub-vyapar-hindi', 'cat-commodity', 5, true),
  ('pub-vyapar-hindi', 'cat-textile', 6, true),
  ('pub-vyapar-hindi', 'cat-vyapar-textile', 7, true),
  ('pub-vyapar-hindi', 'cat-editorial-hi', 8, true),
  ('pub-vyapar-hindi', 'cat-columns-hi', 9, true),
  ('pub-vyapar-hindi', 'cat-budget', 10, true)
ON CONFLICT (publication_id, category_id) DO UPDATE SET
  display_order = EXCLUDED.display_order,
  is_nav_visible = EXCLUDED.is_nav_visible;

-- 4. Vyapar Hindi Annual e-Paper Subscription Plan (₹250 / Year)
INSERT INTO subscription_plans (
  id,
  publication_id,
  code,
  name_en,
  name_gu,
  description_en,
  description_gu,
  price_inr,
  billing_interval,
  duration_days,
  features_en,
  features_gu,
  is_active,
  created_at,
  updated_at
) VALUES (
  'plan-vh-annual-250',
  'pub-vyapar-hindi',
  'VH_EPAPER_ANNUAL',
  'Vyapar Hindi Digital e-Paper (1 Year)',
  'व्यापार हिंदी डिजिटल ई-पेपर (वार्षिक)',
  'Full access to all 10 broadsheet pages, Digital Text View, PDF download, and archive for 365 days.',
  'सभी 10 पृष्ठों का ई-पेपर, डिजिटल टेक्स्ट रीडर, पीडीएफ डाउनलोड और 1 वर्ष का आर्काइव एक्सेस।',
  250.00,
  'YEARLY',
  365,
  '["All 10 Broadsheet Pages","Clean Digital Text Reader","PDF Download & Print Archive","Ad-light Business Reading"]'::jsonb,
  '["सभी 10 ई-पेपर पृष्ठ","साफ़ डिजिटल टेक्स्ट रीडर","पीडीएफ डाउनलोड व आर्काइव","मोबाइल व डेस्कटॉप एक्सेस"]'::jsonb,
  true,
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  price_inr = EXCLUDED.price_inr,
  is_active = true,
  updated_at = NOW();
