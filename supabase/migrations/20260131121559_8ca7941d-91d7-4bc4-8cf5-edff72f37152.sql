-- Create shared_lists table for shareable favorites
CREATE TABLE public.shared_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_code text UNIQUE NOT NULL,
  designer_ids uuid[] NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  expires_at timestamptz DEFAULT (now() + interval '30 days')
);

-- Enable Row Level Security
ALTER TABLE public.shared_lists ENABLE ROW LEVEL SECURITY;

-- Anyone can view shared lists (public links)
CREATE POLICY "Anyone can view shared lists"
  ON public.shared_lists FOR SELECT
  USING (true);

-- Anyone can create shared lists (including guests)
CREATE POLICY "Anyone can create shared lists"
  ON public.shared_lists FOR INSERT
  WITH CHECK (true);

-- Create index on share_code for fast lookups
CREATE INDEX idx_shared_lists_share_code ON public.shared_lists(share_code);