import { dehydrate } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";

import { AppProviders } from "@/app/AppProviders";
import { AppRoutes } from "@/app/AppRoutes";
import { createAppQueryClient } from "@/app/queryClient";
import { createServerSupabaseClient } from "@/integrations/supabase/server";
import { prefetchPublicRouteData } from "@/ssr/prefetch";

interface HelmetContextShape {
  helmet?: {
    title?: { toString: () => string };
    priority?: { toString: () => string };
    meta?: { toString: () => string };
    link?: { toString: () => string };
    script?: { toString: () => string };
  };
}

export interface RequestMeta {
  origin?: string;
}

export interface RenderResult {
  appHtml: string;
  head: string;
  dehydratedState: ReturnType<typeof dehydrate>;
  status: number;
}

export async function render(url: string, _requestMeta: RequestMeta = {}): Promise<RenderResult> {
  const queryClient = createAppQueryClient();
  const helmetContext: HelmetContextShape = {};

  const { status } = await prefetchPublicRouteData({
    url,
    queryClient,
    supabase: createServerSupabaseClient(),
  });

  const dehydratedState = dehydrate(queryClient);

  const appHtml = renderToString(
    <StaticRouter location={url}>
      <AppProviders
        queryClient={queryClient}
        dehydratedState={dehydratedState}
        helmetContext={helmetContext}
      >
        <AppRoutes />
      </AppProviders>
    </StaticRouter>,
  );

  const helmet = helmetContext.helmet;
  const head = [
    helmet?.title?.toString(),
    helmet?.priority?.toString(),
    helmet?.meta?.toString(),
    helmet?.link?.toString(),
    helmet?.script?.toString(),
  ]
    .filter(Boolean)
    .join("\n");

  return {
    appHtml,
    head,
    dehydratedState,
    status,
  };
}
