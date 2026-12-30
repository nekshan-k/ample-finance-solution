/** Locales that are not the default. Chosen by the NEXT_LOCALE cookie, as before. */
const otherLocales = ["en-GB", "hi", "id"];

/* Pages are prerendered per locale under /<locale>/…; these rewrites keep public
   URLs unchanged without middleware and without reading cookies at render time. */
const pagePath = "/:path((?!(?:api|_next|icon|en-US|en-GB|hi|id)(?:/|$))(?!.*\\.).+)";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },

  async redirects() {
    const locale = "/:locale(en-US|en-GB|hi|id)";
    return [
      { source: locale, destination: "/", permanent: false },
      { source: `${locale}/:path+`, destination: "/:path+", permanent: false },
    ];
  },

  async rewrites() {
    const forCookie = otherLocales.flatMap((locale) => {
      const has = [{ type: "cookie", key: "NEXT_LOCALE", value: locale }];
      return [
        { source: "/", has, destination: `/${locale}` },
        { source: pagePath, has, destination: `/${locale}/:path` },
      ];
    });
    return {
      beforeFiles: [...forCookie, { source: "/", destination: "/en-US" }, { source: pagePath, destination: "/en-US/:path" }],
    };
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
