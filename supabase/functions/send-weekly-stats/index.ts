import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DesignerWithStats {
  designer_id: string;
  email: string;
  full_name: string;
  views: number;
  clicks: number;
  contacts: number;
  favorites: number;
  prev_views: number;
  prev_clicks: number;
  prev_contacts: number;
  prev_favorites: number;
}

function formatTrend(current: number, previous: number): string {
  if (previous === 0) {
    return current > 0 ? '(neu)' : '';
  }
  const diff = current - previous;
  if (diff === 0) return '(±0)';
  return diff > 0 ? `(+${diff})` : `(${diff})`;
}

function generateEmailHtml(designer: DesignerWithStats): string {
  const designerName = designer.full_name || 'Designer';
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Deine Wochenstatistik</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="font-size: 24px; margin-bottom: 24px;">Hallo ${designerName}! 👋</h1>
  
  <p style="color: #666; margin-bottom: 24px;">Hier ist dein Wochenrückblick:</p>
  
  <div style="background: #f9fafb; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
          <strong>👁️ Profilansichten</strong>
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
          <strong>${designer.views}</strong> <span style="color: #666;">${formatTrend(designer.views, designer.prev_views)}</span>
        </td>
      </tr>
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
          <strong>🖱️ Profilklicks</strong>
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
          <strong>${designer.clicks}</strong> <span style="color: #666;">${formatTrend(designer.clicks, designer.prev_clicks)}</span>
        </td>
      </tr>
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
          <strong>💬 Kontaktanfragen</strong>
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
          <strong>${designer.contacts}</strong> <span style="color: #666;">${formatTrend(designer.contacts, designer.prev_contacts)}</span>
        </td>
      </tr>
      <tr>
        <td style="padding: 12px 0;">
          <strong>❤️ Merklisten-Einträge</strong>
        </td>
        <td style="padding: 12px 0; text-align: right;">
          <strong>${designer.favorites}</strong> <span style="color: #666;">${formatTrend(designer.favorites, designer.prev_favorites)}</span>
        </td>
      </tr>
    </table>
  </div>
  
  <a href="https://designer-finder.com/dashboard" style="display: inline-block; background: #0f172a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
    Statistik im Dashboard ansehen
  </a>
  
  <p style="color: #999; font-size: 12px; margin-top: 32px;">
    Du erhältst diese E-Mail, weil du ein Profil auf DesignerFinder hast.
  </p>
</body>
</html>
  `;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const supabasePublishableKey = Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || '';

    // --- Authentication: allow service-role / anon-key cron calls or admin users ---
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const isServiceCall = token === supabaseServiceKey || token === supabaseAnonKey || token === supabasePublishableKey;

    if (!isServiceCall) {
      const authClient = createClient(supabaseUrl, supabaseAnonKey || supabasePublishableKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: claims, error: claimsError } = await authClient.auth.getClaims(token);
      if (claimsError || !claims?.claims?.sub) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const adminCheck = createClient(supabaseUrl, supabaseServiceKey);
      const { data: roleData } = await adminCheck
        .from('user_roles')
        .select('role')
        .eq('user_id', claims.claims.sub as string)
        .eq('role', 'admin')
        .maybeSingle();

      if (!roleData) {
        return new Response(
          JSON.stringify({ error: 'Forbidden: admin role required' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      throw new Error('RESEND_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get all visible designers with their emails and stats
    const { data: designers, error: fetchError } = await supabase
      .from('designer_profiles')
      .select(`
        id,
        profiles!inner (
          email,
          full_name
        )
      `)
      .eq('is_visible', true);

    if (fetchError) {
      throw fetchError;
    }

    const results = [];

    for (const designer of designers || []) {
      const { data: statsData } = await supabase.rpc('get_designer_stats', {
        p_designer_id: designer.id,
        p_days: 7,
      });

      const stats = statsData?.[0];
      // profiles is a single object (1:1 relationship via user_id), not an array
      const profile = designer.profiles as unknown as { email: string; full_name: string } | null;

      if (!profile) {
        results.push({ designer_id: designer.id, skipped: 'no_profile' });
        continue;
      }

      // Skip if no activity this week
      if (!stats || (stats.views === 0 && stats.clicks === 0 && stats.contacts === 0 && stats.favorites === 0)) {
        results.push({ designer_id: designer.id, skipped: 'no_activity' });
        continue;
      }

      const designerWithStats: DesignerWithStats = {
        designer_id: designer.id,
        email: profile.email,
        full_name: profile.full_name || '',
        views: Number(stats.views) || 0,
        clicks: Number(stats.clicks) || 0,
        contacts: Number(stats.contacts) || 0,
        favorites: Number(stats.favorites) || 0,
        prev_views: Number(stats.prev_views) || 0,
        prev_clicks: Number(stats.prev_clicks) || 0,
        prev_contacts: Number(stats.prev_contacts) || 0,
        prev_favorites: Number(stats.prev_favorites) || 0,
      };

      // Send email via Resend (with rate limit pause)
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: 'DesignerFinder <noreply@designer-finder.com>',
          to: [designerWithStats.email],
          subject: 'Deine Wochenstatistik auf DesignerFinder',
          html: generateEmailHtml(designerWithStats),
        }),
      });

      if (emailResponse.ok) {
        results.push({ designer_id: designer.id, sent: true });
      } else {
        const errorText = await emailResponse.text();
        console.error(`Failed to send email to ${designerWithStats.email}:`, errorText);
        results.push({ designer_id: designer.id, sent: false, error: errorText });
      }

      // Resend rate limit: max 2 requests/second → wait 600ms between emails
      await sleep(600);
    }

    console.log('Weekly stats emails sent:', results);

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: designers?.length || 0,
        results 
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(
      JSON.stringify({ success: false, error: String(err) }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
