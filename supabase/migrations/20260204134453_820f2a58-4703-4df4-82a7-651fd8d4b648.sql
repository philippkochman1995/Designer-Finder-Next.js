
-- Fix the get_designer_stats function - column name ambiguity issue
CREATE OR REPLACE FUNCTION public.get_designer_stats(p_designer_id uuid, p_days integer DEFAULT 7)
 RETURNS TABLE(views bigint, page_ones bigint, slideshows bigint, clicks bigint, contacts bigint, favorites bigint, prev_views bigint, prev_page_ones bigint, prev_slideshows bigint, prev_clicks bigint, prev_contacts bigint, prev_favorites bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  current_start date := CURRENT_DATE - p_days;
  prev_start date := CURRENT_DATE - (p_days * 2);
  prev_end date := CURRENT_DATE - p_days;
BEGIN
  RETURN QUERY
  WITH raw_current AS (
    SELECT 
      COUNT(*) FILTER (WHERE pa.event_type = 'view') as v,
      COUNT(*) FILTER (WHERE pa.event_type = 'page_one') as po,
      COUNT(*) FILTER (WHERE pa.event_type = 'slideshow') as sl,
      COUNT(*) FILTER (WHERE pa.event_type = 'click') as cl,
      COUNT(*) FILTER (WHERE pa.event_type = 'contact') as co,
      COUNT(*) FILTER (WHERE pa.event_type = 'favorite') as fa
    FROM profile_analytics pa
    WHERE pa.designer_id = p_designer_id
      AND pa.created_at::date >= current_start
  ),
  daily_current AS (
    SELECT
      COALESCE(SUM(pad.views), 0) as v,
      COALESCE(SUM(pad.page_ones), 0) as po,
      COALESCE(SUM(pad.slideshows), 0) as sl,
      COALESCE(SUM(pad.clicks), 0) as cl,
      COALESCE(SUM(pad.contacts), 0) as co,
      COALESCE(SUM(pad.favorites), 0) as fa
    FROM profile_analytics_daily pad
    WHERE pad.designer_id = p_designer_id
      AND pad.date >= current_start
  ),
  previous_period AS (
    SELECT
      COALESCE(SUM(pad.views), 0) as v,
      COALESCE(SUM(pad.page_ones), 0) as po,
      COALESCE(SUM(pad.slideshows), 0) as sl,
      COALESCE(SUM(pad.clicks), 0) as cl,
      COALESCE(SUM(pad.contacts), 0) as co,
      COALESCE(SUM(pad.favorites), 0) as fa
    FROM profile_analytics_daily pad
    WHERE pad.designer_id = p_designer_id
      AND pad.date >= prev_start
      AND pad.date < prev_end
  )
  SELECT 
    (rc.v + dc.v)::bigint,
    (rc.po + dc.po)::bigint,
    (rc.sl + dc.sl)::bigint,
    (rc.cl + dc.cl)::bigint,
    (rc.co + dc.co)::bigint,
    (rc.fa + dc.fa)::bigint,
    pp.v::bigint,
    pp.po::bigint,
    pp.sl::bigint,
    pp.cl::bigint,
    pp.co::bigint,
    pp.fa::bigint
  FROM raw_current rc, daily_current dc, previous_period pp;
END;
$function$;
