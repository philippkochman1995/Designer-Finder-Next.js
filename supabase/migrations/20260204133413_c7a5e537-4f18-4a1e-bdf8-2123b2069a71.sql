-- Create enum for event types
CREATE TYPE profile_event_type AS ENUM (
  'view',
  'page_one',
  'slideshow',
  'click',
  'contact',
  'favorite'
);

-- Create raw analytics table
CREATE TABLE profile_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  designer_id uuid NOT NULL REFERENCES designer_profiles(id) ON DELETE CASCADE,
  event_type profile_event_type NOT NULL,
  viewer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX idx_analytics_designer_date 
  ON profile_analytics(designer_id, created_at DESC);
CREATE INDEX idx_analytics_cleanup 
  ON profile_analytics(created_at);

-- Create daily aggregation table
CREATE TABLE profile_analytics_daily (
  designer_id uuid NOT NULL REFERENCES designer_profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  views integer NOT NULL DEFAULT 0,
  page_ones integer NOT NULL DEFAULT 0,
  slideshows integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0,
  contacts integer NOT NULL DEFAULT 0,
  favorites integer NOT NULL DEFAULT 0,
  PRIMARY KEY (designer_id, date)
);

-- Index for time-range queries
CREATE INDEX idx_daily_date ON profile_analytics_daily(date DESC);

-- RLS for profile_analytics
ALTER TABLE profile_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert analytics"
  ON profile_analytics FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Designers can view own analytics"
  ON profile_analytics FOR SELECT
  USING (owns_designer_profile(auth.uid(), designer_id));

-- RLS for profile_analytics_daily
ALTER TABLE profile_analytics_daily ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Designers can view own daily stats"
  ON profile_analytics_daily FOR SELECT
  USING (owns_designer_profile(auth.uid(), designer_id));

-- Aggregation and cleanup function
CREATE OR REPLACE FUNCTION aggregate_and_cleanup_analytics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  aggregated_count integer;
  deleted_count integer;
  cutoff_aggregate date := CURRENT_DATE - INTERVAL '7 days';
  cutoff_delete timestamptz := now() - INTERVAL '90 days';
BEGIN
  -- Aggregate events older than 7 days into daily table
  INSERT INTO profile_analytics_daily (designer_id, date, views, page_ones, slideshows, clicks, contacts, favorites)
  SELECT 
    designer_id,
    created_at::date as date,
    COUNT(*) FILTER (WHERE event_type = 'view'),
    COUNT(*) FILTER (WHERE event_type = 'page_one'),
    COUNT(*) FILTER (WHERE event_type = 'slideshow'),
    COUNT(*) FILTER (WHERE event_type = 'click'),
    COUNT(*) FILTER (WHERE event_type = 'contact'),
    COUNT(*) FILTER (WHERE event_type = 'favorite')
  FROM profile_analytics
  WHERE created_at::date < cutoff_aggregate
  GROUP BY designer_id, created_at::date
  ON CONFLICT (designer_id, date) DO UPDATE SET
    views = profile_analytics_daily.views + EXCLUDED.views,
    page_ones = profile_analytics_daily.page_ones + EXCLUDED.page_ones,
    slideshows = profile_analytics_daily.slideshows + EXCLUDED.slideshows,
    clicks = profile_analytics_daily.clicks + EXCLUDED.clicks,
    contacts = profile_analytics_daily.contacts + EXCLUDED.contacts,
    favorites = profile_analytics_daily.favorites + EXCLUDED.favorites;
  
  GET DIAGNOSTICS aggregated_count = ROW_COUNT;

  -- Delete raw data older than 90 days
  DELETE FROM profile_analytics
  WHERE created_at < cutoff_delete;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  RETURN jsonb_build_object(
    'aggregated_rows', aggregated_count,
    'deleted_rows', deleted_count,
    'ran_at', now()
  );
END;
$$;

-- Stats query function
CREATE OR REPLACE FUNCTION get_designer_stats(
  p_designer_id uuid,
  p_days integer DEFAULT 7
)
RETURNS TABLE (
  views bigint,
  page_ones bigint,
  slideshows bigint,
  clicks bigint,
  contacts bigint,
  favorites bigint,
  prev_views bigint,
  prev_page_ones bigint,
  prev_slideshows bigint,
  prev_clicks bigint,
  prev_contacts bigint,
  prev_favorites bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  current_start date := CURRENT_DATE - p_days;
  prev_start date := CURRENT_DATE - (p_days * 2);
  prev_end date := CURRENT_DATE - p_days;
BEGIN
  RETURN QUERY
  WITH raw_current AS (
    SELECT 
      COUNT(*) FILTER (WHERE event_type = 'view') as views,
      COUNT(*) FILTER (WHERE event_type = 'page_one') as page_ones,
      COUNT(*) FILTER (WHERE event_type = 'slideshow') as slideshows,
      COUNT(*) FILTER (WHERE event_type = 'click') as clicks,
      COUNT(*) FILTER (WHERE event_type = 'contact') as contacts,
      COUNT(*) FILTER (WHERE event_type = 'favorite') as favorites
    FROM profile_analytics
    WHERE designer_id = p_designer_id
      AND created_at::date >= current_start
  ),
  daily_current AS (
    SELECT
      COALESCE(SUM(views), 0) as views,
      COALESCE(SUM(page_ones), 0) as page_ones,
      COALESCE(SUM(slideshows), 0) as slideshows,
      COALESCE(SUM(clicks), 0) as clicks,
      COALESCE(SUM(contacts), 0) as contacts,
      COALESCE(SUM(favorites), 0) as favorites
    FROM profile_analytics_daily
    WHERE designer_id = p_designer_id
      AND date >= current_start
  ),
  previous_period AS (
    SELECT
      COALESCE(SUM(views), 0) as views,
      COALESCE(SUM(page_ones), 0) as page_ones,
      COALESCE(SUM(slideshows), 0) as slideshows,
      COALESCE(SUM(clicks), 0) as clicks,
      COALESCE(SUM(contacts), 0) as contacts,
      COALESCE(SUM(favorites), 0) as favorites
    FROM profile_analytics_daily
    WHERE designer_id = p_designer_id
      AND date >= prev_start
      AND date < prev_end
  )
  SELECT 
    (rc.views + dc.views)::bigint,
    (rc.page_ones + dc.page_ones)::bigint,
    (rc.slideshows + dc.slideshows)::bigint,
    (rc.clicks + dc.clicks)::bigint,
    (rc.contacts + dc.contacts)::bigint,
    (rc.favorites + dc.favorites)::bigint,
    pp.views::bigint,
    pp.page_ones::bigint,
    pp.slideshows::bigint,
    pp.clicks::bigint,
    pp.contacts::bigint,
    pp.favorites::bigint
  FROM raw_current rc, daily_current dc, previous_period pp;
END;
$$;