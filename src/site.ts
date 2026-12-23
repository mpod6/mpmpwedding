export const SITE = {
  names: "Marisa & Max",
  dateAndPlace: "August 28, 2027 · Stony Brook, NY",
  defaultDescription: "August 28, 2027 · The Estate at Three Village Inn · Stony Brook, NY",
  // Carried over from the Quartz site. Set to "" to remove visitor analytics.
  plausibleDomain: "mpmp.wedding",
}

export const NAV = [
  { text: "Our Story", href: "/ourstory" },
  { text: "Schedule", href: "/schedule" },
  { text: "Travel", href: "/travel" },
  { text: "Stay", href: "/lodging" },
  { text: "Things to Do", href: "/thingstodo" },
  { text: "Dress Code", href: "/dresscode" },
  // When content/faq.md is finished: remove its `draft: true` and uncomment this.
  // { text: "FAQ", href: "/faq" },
  { text: "Registry", href: "/registry" },
]

export const RSVP = { text: "RSVP", href: "/rsvp" }

// The link cards at the bottom of the homepage.
export const HOME_LINKS = NAV.filter((l) =>
  ["/schedule", "/travel", "/lodging", "/thingstodo"].includes(l.href),
)
