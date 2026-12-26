import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              dimensions: false,
              svgo: false,
            },
          },
        ],
        as: "*.js",
      },
    },
  },
  webpack(config) {
    const assetRule = config.module.rules.find(
      (rule: { test?: { test?: (value: string) => boolean } }) =>
        rule.test?.test?.(".svg"),
    );

    if (assetRule && typeof assetRule === "object") {
      config.module.rules.push(
        {
          ...assetRule,
          test: /\.svg$/i,
          resourceQuery: /url/,
        },
        {
          test: /\.svg$/i,
          issuer: assetRule.issuer,
          resourceQuery: {
            not: [
              ...((assetRule.resourceQuery?.not as RegExp[] | undefined) ?? []),
              /url/,
            ],
          },
          use: [
            {
              loader: "@svgr/webpack",
              options: {
                dimensions: false,
                svgo: false,
              },
            },
          ],
        },
      );

      assetRule.exclude = /\.svg$/i;
    }

    return config;
  },
};

export default nextConfig;
