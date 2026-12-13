# Sam's personal website

A static website built with TypeScript and Vite for GitHub Pages. Original generated pond artwork features overhead lily pads, pink flowers, layered water shadows and fine reflections, with a dark blue cursor wake, golden pixie dust, and click ripples that gently move the text. Reduced-motion preferences disable the animation. The supplied reference image is not displayed on the page.

## Develop

Use Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to type-check and produce `dist/`, or `npm run preview` to preview a production build.

## Structure

```text
src/
  assets/                 Pond water, transparent botanicals, flower stages
  components/
    home.ts               Landing page and introduction
    dock-entry.ts         Dock and accessible notebook cover
    pixel-porch.ts        Overhead pixel planks extending offscreen
    notebook.ts           Journal dialog and keyboard bookmarks
    notebook-content.ts   Experience, hobbies and contact views
    notebook-flourish.ts  Horizontal orange pixel fish illustration
    pixel-art.ts          Pixel company marks, flowers and hobby icons
    bookshelf.ts          Interactive wooden shelf and book selection
  data/profile.ts         Notebook sections, roles and contact links
  effects/
    interactive-pond.ts   WebGL water renderer and input history
    pond-shaders.ts       Currents, wakes, ripples and pad disturbances
    floating-plants.ts    Floating object motion and scene composition
    flower-life.ts        Flower stages and offscreen departures
    plant-sprites.ts      Transparent sprite loading and cropping
    water-details.ts      Ambient bubbles and plant-edge ripples
    pad-water.ts          Surface beads, coalescence and runoff
    pixel-field.ts        Cursor glow, golden dust and click effects
    fluid-wake.ts         Cursor velocity and tapered wake
    text-ripple.ts        Smooth text displacement
  theme/                  Shared pixel palette and rendering helpers
  styles/                 Global, landing, pond, dock and notebook styles
  main.ts                 Application assembly and cleanup
build/                    Production security policy
scripts/                  Repository maintenance checks
tests/                    Security and gesture regression checks
.github/workflows/        GitHub Pages deployment
index.html                Document metadata
vite.config.ts            Static build configuration
```

## Coding conventions

Keep authored code and configuration files at or below 500 lines. `npm run check:structure`
enforces this limit; it also runs during every build and in CI. Generated bundles,
dependency lockfiles, third-party dependencies and binary artwork are excluded.
Split by responsibility rather than compressing code to meet the limit. Components
build UI; effects own animation, audio and their cleanup; data holds profile content;
styles control presentation. Keep application assembly in `main.ts`.

Use strict TypeScript. Render user-entered text as text, never executable HTML or
JavaScript. Existing SVG markup is developer-controlled artwork only. Keep secrets
out of the frontend and repository.

## Deploy to GitHub Pages

1. Push this project to a GitHub repository on its `main` branch.
2. In the repository's **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.
3. The included workflow builds and deploys on pushes to `main`; you can also run it from the Actions tab.

Relative asset paths support both repository sites and username.github.io sites. No ChatGPT hosting is used.

## Security maintenance

Production builds add a Content Security Policy through `build/security.ts`. Scripts,
styles, fonts and network connections are limited to this site's origin; inline
scripts, `eval`, embedded frames, plugins and form submissions are blocked. Images
also allow data URLs for the canvas-generated flowers. Referrer information is
not sent when following external links. The development server omits the production
policy so Vite can inject styles and connect its local hot-reload socket.

Run `npm audit`, `npm run build`, and `npm run check:security` before publishing.
CI checks pull requests, main-branch pushes and a weekly schedule; moderate or
higher npm advisories fail the check. Dependabot checks npm packages and GitHub
Actions weekly and opens update pull requests for review. Updates are not
automatically merged. Deployment only runs for main-branch pushes or manual runs,
after the read-only build job passes. Actions are pinned to immutable commits;
only the deployment job receives Pages publishing permissions. Installation
uses `npm ci --ignore-scripts` to prevent dependency lifecycle scripts from running.

Keep credentials out of this repository and browser code, including `VITE_*`
environment variables (which become public in a client build). `.gitignore`
excludes local environment files, but cannot remove secrets already committed;
rotate any exposed credential. GitHub secret scanning and push protection are
enabled on the portfolio repository, along with Dependabot security updates.

GitHub Pages controls response headers. This project's HTML policy cannot enforce
header-only protections such as CSP `frame-ancestors`; it does not claim to prevent
framing or replace dependency maintenance. These measures reduce risk rather than
guarantee the absence of vulnerabilities. Security alerts in another repository
must be resolved in that repository.

## About Swift and a backend

GitHub Pages serves static HTML, CSS, and JavaScript; it does not execute a Swift backend. This version needs no backend, and all interaction runs locally in the browser. If Swift server functionality is desired later, it will need a separate hosting service. Swift and SwiftUI are generally used for native Apple apps rather than this browser interface.

## Interactive pond

`src/effects/interactive-pond.ts` manages a WebGL canvas and the input history. `pond-shaders.ts` animates the clean water plate with ambient currents, an extra moving reflection field, a local cursor wake, and three delayed waves per click. `floating-plants.ts` crops six transparent botanical sprites and draws them separately. Each plant has rigid-body translation and rotation, damped drift and recoil, a soft shadow, and a response to the same wave speed and cursor-wake envelope as the water. The plant pixels are never distorted by the water shader. Golden glimmers are animated separately; no stars or plants are baked into the water plate. This is an artistic approximation of water forces rather than a full fluid solver.

The clean water plate remains the CSS fallback if WebGL is unavailable, with the separate plants still visible. Reduced-motion preferences stop continuous animation; animation pauses in hidden tabs. All assets and effects run client-side on GitHub Pages. Asset generation notes are in `src/assets/pond-layers-prompts.txt`.

`water-details.ts` draws small bubble releases and expanding pad-edge ripples. Cursor dragging disturbs the painted water without drawing decorative white spirals. Floating plants also pass their positions, radii and speed into the water shader so their movement disturbs the painted reflections underneath. `flower-life.ts` runs staggered three-minute cycles of arrival, bud, opening, a 66-second full bloom, late bloom and a 30-second drift offscreen using three distinct botanical varieties with four stages each in `flower-varieties.png`. Bare pads and blossoms are rendered independently so buds can grow without shrinking the entire pad. Four flowering sites remain; flower-bearing pads depart together, keeping full opacity and size until offscreen, then wait 48 seconds before re-entering from the edge. Standalone flowers follow the same passage. Reduced motion holds blossoms at full bloom and disables the foam/bubble animations.

## Dock notebook navigation

The notebook on the painted dock is the only navigation entry point. Its cover reads “sam’s notebook” and lists experience, hobbies and contact. Clicking opens cream paper pages with an olive cloth spine and three paper bookmarks. The journal uses native modal focus handling, Escape to close, keyboard arrows between bookmarks, and a fixed page frame across sections. Tabs switch immediately with a brief stepped pixel movement (disabled for reduced motion). Notebook, bookmark, close-button and bookshelf clicks play the locally bundled Minecraft click requested by Sam; `src/effects/notebook-audio.ts` unlocks audio only after user interaction. The experience list adapts to fit without scrolling; longer hobby and contact content can scroll on smaller screens. A koi illustration stays anchored in the lower margin. The selected section is remembered while the notebook remains mounted. The lily pads have no labels or click targets; their artwork, motion and water interaction remain independent of navigation.

Profile content is in `src/data/profile.ts`; bookshelf titles and authors are in `src/data/books.ts`. Each book can include an optional personal note. The hobby page links to 24 and Wordle, and selecting a book spine shows its full title and author. Pixel company marks are small stylized interpretations, rather than official logo files. The pixel porch uses `src/components/pixel-porch.ts` for a broad plank surface; the painted-mode transparent dock is `src/assets/notebook-dock.png`; its exact prompt is alongside it in `notebook-dock-prompt.txt`. The book and lettering are HTML/CSS, keeping the controls and content sharp and accessible. All assets work with static GitHub Pages hosting.

Six clean, differently shaped lily-pad sprites are in `pad-varieties.png`. `pad-water.ts` paints live surface water on each leaf: small beads have a pinning threshold, larger beads roll under tilt, merges conserve cross-sectional area and momentum, and water crossing the actual alpha-mask boundary becomes a short runoff ripple. New beads emerge gradually at the margin, with wave energy shortening the replenishment interval. This is a bounded, surface-tension-inspired approximation, not a full Navier–Stokes simulation.

Flower extraction uses `flower-sprites.ts` to find each complete connected silhouette across the whole sheet. It does not assume the generated flower art fits equal grid cells. Isolated masks exclude neighbouring flowers and debris, preserve antialiased edges, and add transparent padding. Settled flowering objects remain inside the viewport; intentional arrivals and departures can cross its edges.

## Pixel pond preview

The pixel theme is the default preview. The painted-view comparison control has been removed. The original rendering remains available internally through `?theme=painted`; both modes use the same scene, physics, flower stages and notebook content.

`src/theme/pixel-theme.ts` downsamples and palette-maps the existing artwork once at load time. Water, ripples and dust render on a three-CSS-pixel canvas grid, with plants using 20% smaller pixels; texture interpolation and sprite smoothing are disabled. Plant palettes exclude water blues. Pixel-mode fairy dust uses square twinkles, click ripples use stepped rings, and text displacement snaps to whole pixels. The notebook uses layered paper edges, a stitched spine, warm paper colours, pixel typography and a small koi illustration.

The locally bundled VT323 typeface is in `src/assets/fonts/VT323-Regular.ttf`; its SIL Open Font License is saved alongside it as `OFL-VT323.txt`. No runtime Google Fonts request is needed. Pixel-theme styling is isolated in `src/styles/pixel-theme.css`.

Cursor fairy audio is handled by `src/effects/dust-audio.ts`, with a pure detector in `dust-gesture.ts`. Two same-direction circles within 4.8 seconds, or repeated fast sweeping/shaking, play the locally bundled fairy-dust clip. Ordinary travel and tiny jitter do not trigger it. Playback requires an initial click/key activation, continues replaying while circular or aggressive movement persists, and never overlaps itself. Pausing resets the gesture. Run `npm run check:gestures` for gesture and false-positive checks.

Water clicks play the locally bundled `pond-ripple.wav` at 42% source gain through `src/effects/pond-audio.ts`. Notebook controls and the porch are excluded; rapid clicks crossfade to avoid a loud stack of splashes.
