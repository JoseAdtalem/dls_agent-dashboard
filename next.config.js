/** @type {import('next').NextConfig} */
const isStaticExport = process.env.STATIC_EXPORT === "true";

const nextConfig = {
  ...(isStaticExport ? { output: "export" } : {}),
  // Emit /admin/index.html instead of /admin.html so static hosts resolve /admin/ correctly.
  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

module.exports = nextConfig;
