import { defineConfig } from "vite";
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined;
if (
  site &&
  (site.protocol !== "https:" ||
    site.username ||
    site.password ||
    !site.pathname.endsWith("/") ||
    site.href !== site.origin + site.pathname)
) {
  throw new Error(
    "SITE_URL должен быть HTTPS-адресом каталога с завершающим /",
  );
}

export default defineConfig({
  base: site?.pathname ?? "/",
  plugins: [
    {
      name: "release-metadata",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          if (!site) return html;
          return html
            .replace(
              'content="/preview.jpg"',
              `content="${new URL("preview.jpg", site).href}"`,
            )
            .replace(
              "</head>",
              `<meta property="og:url" content="${site.href}" /></head>`,
            );
        },
      },
    },
  ],
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/attachments/**",
        "**/*.pdf",
        "**/work/**",
        "**/output/**",
      ],
    },
  },
});
