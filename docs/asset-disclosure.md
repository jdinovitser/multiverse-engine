# Asset Disclosure

## Assets referenced but not supplied

The product brief names pre-existing Open Door door images and standalone animation assets. Those files and their source/license records were **not supplied** with this project. No such assets have been copied, incorporated, or sublicensed. No old Open Door application code, architecture, components, Qloo integration, or credentials were reused.

Before integrating any legacy artwork, obtain the original files, source attribution, permission, and license terms. Record the exact files and their uses here. Do not claim the original-asset acceptance requirement is satisfied until that happens.

## Current original artwork

The original shared SVG/CSS doorway remains in `packages/door-experience`. The upgraded UI uses four original paintings created once during development: a brass sea portal, a canopy civilization, an observatory laboratory and an ocean-shell city. Completed images were preserved in App Storage. The application serves them read-only; it never generates replacements on demand.

Additional illustrations are seeded, locally drawn SVG landscapes. Parallax, lighting, particles and ambient effects respect reduced-motion preferences. Saved-image metadata and references are retained and viewable through owner-checked read-only routes. A missing image is replaced visually by a procedural illustration, without scheduling image generation. None of these assets is claimed to be legacy Open Door artwork.

## Third-party material

### Additional existing showcase assets

`artifacts/multiverse-engine/public/images/comic-lab-studio.webp`,
`engine-machine.gif` and `engine-machine.svg` are also referenced by the launcher
and engine showcase. They existed before the public-release review. Their
original source/generation records and distribution permission must be confirmed
before publication; this review does not invent attribution or prove ownership.
The four App Storage paintings are not contained in a clean Git checkout.

### License scope

See root `THIRD_PARTY_NOTICES.md` and `docs/release-readiness.md`. The canonical
MIT source license does not replace third-party dependency/font licenses or
establish rights to every media asset. Four installed Replit packages reported
Unknown license metadata in the review and still need their terms verified.

Lucide icons and installed open-source packages retain their original licenses. Web fonts are loaded from Google Fonts with system fallbacks; font availability may vary offline. Font licenses are separate from the application source license. No external stock imagery or paid image service is required for the product.
