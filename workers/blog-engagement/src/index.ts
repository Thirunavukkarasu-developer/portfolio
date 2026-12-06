interface Env {
  DB: D1Database;
  ALLOWED_ORIGIN: string;
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const requestOrigin = request.headers.get("Origin") || "";
    const allowedOrigins = [env.ALLOWED_ORIGIN, "http://localhost:4321"];
    const origin = allowedOrigins.includes(requestOrigin)
      ? requestOrigin
      : env.ALLOWED_ORIGIN;
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    try {
      // GET /api/views/:slug
      const viewsMatch = url.pathname.match(/^\/api\/views\/(.+)$/);
      if (viewsMatch) {
        const slug = decodeURIComponent(viewsMatch[1]);

        if (request.method === "GET") {
          const row = await env.DB.prepare(
            "SELECT view_count FROM blog_views WHERE slug = ?"
          )
            .bind(slug)
            .first<{ view_count: number }>();
          return Response.json({ views: row?.view_count ?? 0 }, { headers });
        }

        if (request.method === "POST") {
          await env.DB.prepare(
            `INSERT INTO blog_views (slug, view_count, last_viewed_at)
             VALUES (?, 1, datetime('now'))
             ON CONFLICT(slug)
             DO UPDATE SET view_count = view_count + 1, last_viewed_at = datetime('now')`
          )
            .bind(slug)
            .run();
          const row = await env.DB.prepare(
            "SELECT view_count FROM blog_views WHERE slug = ?"
          )
            .bind(slug)
            .first<{ view_count: number }>();
          return Response.json(
            { success: true, views: row?.view_count ?? 1 },
            { headers }
          );
        }
      }

      // GET/POST /api/claps/:slug
      const clapsMatch = url.pathname.match(/^\/api\/claps\/(.+)$/);
      if (clapsMatch) {
        const slug = decodeURIComponent(clapsMatch[1]);

        if (request.method === "GET") {
          const row = await env.DB.prepare(
            "SELECT clap_count FROM blog_claps WHERE slug = ?"
          )
            .bind(slug)
            .first<{ clap_count: number }>();
          return Response.json({ claps: row?.clap_count ?? 0 }, { headers });
        }

        if (request.method === "POST") {
          const body = await request.json<{ count: number }>();
          const count = Math.min(Math.max(body.count || 1, 1), 50);
          await env.DB.prepare(
            `INSERT INTO blog_claps (slug, clap_count)
             VALUES (?, ?)
             ON CONFLICT(slug)
             DO UPDATE SET clap_count = clap_count + ?`
          )
            .bind(slug, count, count)
            .run();
          const row = await env.DB.prepare(
            "SELECT clap_count FROM blog_claps WHERE slug = ?"
          )
            .bind(slug)
            .first<{ clap_count: number }>();
          return Response.json(
            { success: true, claps: row?.clap_count ?? count },
            { headers }
          );
        }
      }

      return new Response("Not Found", { status: 404, headers });
    } catch (error) {
      return Response.json(
        { error: "Internal Server Error" },
        { status: 500, headers }
      );
    }
  },
};
