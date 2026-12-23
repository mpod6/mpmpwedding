# RSVP: what to fix before launch

The form here was written for Quartz and is not part of the current site. The backend in
`netlify/functions/` does not depend on Quartz and is worth keeping. From the December 2026 audit:

Must fix
- The API is live whenever `RSVP_OPEN` is not exactly `false`. Make it closed unless `RSVP_OPEN=true`.
- Submitting needs only a party id, and the example ids are guessable. Require proof of lookup or an invitation code.
- Looking up any guest's name returns the household and saved answers, including allergies.
- Two guests with the same name: the second gets the first one's invitation. Reject or disambiguate on upload.
- Answers are matched to people by list position, so editing the guest list can reassign them. Use stable guest ids.
- Storage errors are swallowed (`catch(() => null)`) and look like "no response yet".
- Open Blobs with `consistency: "strong"`; use a separate store for previews, which otherwise share the real one.

Should fix
- Validate meals on the server from one shared menu.
- Escape cells starting with `= + - @` in the CSV export.
- Accept the admin token only in the Authorization header, not the URL.
- Guard against two people in a household overwriting each other (`onlyIfMatch`).
- Nicknames and suffixes do not match. Add aliases and a contact link on failure.
- Add `rateLimit` to the lookup function (available on the free plan).
- Form: label every field, move focus between steps, add "not you?", handle non-JSON errors,
  and hide the plus-one fields until the box is ticked (`display: flex` currently beats `hidden`).
