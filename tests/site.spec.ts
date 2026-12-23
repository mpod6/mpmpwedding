import { readdirSync, readFileSync } from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const files = readdirSync("content").filter((f) => f.endsWith(".md"))
const isDraft = (f: string) => /^draft:\s*true/m.test(readFileSync(`content/${f}`, "utf8"))
const toPath = (f: string) => (f === "index.md" ? "/" : `/${f.replace(".md", "")}`)
const pages = files.filter((f) => !isDraft(f)).map(toPath)
const drafts = files.filter(isDraft).map(toPath)

for (const path of pages) {
  test(`${path} renders cleanly`, async ({ page }) => {
    const problems: string[] = []
    page.on("pageerror", (e) => problems.push(e.message))
    page.on("response", (r) => {
      if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`)
    })
    await page.route("https://plausible.io/**", (r) => r.fulfill({ body: "" }))
    await page.goto(path)

    await expect(page.locator("h1")).toHaveCount(1)

    for (const img of await page.locator("img").all()) {
      await img.scrollIntoViewIfNeeded()
      await expect
        .poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0)
    }

    const pills = page.locator(".menu-button:visible, .nav-rsvp")
    const tops = await pills.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top))
    expect(Math.max(...tops) - Math.min(...tops), "header stays on one row").toBeLessThan(5)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)

    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([])
    expect(problems).toEqual([])
  })
}

test("every internal link and #anchor resolves", async ({ page, request }) => {
  const seen = new Set<string>()
  for (const path of pages) {
    await page.goto(path)
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
    for (const href of hrefs.filter((h) => h.startsWith("http://localhost"))) {
      if (seen.has(href)) continue
      seen.add(href)
      const res = await request.get(href)
      expect(res.status(), `${href} (linked from ${path})`).toBe(200)
      const id = new URL(href).hash.slice(1)
      if (id) expect(await res.text(), `${href} anchor`).toContain(`id="${id}"`)
    }
  }
})

test("drafts are not published", async ({ request }) => {
  for (const path of drafts) expect((await request.get(path)).status(), path).toBe(404)
})

test("navigation reaches every section", async ({ page }) => {
  await page.goto("/")
  const menu = page.getByRole("button", { name: "Menu" })
  const travel = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Travel" })
  if (await menu.isVisible()) {
    await expect(travel).toBeHidden()
    await menu.click()
    await expect(menu).toHaveAttribute("aria-expanded", "true")
    await page.keyboard.press("Escape")
    await expect(travel).toBeHidden()
    await menu.click()
  }
  await travel.click()
  await expect(page).toHaveURL(/\/travel$/)
  await expect(page.locator(".masthead a[aria-current]")).toHaveText("Travel")
})

test("Our Story sets text beside its photos when there is room", async ({ page }) => {
  await page.goto("/ourstory")
  const { width } = page.viewportSize()!
  for (const pair of await page.locator(".beside").all()) {
    const text = (await pair.locator("p").first().boundingBox())!
    const photo = (await pair.locator("img").boundingBox())!
    if (width >= 1088) {
      expect(Math.abs(text.y + text.height / 2 - photo.y - photo.height / 2)).toBeLessThan(4)
      expect(text.x + text.width <= photo.x || photo.x + photo.width <= text.x).toBe(true)
    } else {
      expect(photo.y).toBeGreaterThanOrEqual(text.y + text.height)
    }
  }
})

test("the whole menu can be reached on a phone held sideways", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 })
  await page.goto("/lodging")
  await page.getByRole("button", { name: "Menu" }).click()
  const last = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Registry" })
  await last.scrollIntoViewIfNeeded()
  await expect(last).toBeInViewport({ ratio: 0.95 })
})

test("jumping to a section clears the pinned menu bar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/travel")
  await page.getByRole("link", { name: "via Train" }).click()
  const top = await page.locator("h2", { hasText: /train/i }).first().boundingBox()
  expect(top!.y).toBeGreaterThan(62)
  expect(top!.y).toBeLessThan(200)
})

test("button text stays readable on hover", async ({ page }) => {
  await page.goto("/schedule")
  const button = page.getByRole("link", { name: "Add to Calendar" })
  await button.hover()
  await expect(button).toHaveCSS("color", "rgb(255, 250, 240)")
})

test("links are reachable without JavaScript", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await ctx.newPage()
  await page.goto("/")
  await expect(page.locator(".masthead a", { hasText: "Travel" })).toBeVisible()
  await ctx.close()
})

test("map buttons open the inn's own listings, not a text search", async ({ page }) => {
  await page.goto("/travel")
  const query = async (name: string) =>
    new URL((await page.getByRole("link", { name }).getAttribute("href"))!).searchParams
  expect((await query("Google Maps")).get("query_place_id")).toBe("ChIJ1UAOXsU-6IkRnyX0DBsdkF4")
  expect((await query("Apple Maps")).get("place-id")).toBe("ID0F2423FDC5DE867")
})

test("calendar file and Google link agree with the schedule page", async ({ page, request }) => {
  const ics = (await (await request.get("/wedding.ics")).text()).replace(/\r?\n /g, "")
  const [, start] = ics.match(/DTSTART:(\S+)/)!
  const [, end] = ics.match(/DTEND:(\S+)/)!
  await page.goto("/schedule")
  const google = await page.getByRole("link", { name: "Google Calendar" }).getAttribute("href")
  expect(new URL(google!).searchParams.get("dates")).toBe(`${start}/${end}`)

  const iso = end.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/, "$1-$2-$3T$4:$5:$6Z")
  const endsAt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
  })
    .format(new Date(iso))
    .replace(/\s/g, " ")
    .toLowerCase()
  await expect(page.locator(".tl-time").last()).toContainText(endsAt)
})
