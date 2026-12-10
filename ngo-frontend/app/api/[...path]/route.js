// Same-origin bridge from the Next.js app to the private FastAPI service.
// On Vercel the BACKEND_URL variable is injected by the service binding in
// ../vercel.json. Locally, NEXT_PUBLIC_API_URL is used instead so requests go
// straight to uvicorn and this route is never hit.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

async function proxy(request, context) {
  const base = (process.env.BACKEND_URL || "").replace(/\/+$/, "");
  if (!base) {
    return Response.json(
      { detail: "Backend URL is not configured (BACKEND_URL)." },
      { status: 502 }
    );
  }

  const { path = [] } = await context.params;
  const target = new URL(`${base}/${path.join("/")}`);
  target.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  // Let undici negotiate compression; otherwise it may decompress the body
  // while we forward a stale content-encoding header.
  headers.delete("accept-encoding");
  for (const name of HOP_BY_HOP) headers.delete(name);
  headers.delete("host");
  headers.delete("content-length");

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
    cache: "no-store",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
    // Required by Node's fetch when the body is a stream.
    init.duplex = "half";
  }

  let upstream;
  try {
    upstream = await fetch(target, init);
  } catch {
    return Response.json(
      { detail: "The API service is unreachable. Please try again." },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers(upstream.headers);
  for (const name of HOP_BY_HOP) responseHeaders.delete(name);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export {
  proxy as DELETE,
  proxy as GET,
  proxy as HEAD,
  proxy as OPTIONS,
  proxy as PATCH,
  proxy as POST,
  proxy as PUT,
};
