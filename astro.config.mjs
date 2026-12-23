import { defineConfig, fontProviders } from "astro/config"
import { unified } from "@astrojs/markdown-remark"
import remarkBreaks from "remark-breaks"
import rehypeCallouts from "rehype-callouts"
import rehypeRemoveComments from "rehype-remove-comments"

export default defineConfig({
  site: "https://mpmp.wedding",
  // /travel is served from travel.html, so every URL guests already have still works.
  build: { format: "file" },
  trailingSlash: "never",
  compressHTML: true,
  devToolbar: { enabled: false },
  image: { layout: "constrained", responsiveStyles: true },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Cormorant Garamond",
      cssVariable: "--font-header",
      weights: [500, 600],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "EB Garamond",
      cssVariable: "--font-body",
      weights: ["400 800"],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
  ],
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      remarkPlugins: [remarkBreaks], // a single line break in Obsidian stays a line break
      rehypePlugins: [
        [rehypeCallouts, { theme: "obsidian" }], // > [!info] and > [!tip] boxes
        rehypeRemoveComments, // keeps <!-- notes to ourselves --> off the public site
      ],
    }),
  },
})
