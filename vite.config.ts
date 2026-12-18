import { defineConfig } from "vite";
export default defineConfig({
  plugins: [
    {
      name: "release-metadata",
      transformIndexHtml(html) {
        const site = process.env.SITE_URL;
        if (!site) return html;
        const url = new URL(site);
        if (url.protocol !== "https:" || url.href !== url.origin + "/") {
          throw new Error("SITE_URL должен указывать на корень HTTPS-сайта");
        }
        return html
          .replace(
            'content="/preview.jpg"',
            `content="${url.origin}/preview.jpg"`,
          )
          .replace(
            "</head>",
            `<meta property="og:url" content="${url.href}" /></head>`,
          );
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
