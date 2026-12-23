// Runs after every build, including on Netlify. If a page would show guests something
// broken, the build fails and the site that is already live stays up.
import { existsSync, readdirSync, readFileSync } from "node:fs"

const problems = []
const fonts = existsSync("dist/_astro/fonts") ? readdirSync("dist/_astro/fonts") : []
if (!fonts.some((f) => f.endsWith(".woff2")))
  problems.push("The fonts could not be downloaded. Try the deploy again in a few minutes.")

const LEFTOVERS = [
  [
    /!\[\[|\[\[/,
    "Obsidian [[links]] don't work here. Use [text](/page) or ![description](./assets/photo.jpg)",
  ],
  [
    /!\[|\]\(/,
    "a link or photo didn't convert. Check for spaces in the filename, or a missing blank line after an HTML tag",
  ],
  [/\[![a-z]+\]/i, "unknown callout type. Use [!info] or [!tip]"],
  [/%%/, "Obsidian %%comments%% would be public. Use <!-- comment -->"],
  [/==\S/, "Obsidian ==highlights== don't work here"],
  [/\*\*/, "bold text didn't convert. Leave a blank line after an HTML tag"],
  [/[✎✔]/, "a draft marker (✎ or ✔) is still in the text"],
]

for (const file of readdirSync("dist").filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(`dist/${file}`, "utf8")
  const main = html.match(/<main[\s\S]*<\/main>/)[0]
  const text = main.replace(/<[^>]*>/g, " ")
  const name = `content/${file.replace(".html", ".md")}`
  if (main.includes("<!--")) problems.push(`${name}: a private <!-- comment --> would be public`)
  for (const [pattern, message] of LEFTOVERS) {
    const hit = text.match(pattern)
    if (hit)
      problems.push(
        `${name}: ${message}\n    near "${text.slice(Math.max(0, hit.index - 20), hit.index + 50).trim()}"`,
      )
  }
  for (const [tag] of main.matchAll(/<img[^>]*>/g)) {
    const src = tag.match(/\ssrc="([^"]*)"/)?.[1]
    const ok = src && (/^https?:/.test(src) || (src.startsWith("/") && existsSync(`dist${src}`)))
    if (!ok)
      problems.push(
        `${name}: a photo can't be shown. Use ![description](./assets/photo.jpg) with a JPG or PNG (not HEIC)\n    ${tag.slice(0, 160)}`,
      )
  }
  for (const [, href] of main.matchAll(/href="([^"]*)"/g)) {
    if (/^(https?:|mailto:|tel:|sms:|#)/.test(href)) continue
    const path = new URL(href, "https://x/").pathname
    if (path !== "/" && !existsSync(`dist${path}`) && !existsSync(`dist${path}.html`))
      problems.push(`${name}: link to "${href}" goes nowhere`)
  }
}

if (problems.length) {
  console.error(
    `\nBuild stopped, ${problems.length} problem(s) to fix:\n\n- ${problems.join("\n- ")}\n`,
  )
  process.exit(1)
}
console.log("Page check passed.")
