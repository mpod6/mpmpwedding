import { defineConfig, fontProviders } from "astro/config"
import { unified } from "@astrojs/markdown-remark"
import remarkBreaks from "remark-breaks"
import rehypeCallouts from "rehype-callouts"
import rehypeRaw from "rehype-raw"
import rehypeRemoveComments from "rehype-remove-comments"
import { visitParents } from "unist-util-visit-parents"

// Tell browsers how wide each photo shows (see .beside and .prose p > img in global.css),
// so guests never download more than their screen needs. The first photo on a page loads
// right away, the rest on scroll.
const rehypePhotoSizes = () => (tree) => {
  let first = true
  visitParents(tree, "element", (node, parents) => {
    if (node.tagName !== "img" || /^\/|^https?:/.test(node.properties.src)) return
    const beside = parents.some((p) => p.properties?.className?.includes("beside"))
    Object.assign(node.properties, {
      widths: [480, 768, 960, 1440],
      sizes: beside
        ? "(min-width: 80rem) 36.5rem, (min-width: 68rem) 54vw, (min-width: 45rem) 42rem, calc(100vw - 1.25rem)"
        : "(min-width: 53rem) 50rem, calc(100vw - 1.25rem)",
      ...(first && { loading: "eager", fetchpriority: "high" }),
    })
    first = false
  })
}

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
        rehypeRaw, // must come first: lets the plugins below see HTML written in the Markdown
        [rehypeCallouts, { theme: "obsidian" }], // > [!info] and > [!tip] boxes
        rehypeRemoveComments, // keeps <!-- notes to ourselves --> off the public site
        rehypePhotoSizes,
      ],
    }),
  },
})
