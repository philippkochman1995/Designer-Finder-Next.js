-- =============================================
-- ENUM TYPES
-- =============================================

-- User roles
CREATE TYPE public.app_role AS ENUM ('admin', 'designer', 'customer');

-- Designer professions
CREATE TYPE public.profession_type AS ENUM (
  'grafikdesign', 'webdesign', 'animation', 'illustration',
  'fotografie', 'videografie', '3d_artist'
);

-- Portfolio image industries
CREATE TYPE public.industry_type AS ENUM (
  'events', 'finanzen_recht', 'gesundheit', 'handel',
  'handwerk', 'immobilien', 'kunst_kultur', 'mode',
  'soziales', 'technologie', 'tourismus_gastronomie', 'umwelt'
);

-- Budget levels
CREATE TYPE public.budget_level_type AS ENUM ('€', '€€', '€€€');

-- Market (country)
CREATE TYPE public.market_type AS ENUM ('AT', 'DE');

-- =============================================
-- TABLES
-- =============================================

-- 1. Profiles (base user profile)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. User roles (separate table for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- 3. Designer profiles (extended designer data)
CREATE TABLE public.designer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  profession profession_type NOT NULL,
  tagline TEXT,
  bio TEXT,
  years_experience TEXT,
  budget_level budget_level_type NOT NULL DEFAULT '€€',
  street TEXT,
  postal_code TEXT,
  city TEXT,
  bundesland TEXT,
  market market_type NOT NULL DEFAULT 'AT',
  website TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_award_winner BOOLEAN NOT NULL DEFAULT false,
  is_student BOOLEAN NOT NULL DEFAULT false,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Portfolio images (with industry tags)
CREATE TABLE public.portfolio_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  designer_id UUID NOT NULL REFERENCES public.designer_profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  industry industry_type NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. Favorites (user watchlist)
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  designer_id UUID NOT NULL REFERENCES public.designer_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, designer_id)
);

-- 6. Contact requests
CREATE TABLE public.contact_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  designer_id UUID NOT NULL REFERENCES public.designer_profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX idx_designer_profiles_profession ON public.designer_profiles(profession);
CREATE INDEX idx_designer_profiles_budget ON public.designer_profiles(budget_level);
CREATE INDEX idx_designer_profiles_bundesland ON public.designer_profiles(bundesland);
CREATE INDEX idx_designer_profiles_market ON public.designer_profiles(market);
CREATE INDEX idx_designer_profiles_visible ON public.designer_profiles(is_visible);
CREATE INDEX idx_portfolio_images_designer ON public.portfolio_images(designer_id);
CREATE INDEX idx_portfolio_images_industry ON public.portfolio_images(industry);
CREATE INDEX idx_favorites_user ON public.favorites(user_id);
CREATE INDEX idx_contact_requests_designer ON public.contact_requests(designer_id);

-- =============================================
-- SECURITY DEFINER FUNCTIONS (for RLS)
-- =============================================

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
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

-- Check if user owns a designer profile
CREATE OR REPLACE FUNCTION public.owns_designer_profile(_user_id UUID, _designer_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.designer_profiles
    WHERE id = _designer_id
      AND user_id = _user_id
  )
$$;

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

-- USER_ROLES policies
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- DESIGNER_PROFILES policies
CREATE POLICY "Anyone can view visible designer profiles"
  ON public.designer_profiles FOR SELECT
  USING (is_visible = true);

CREATE POLICY "Designers can insert own profile"
  ON public.designer_profiles FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Designers can update own profile"
  ON public.designer_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Designers can delete own profile"
  ON public.designer_profiles FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- PORTFOLIO_IMAGES policies
CREATE POLICY "Anyone can view portfolio images"
  ON public.portfolio_images FOR SELECT
  USING (true);

CREATE POLICY "Designers can insert own images"
  ON public.portfolio_images FOR INSERT
  TO authenticated
  WITH CHECK (public.owns_designer_profile(auth.uid(), designer_id));

CREATE POLICY "Designers can update own images"
  ON public.portfolio_images FOR UPDATE
  TO authenticated
  USING (public.owns_designer_profile(auth.uid(), designer_id));

CREATE POLICY "Designers can delete own images"
  ON public.portfolio_images FOR DELETE
  TO authenticated
  USING (public.owns_designer_profile(auth.uid(), designer_id));

-- FAVORITES policies
CREATE POLICY "Users can view own favorites"
  ON public.favorites FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can add favorites"
  ON public.favorites FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can remove own favorites"
  ON public.favorites FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- CONTACT_REQUESTS policies
CREATE POLICY "Anyone can create contact requests"
  ON public.contact_requests FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Designers can view own contact requests"
  ON public.contact_requests FOR SELECT
  TO authenticated
  USING (public.owns_designer_profile(auth.uid(), designer_id));

CREATE POLICY "Designers can update own contact requests"
  ON public.contact_requests FOR UPDATE
  TO authenticated
  USING (public.owns_designer_profile(auth.uid(), designer_id));

CREATE POLICY "Designers can delete own contact requests"
  ON public.contact_requests FOR DELETE
  TO authenticated
  USING (public.owns_designer_profile(auth.uid(), designer_id));

-- =============================================
-- TRIGGERS
-- =============================================

-- Updated at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_designer_profiles_updated_at
  BEFORE UPDATE ON public.designer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Handle new user signup - create profile and assign customer role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  
  -- Assign default customer role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer');
  
  RETURN NEW;
END;
$$;

-- Trigger on auth.users for new signups
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();