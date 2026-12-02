# Pradeep & Rosy — A Tamil wedding in 3D

We built a wedding invitation as a walk through a Tamil temple in Chennai. The visit begins among sky lanterns, descends toward the gopuram, passes through a pillared hall and courtyard, and ends beside a temple tank after dark. Along the way, guests can trace a kolam, light a brass lamp, explore the celebrations and seal their RSVP.

![Paper lanterns lift through clouds above the invitation title.](screenshots/lantern-opening.png)

## How we made it

**We set the route before designing individual scenes.** The opening, gopuram, doorway, hall and courtyard each give the camera somewhere to go. We used columns and a brief light transition to bridge spaces. The day progresses with the guest, from a bright courtyard for the photographs to dusk at the muhurtham lamp and night around the temple tank.

**We mapped scroll position to camera progress.** A single persistent Three.js canvas renders the world through React Three Fiber. Each section of the Next.js page contributes a range along a shared camera path. Lenis and GSAP coordinate updates, and the renderer uses the same progress to position the camera, blend the lighting, and show or hide scene groups. The path works in both directions and the chapter rail can jump to a measured section.

**We gave each ritual a gesture.** Guests can nudge the kolam reveal, brush or tap bells, pull down a family scroll, swing a photograph, light wicks, rotate a venue model and serve the next dish. The scene reacts to the guest’s input. Date and venue details, event cards, gallery controls and RSVP inputs live in the page alongside the canvas, where they can use normal browser focus and form behavior.

**We worked from material references.** The painted gopuram uses a temple scan with a rebuilt stone base. We combined carved pillar and relief scans with stone textures, warm lights across the granite, and emissive flames. Instancing keeps repeated objects such as lanterns and lamps economical to draw. The event cards use generated editorial ritual imagery, and the couple photographs shown here are placeholders.

**We staged GPU work around the journey.** The lanterns and title load first. Scene groups mount ahead of the camera so shaders and textures can warm up in smaller batches, then release chapter-specific resources after the guest moves on. The renderer adapts pixel density under sustained load and the project uses compressed geometry and GPU-ready textures to help it fit on phones.

**We connected the reply and closing rituals.** The RSVP uses semantic controls aligned to the 3D shrine. Pointer users hold the seal, and keyboard users can activate its button. The server handles replies separately from the blessings feed. A blessing can become a lamp on the tank, and the final chapter lights a wave of small oil lamps along the courtyard.

## Build guides

- [prompts.md](prompts.md) contains copy-ready prompts for each section, sample inputs, and acceptance checks.
- [pseudocode.md](pseudocode.md) describes the scroll, rendering and interaction logic in language-independent steps.

## Screenshots

### The Gopuram

![The couple’s names above a painted gopuram framed by palms.](screenshots/gopuram.png)

### The Threshold

![A white kolam drawn on stone at the temple entrance.](screenshots/threshold.png)

### The Pillar Hall

![Carved columns and slanting light inside the pillared hall.](screenshots/pillar-hall.png)

### The palm-leaf invitation

![A lit palm-leaf invitation at the end of the hall.](screenshots/palm-leaf-invitation.png)

### The family scrolls

![Two maroon family scrolls unfurled beside the hall shrine.](screenshots/family-scrolls.png)

### Our Story

![Brass-framed wedding photographs hanging across the courtyard.](screenshots/our-story.png)

### Muhurtham

![A lit kuthuvilakku below five date medallions at dusk.](screenshots/muhurtham.png)

### The Celebrations

![Five photo-led celebration cards in the night courtyard.](screenshots/celebrations.png)

### The Venue

![A miniature temple diorama beside the venue directions card.](screenshots/venue.png)

### The Feast

![An overhead view of a banana leaf filled with dishes.](screenshots/feast.png)

### Your Reply

![A lamp-lit RSVP shrine with attendance, guest and meal controls.](screenshots/rsvp.png)

### Shower Your Blessings

![A gold-framed photograph in a shrine above the temple tank.](screenshots/blessings.png)

### A Thousand Lamps

![A radial wave of glowing agal deepam lamps lighting up the night temple courtyard.](screenshots/thousand-lamps.png)

## Selected visual credits

- The painted tower is adapted from Archéomatique’s Uthirakosamangai temple scan (CC BY-NC 4.0). [Tower scan](https://sketchfab.com/3d-models/uthirakosamangai-temple-india-7370565d936e4bad8682c73c645f2f54)
- The opening uses Bayboose’s Sky Lantern Pack (CC Attribution) and Greg Zaal’s sky photograph (CC0). [Sky Lantern Pack](https://sketchfab.com/3d-models/sky-lantern-pack-976380999ca54737ae812e503de3f90b) · [Poly Haven sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)
- The pillared hall uses a temple pillar scan (CC BY 4.0) and HAREX-STUDIO’s Mahabalipuram wall relief (CC BY-NC 1.0). [Pillar scan](https://zenodo.org/records/10272130) · [Wall relief](https://zenodo.org/records/10312358)
- The brass wedding lamp uses nitheeshkumaarmv’s Kutthu Vilakku model (CC BY 4.0). [Lamp model](https://sketchfab.com/3d-models/kutthu-vilakku-aa1dd5a06d6f443ba9145e4183b2d7e7)
- Placeholder wedding photographs are by Sabesh Photography LTD and One Horizon Productions via Unsplash. [Example wedding photograph](https://unsplash.com/photos/TUmjuM2MZd4) · [Sacred fire photograph](https://unsplash.com/photos/lAze38kfdAs)
