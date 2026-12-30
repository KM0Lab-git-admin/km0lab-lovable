import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { isUnavailableMunicipalCatalogue } from "./publicRewardsResponse.ts";
import { isReadOnlyPublicRequest } from "./readOnlyRoutes.ts";

/** Production business API. Keep in step with BUSINESS_API_HOST in src/lib/businessApi.ts. */
const UPSTREAM = "https://api.km0lab.com";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const marker = "/rewards-api";
    const idx = url.pathname.indexOf(marker);
    let rawPath = idx >= 0 ? url.pathname.slice(idx + marker.length) : "";
    // The Supabase gateway sometimes URL-encodes the entire subpath, turning
    // `?` into `%3F`. Decode so we can properly split path from query string.
    rawPath = decodeURIComponent(rawPath);
    const qIdx = rawPath.indexOf("?");
    const subpath = qIdx >= 0 ? rawPath.slice(0, qIdx) : rawPath;
    const inlineSearch = qIdx >= 0 ? rawPath.slice(qIdx) : "";
    const search = url.search || inlineSearch;

    // Nothing but public reads ever reaches production.
    if (!isReadOnlyPublicRequest(req.method, subpath)) {
      return new Response(JSON.stringify({ error: "Read-only proxy: only public GET routes are allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json", Allow: "GET, OPTIONS" },
      });
    }

    const target = `${UPSTREAM}${subpath}${search}`;
    const apiRes = await fetch(target, { method: "GET", headers: { Accept: "application/json" } });

    const respBody = await apiRes.arrayBuffer();
    if (isUnavailableMunicipalCatalogue(
      req.method, new URL(target), apiRes.status, new TextDecoder().decode(respBody),
    )) {
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!apiRes.ok) {
      console.error("Upstream error:", apiRes.status, target);
    }
    return new Response(respBody, {
      status: apiRes.status,
      headers: {
        ...corsHeaders,
        "Content-Type": apiRes.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error("rewards-api error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
