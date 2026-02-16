
-- Add toggle columns for hiding verified badges
ALTER TABLE public.designer_profiles
ADD COLUMN IF NOT EXISTS show_student boolean NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS show_award_winner boolean NOT NULL DEFAULT true;
