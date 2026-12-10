/** @type {import('next').NextConfig} */
const nextConfig = {
  // This app is a client-rendered dashboard (auth lives in localStorage), so
  // Cache Components / partial prefetching add prerender constraints without a
  // benefit. Keeping them off also keeps `next build` deterministic on Vercel.
  poweredByHeader: false,
  // The dev server is usually opened as localhost; allow the numeric loopback
  // alias too so client bundles and HMR are never blocked.
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
