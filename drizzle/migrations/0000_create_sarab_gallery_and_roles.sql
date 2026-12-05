CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.sarab_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_name text NOT NULL DEFAULT 'ذكريات سرب 🐝',
  title text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT 'الرياض — أكاديمية طويق',
  image_url text,
  storage_path text,
  width integer,
  height integer,
  sort_order integer NOT NULL DEFAULT 0,
  is_cover boolean NOT NULL DEFAULT false,
  taken_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX sarab_photos_sort_order_idx ON public.sarab_photos (sort_order ASC, taken_at DESC);

GRANT SELECT ON public.sarab_photos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sarab_photos TO authenticated;
GRANT ALL ON public.sarab_photos TO service_role;

ALTER TABLE public.sarab_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view SARAB gallery photos"
ON public.sarab_photos
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert SARAB gallery photos"
ON public.sarab_photos
FOR INSERT
TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update SARAB gallery photos"
ON public.sarab_photos
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete SARAB gallery photos"
ON public.sarab_photos
FOR DELETE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can view sarab-gallery objects"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'sarab-gallery' AND (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can upload to sarab-gallery"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'sarab-gallery' AND (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update sarab-gallery objects"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'sarab-gallery' AND (select public.has_role((select auth.uid()), 'admin')))
WITH CHECK (bucket_id = 'sarab-gallery' AND (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete sarab-gallery objects"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'sarab-gallery' AND (select public.has_role((select auth.uid()), 'admin')));

INSERT INTO public.sarab_photos (album_name, title, caption, location, image_url, storage_path, width, height, sort_order, is_cover, taken_at)
VALUES
  (
    'ذكريات سرب 🐝',
    'جلسة العصف الذهني — فريق سرب',
    'نقاش أفكار فعاليات دفعة 8 وحماس الفريق بأكاديمية طويق',
    'الرياض — أكاديمية طويق',
    '/__l5e/assets-v1/758dd0c6-3c0c-4557-8209-fa08df775382/sarab-team-circle-2.jpg',
    NULL,
    1280,
    960,
    0,
    true,
    '2026-11-18T19:40:00+03:00'
  ),
  (
    'ذكريات سرب 🐝',
    'اجتماع تنسيق دفعة 8',
    'لحظة توزيع المهام والتخطيط للأنشطة التفاعلية وتجارب الذكاء الاصطناعي',
    'الرياض — أكاديمية طويق',
    '/__l5e/assets-v1/5d0a8a12-1c2e-4144-9b0b-8b85adec3060/sarab-team-circle-1.jpg',
    NULL,
    1280,
    960,
    1,
    false,
    '2026-11-18T19:55:00+03:00'
  ),
  (
    'ذكريات سرب 🐝',
    'ضيافة لقاء سرب',
    'القهوة السعودية والضيافة قبل بداية اللقاء — مستحيل نبدأ اجتماع بدون قهوة!',
    'الرياض — أكاديمية طويق',
    '/__l5e/assets-v1/689b8a2c-0e09-49c1-b25a-f0b9fad68901/sarab-hospitality-table.jpg',
    NULL,
    960,
    1280,
    2,
    false,
    '2026-11-18T18:30:00+03:00'
  );