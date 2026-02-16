
-- 1. Create hero-images storage bucket (public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('hero-images', 'hero-images', true);

-- Storage policies for hero-images bucket
CREATE POLICY "Hero images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'hero-images');

CREATE POLICY "Admins can upload hero images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'hero-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update hero images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'hero-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete hero images"
ON storage.objects FOR DELETE
USING (bucket_id = 'hero-images' AND public.has_role(auth.uid(), 'admin'));

-- 2. Create hero_images table
CREATE TABLE public.hero_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  designer_id uuid NOT NULL REFERENCES public.designer_profiles(id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hero_images ENABLE ROW LEVEL SECURITY;

-- RLS: Everyone can read
CREATE POLICY "Anyone can view hero images"
ON public.hero_images FOR SELECT
USING (true);

-- RLS: Only admins can insert
CREATE POLICY "Admins can insert hero images"
ON public.hero_images FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- RLS: Only admins can update
CREATE POLICY "Admins can update hero images"
ON public.hero_images FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- RLS: Only admins can delete
CREATE POLICY "Admins can delete hero images"
ON public.hero_images FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));
