/** @type {import('next').NextConfig} */
const nextConfig = {
  // This app is a client-rendered dashboard (auth lives in localStorage), so
  // Cache Components / partial prefetching add prerender constraints without a
  // benefit. Keeping them off also keeps `next build` deterministic on Vercel.
  poweredByHeader: false,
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
