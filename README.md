# <img src="src/porto-rosa.svg" alt="" width="36" height="36" align="absmiddle"> Porto Rosa

Explore a seaside city drawn in the colours of a vintage travel poster. Follow a yellow taxi across Rose Viaduct, watch the shadows move over the rooftops, or take the long way along the coast.

[Run locally](#build-from-source) · [Waterfront map](#waterfront-map) · [Controls](#controls)

![Porto Rosa in late morning, with a pink hotel, a palm-lined boulevard and a lighthouse beyond the beach](Panorama.png)

## Start exploring

Follow the [local setup](#build-from-source), then open the address printed by Vite in a browser with WebGL 2 and WebAssembly.

The progress bar tracks startup while the buildings, textures, traffic and first frame load. Click **Enter city** or press **Enter** when the button appears.

- **Take a ride.** Close the top-left menu and select a yellow taxi, a boat or a gull. Drag to leave the moving view.
- **Watch a day pass.** The automatic clock moves through daylight, sunset, night and dawn in 96 seconds. Open the time picker at the top right to hold a lighting preset. Reopen it and choose **Auto** to resume the cycle.
- **Make a postcard.** Choose the camera in the city menu, frame a view and save a PNG without the interface.

Street activity starts at **60%**. Adjust it from 0 to 100% in Settings. If your device prefers reduced motion, the city starts paused. Press play in the city menu to start the simulation.

## Waterfront map

The numbers on the map match the keyboard shortcuts. Press **1** for the opening view or **2–8** to visit a landmark. **City tour** connects all seven stops.

![Overhead view of Porto Rosa. 2 Rosa Hotel, 3 Palm Boulevard, 4 Rose Viaduct, 5 Parasol Beach, 6 Deco Quarter, 7 Palm Gardens, 8 Harbour Light.](docs/Map.jpg)

The original waterfront appears once. Follow Palm Boulevard in either direction or pan inland past the ferry landing to explore more neighbourhoods. The city reuses eight coastal and eight inland layouts, so buildings and street patterns recur on longer trips. The buildings are exterior models.

## Controls

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Orbit | Drag with one finger or the left mouse button | Arrow keys |
| Pan | Two-finger drag or right-drag | W A S D |
| Zoom | Pinch, scroll or use the zoom buttons | + / − |
| Choose a view | Open the city menu or select a landmark | 1–8 |
| Pause or resume the city | Play or pause in the city menu | Space with the city focused |
| Take a photo | Camera in the city menu | P |
| Hide the interface | Hide controls in Settings | H |
| Return to the postcard | Reset arrow | R |
| Leave a ride or close a panel | Drag away or close the panel | Esc |

## Build from source

Use Node.js 25.2.1 and npm for the tested setup. The compiled simulation is included, so running the city requires no C++ toolchain.

```sh
npm ci
npm run dev
```

To run the tests, build the site and check it in a browser, use a second terminal.

```sh
npm test
npm run build
npm run qa
```

The build type-checks the source, writes the site to `dist/` and creates a local copy for browser tests. Generated files stay outside version control. The browser suite uses Chrome on macOS or Playwright Chromium on other systems.

### How the city works

| Source | Responsibility |
| --- | --- |
| [District grid](src/district-grid.ts) and [neighbourhoods](src/districts.ts) | Select visible blocks and share building geometry and textures between copies. |
| [City](src/city.ts), [architecture](src/avenue-buildings.ts) and [coast](src/coast.ts) | Construct landmarks, shopfronts, roof gardens and the shoreline. |
| [Simulation](engine/life.cpp) and [moving models](src/life.ts) | Sample vehicle, pedestrian, boat and bird paths and keep the camera on a selected subject. |
| [Renderer](src/render.ts), [ocean](src/ocean.ts) and [daylight](src/daylight.ts) | Draw the ink outlines, moving water, real-time shadows and changing light. |

To rebuild the simulation, install Zig or set `ZIG` to its executable. Run `npm run engine` followed by `npm run build`. The verified compiler was Zig 0.14.0-dev.2456+a68119f8f targeting wasm32-freestanding.

## Artwork

[High sun](art/01-High-sun.png) · [Harbour](art/02-Harbour.png) · [After dark](art/03-After-dark.png) · [Portrait postcard](Postcard.png)

The panorama and waterfront map show the playable city.

Built with Three.js, TypeScript and C++ compiled to WebAssembly. The [Three.js MIT licence](THREE-LICENSE.txt) covers the bundled renderer.
