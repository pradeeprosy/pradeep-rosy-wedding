# Prompts for building a 3D Tamil wedding invitation

Paste the shared brief into your coding assistant first. Then paste one section prompt at a time and build in order. Attach the matching screenshot from the [showcase](README.md#screenshots) when you want a visual reference. These are reusable prompts designed from the finished experience.

## Shared brief

> Build an original, mobile-first Tamil wedding invitation as a continuous journey through one 3D temple world. Use Next.js App Router, TypeScript, React Three Fiber and a single persistent Three.js canvas. Use native document sections for headings, links, forms and reading order. Measure the sections and map them to one shared scroll position along the camera path. Use dawn for the arrival, daylight for the hall and photographs, dusk for muhurtham, and night for the celebrations and finale. Keep a chapter menu, a mute toggle and a reduced-motion treatment. Audio starts only after a guest gesture. Begin with simple stand-ins for the approved 3D models, photographs and textures. Deliver one working section at a time and describe how to test it with touch, mouse and keyboard.

### Sample inputs

| Input | What to supply |
| --- | --- |
| Couple and families | Two display names, verified spellings, family lines and a short welcome |
| Wedding time | A start and end with timezone, such as 11 February 2027, 07:30–09:00 Asia/Kolkata |
| Celebrations | Five records with title, one-line explanation, schedule, venue, dress code, photo and swatches |
| Venue | Venue name, address, map URL, approved family contact and travel notes |
| Story | Ordered moments with a title, short copy and one or more photos with alt text |
| Feast | An ordered menu with a dish name, description and serving position |
| Guest replies | Allowed guest counts, meal choices, event list and a server-side storage destination |

Use fictional guest details while testing. Replace sample data with approved details before sending invitations.

## 1. Lantern opening

> Open above clouds with warm paper lanterns rising beneath the couple’s names. Keep the title readable in portrait and landscape. Show a short welcome line, date and city in HTML. Load the sky, lanterns and title first while the temple loads behind the haze. The invitation action should move down to the gopuram on the same canvas. Give the opening a short readiness timeout and use a gentler transition when reduced motion is requested.

**Check:** A cold load shows the names and date quickly. The entrance action works with keyboard and touch and leads into the same scene.

## 2. Gopuram arrival

> Use an approved Tamil gopuram scan as the focal point. Add temple walls, palms and a stone base with an opening that leads to the next scene. Lay out a wide portrait camera framing so the tower and date stay in view. As the guest descends from the sky, thin the haze and bring the gopuram into focus. On arrival, show the couple’s invitation line and a cue to keep scrolling.

**Check:** The transition keeps the tower in frame on a narrow phone. Scrolling back returns smoothly to the sky.

## 3. Gopuram ascent

> Extend the arrival camera path up the layered temple tower. Give the eye time to read the sculpture tiers and reveal two short lines during the climb. Bring the camera down toward the doorway before handing off to the Threshold. Use controlled motion with a steady look target and adjust the portrait camera offset separately.

**Check:** Read both lines at a normal scroll speed and scrub backward across the ascent and into the entrance.

## 4. The Threshold

> Place a white rice-flour kolam on a stone floor before heavy wooden doors. Reveal the pattern as the guest scrolls and let pointer tracing or taps advance the reveal. Give the bells a short swing and optional chime when brushed or tapped. Use scroll progress to open the doors and show the hall behind them. Bake the kolam line and reveal order up front so the renderer only updates the reveal amount.

**Check:** Scroll alone can carry a guest past the doorway. The kolam also responds to touch and mouse, and bells stay silent until sound is enabled.

## 5. The Pillar Hall, palm leaves and family scrolls

> Build a long granite mandapam corridor with carved piers, relief panels, shallow lamp pools and slanting light. Give the pointer a warm light that grazes the carvings. Open an olai chuvadi palm-leaf invitation near the hall’s end, then bring in two maroon silk scrolls for the families. Unroll them with scroll progress, and let a downward drag or a tap advance the reveal. Put the complete family names in the page’s reading order.

**Check:** The hall, palm-leaf invitation and family scrolls appear in that order. Both families’ names remain readable without fine pointer movement.

## 6. Our Story

> Lay out the story moments as a pinned horizontal timeline in a sunlit courtyard. Let each moment pause near the center for reading and draw a looping kolam line beneath it. Hang brass photo frames on a garland in the 3D scene. Drag a frame to make it sway and tap a frame to open a gallery. Add an HTML gallery button that starts at the current moment and a dialog with Previous, Next and Close controls.

**Check:** The photo and copy agree at each moment. Focus returns to the gallery trigger after Escape or Close.

## 7. Muhurtham

> Put a five-wick brass kuthuvilakku at the center of the dusk courtyard. Each distinct wick lights once and reveals one date or ceremony detail on a medallion. Use pointer proximity and touch taps, and let progress continue the reveal if a guest scrolls through. Once all five are lit, show the countdown and Google Calendar and .ics actions. Use the same timezone-aware event record for the countdown and both calendar actions.

**Check:** Repeated taps cannot over-count wicks. The calendar entry opens at the intended local time and the countdown stops at zero.

## 8. The Celebrations

> Build five photo-led cards for Nichayathartham, Nalangu, Mappillai Azhaippu, Muhurtham and the Reception. Put the meaning and schedule on the front, then reveal the venue, dress code and silk swatches on the reverse. Use a real button for the flip, a small pointer tilt on desktop and a horizontally scrollable layout on narrow screens. Let the focused or most visible card tint the courtyard softly.

**Check:** Every card can be revealed from the keyboard or by touch, and all schedule and reverse-side content fits on a narrow phone.

For the card artwork, run one image prompt for each subject below.

> Make a wide editorial photograph of [SUBJECT] for a Tamil wedding invitation. Use warm directional light, soft shadows, and tactile brass, silk and flowers. Center the focal object for a tight landscape crop. Keep the composition free of lettering and graphics.

| Card | Subject |
| --- | --- |
| Nichayathartham | A brass engagement tray with betel leaves, coconut, rose petals and jasmine on burgundy silk |
| Nalangu | Turmeric paste in a brass dish with turmeric roots and marigolds on a banana leaf |
| Mappillai Azhaippu | A dark wooden nadaswaram with a flared brass bell on crimson silk, beside an oil lamp |
| Muhurtham | A low homam brazier with a sacred flame, grain offerings and a turmeric-yellow wedding cord |
| Reception | A brass oil lamp and ivory flowers beside peacock-teal silk in warm evening light |

## 9. The Venue

> Build a miniature temple-and-mandapam diorama on a brass base. Rotate it around a fixed vertical axis when the guest drags horizontally. Add left and right HTML buttons for the same rotation. Place venue name, address, directions, call and WhatsApp links in a readable card with expandable travel notes. Use the supplied map pin, links and approved contact details.

**Check:** The model rotates by touch and keyboard. Vertical scrolling remains usable, and each link opens the correct destination.

## 10. The Feast

> Place an empty banana leaf on a timber table and serve the supplied dishes in order. Each tap or button press adds the next dish to a fixed place on the leaf and updates the name and description in a live status panel. Keep serving bounded to the menu length and provide a clear-leaf action when the meal is complete.

**Check:** One action serves one dish. The leaf stays full until reset, and the next run begins at the first dish.

## 11. Your Reply

> Put a name field, attendance choices, guest-count lamps, event choices and meal preferences in a lamp-lit RSVP shrine. Prefill a guest name from a supplied invite parameter only while the field is empty. Use semantic page controls aligned with the 3D props. A completed pointer hold seals the reply, while keyboard activation submits with a standard button. Validate the payload server-side and persist it before confirming. A declined reply sends zero seats and no selected events. Keep inputs available after an error and stop duplicate submits while a reply is sending.

**Check:** Test a missing name, an interrupted hold, a keyboard submission, a decline, a failed request and a successful retry.

## 12. Shower Your Blessings

> Set a shrine over a night-time temple tank. Taps and drags scatter akshathai rice and petals. Show a shared count and batch increments over a short window. Let guests submit a short blessing as a floating lamp with a visible status update. Use a server route to supply the count and recent public messages. Keep author details out of the public response.

**Check:** Rice, petals and count updates respond to taps and drags. A submitted blessing becomes a floating lamp, and refreshing restores persisted entries.

## 13. A Thousand Lamps

> Place one agal deepam near the guest at the start of the final chapter. Lighting it starts a wave of flames across the courtyard, using distance from the first lamp to schedule each ignition. Add a scroll or short-time fallback so guests can continue past the interaction. Use instanced lamps and a lightweight flame effect. End on the couple’s names, family sign-off, credits and a return button that revisits the gopuram.

**Check:** One activation starts one wave, the message advances when all lamps are lit, and the return button works without reloading the page.

## Final integration prompt

> Walk the entire journey in order on desktop and a narrow phone. Check reverse scrolling, chapter jumps, reduced motion, muted audio, keyboard focus, cold-load readiness, and the RSVP and blessings endpoints with sample data. Warm nearby scenes before showing them, release chapter-owned GPU resources after leaving, and adapt render resolution only after sustained performance changes. Report each result and the steps to reproduce failures.
