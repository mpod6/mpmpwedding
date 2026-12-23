// Redraws the link-preview card and icons in public/. Needs `npm run build` first
// (it borrows the built fonts). Run: npm run og-image
import { readdirSync, readFileSync } from "node:fs"
import { chromium } from "@playwright/test"
import sharp from "sharp"

const css = readdirSync("dist/_astro/fonts").length
  ? readFileSync("dist/index.html", "utf8")
      .match(/<style>[^<]*@font-face[^<]*<\/style>/g)
      .join("")
  : ""
const inlineFonts = css.replace(
  /url\("?(\/_astro\/fonts\/[^")]+)"?\)/g,
  (_, f) => `url(data:font/woff2;base64,${readFileSync("dist" + f).toString("base64")})`,
)
const svg = (f) => `data:image/svg+xml;base64,${readFileSync(`public/${f}.svg`).toString("base64")}`

const card = `${inlineFonts}<style>
  body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 28px; background: #f7f3e8;
    text-align: center; color: #2c2725; font-family: var(--font-header); font-variant-numeric: lining-nums }
  main { height: 100%; box-sizing: border-box; border: 2px solid #7e100b; padding-top: 42px }
  p { margin: 0; font-weight: 600; text-transform: uppercase; letter-spacing: .14em }
  h1 { margin: 14px 0 22px; font: italic 500 136px/1.1 var(--font-header) }
  h1 span { color: #7e100b }
</style><main><img src="${svg("crest")}" width="400"><h1>Marisa <span>&amp;</span> Max</h1>
<p style="font-size:42px">August 28, 2027</p>
<p style="font-size:29px;margin-top:16px;color:#483f3c">Three Village Inn · Stony Brook, New York</p></main>`

const icon = `${inlineFonts}<style>body { margin: 0; width: 180px; height: 180px; background: #7e100b; color: #f7f3e8;
  display: grid; place-items: center; font: italic 600 170px/1 var(--font-header) } span { translate: -4px -10px }
</style><span>&amp;</span>`

const browser = await chromium.launch()
const shoot = async (html, width, height, path) => {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  const png = await page.screenshot()
  await sharp(png).png({ palette: true }).toFile(path)
  return png
}
await shoot(card, 1200, 630, "public/og-image.png")
const png = await shoot(icon, 180, 180, "public/apple-touch-icon.png")
await sharp(png).resize(48).png().toFile("public/favicon.png")
await browser.close()
