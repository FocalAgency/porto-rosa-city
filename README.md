<p align="center">
  <a href="https://porto-rosa-city.vercel.app/"><img src="docs/porto-rosa.jpg" width="100%" alt="Play Porto Rosa in your browser"></a>
</p>

<h1 align="center">Porto Rosa — A Living 3D City</h1>

<p align="center">
  <a href="https://porto-rosa-city.vercel.app/"><strong>Play now</strong></a> ·
  <a href="#waterfront-map">Map</a> ·
  <a href="#controls">Controls</a> ·
  <a href="#run-locally">Run locally</a>
</p>

Explore a seaside city drawn in the colours of a vintage travel poster. Follow a yellow taxi across Rose Viaduct, watch the morning crowds arrive at the marina, then catch the rooftop party on Neon Boulevard. The clock starts at midnight and a full day passes in 96 seconds.

## Your first visit

Use a browser with WebGL 2 and WebAssembly. If you see **Start**, tap it to enable the soundtrack and enter the city once it loads. Otherwise, select **Enter city** or press **Enter** when the city is ready.

- **See the sights.** Open the top-left menu and choose **City tour** for a continuous trip through all 13 views. Select **Landmarks** or **Districts** to go straight to a favourite spot.
- **Ride along.** Close the menu and select a moving taxi, boat or gull. Drag the scene to take back the camera.
- **Change the forecast.** Open **Auto** in the top-right corner to set the clock or bring in tropical rain. Choose **Auto** to resume the day cycle and **Changing skies** to restore the forecast.
- **Tune in.** Open **Sound** to adjust Porto Rosa FM or mute the city. The mix starts with music at 40% and city ambience at 25%.

## Five districts, five postmarks

Open **Postmarks** in the city menu. Choose a clue, visit its district and tap the hidden souvenir. Your collection stays in this browser when local storage is available.

| District | What to look for |
| --- | --- |
| Marina District | Boardwalk cafés and yachts in the morning light |
| Palm Island | A bridge leading to two villas with private pools |
| Downtown Rosa | An elevated train and a station clock that keeps city time |
| Neon Boulevard | Breakfast on the street and dancing on the rooftops after dark |
| Sunset Pier | A Ferris wheel, a carousel and striped carnival stalls |

The fifth postmark unlocks a **golden ticket**. Select **Open me** to take a souvenir selfie with a Porto Rosa local. Switch to **Scenery** to keep the same moment without the character. Both versions carry a gold stamp.

<p align="center">
  <img src="docs/marina.jpg" width="49%" alt="Gold-stamped postcard of the yacht harbour at 11 in the morning">
  <img src="docs/sunset-pier.jpg" width="49%" alt="Character selfie by the illuminated Ferris wheel at Sunset Pier just after midnight">
</p>

Press **P** anywhere to open the camera. **Save photo** captures the scene without controls. **Postcard** adds the city lettering, location, time, weather and stamp. Choose **Save PNG** to keep the result. You can reopen the golden ticket from **Postmarks**.

## Waterfront map

Press **1** for the opening panorama. The numbered markers below match keys **2–8**. Follow Palm Boulevard beyond the map or pan inland to explore the surrounding neighbourhoods.

[![Waterfront map. 2 Rosa Hotel, 3 Palm Boulevard, 4 Rose Viaduct, 5 Parasol Beach, 6 Deco Quarter, 7 Palm Gardens, 8 Harbour Light.](docs/Map.jpg)](docs/Map.jpg)

## Controls

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Orbit | Left-drag or drag with one finger | Arrow keys |
| Pan | Right-drag or drag with two fingers | W A S D |
| Zoom | Scroll, pinch or use the zoom buttons | + / − |
| Visit a landmark | Select a view in the city menu | 1–8 |
| Pause or resume | Play or pause in the city menu | Space with the city focused |
| Open the camera | Camera button in the city menu | P |
| Hide or restore controls | **Settings → Hide controls**, then tap the city | H |
| Reset the view | Reset arrow | R |
| Close a panel or leave a ride | Close the panel or drag away from the ride | Esc |

If your device prefers reduced motion, the simulation starts paused. Use the play button to start it. For lighter rendering, open **Settings** and set **Detail** to **Light**. **Street activity** starts at 60% and ranges from 0% to 100%.

## Run locally

Use Node.js and npm. The project was tested with Node.js 25.2.1. The compiled WebAssembly module is included, so you can run the city without a C++ toolchain.

```sh
git clone https://github.com/FocalAgency/porto-rosa-city.git
cd porto-rosa-city
npm ci
npm run dev
```

Open the local address printed by Vite.

### Build and test

```sh
npm test
npm run build
npx vite preview
```

The build type-checks TypeScript and writes the static site to `dist/`. To run the browser checks after building, use a second terminal.

```sh
npm run qa
node tests/entry.mjs
node tests/expansion.mjs
node tests/radio.mjs
node tests/souvenir.mjs
```

The browser checks use Playwright. The focused checks above launch Google Chrome and require WebGL 2. The main QA suite uses Chrome on macOS and Playwright Chromium elsewhere.

## How the city works

Three.js renders the city from an orthographic camera. A depth pass draws ink outlines around buildings, boats and trees. The waterfront has a fixed layout, while the surrounding streets reuse blocks and building geometry as the camera moves.

| System | Source |
| --- | --- |
| City layout and architecture | [District grid](src/district-grid.ts) · [Neighbourhoods](src/districts.ts) · [Buildings](src/avenue-buildings.ts) |
| Traffic, pedestrians and boats | [C++ simulation](engine/life.cpp) · [Moving models](src/life.ts) · [Street signals](src/street.ts) |
| Lighting, water and weather | [Renderer](src/render.ts) · [Ocean](src/ocean.ts) · [Daylight](src/daylight.ts) · [Weather](src/calendar.ts) |
| Radio and city sounds | [Radio](src/radio.ts) · [Soundscape](src/soundscape.ts) |
| Collectibles and camera | [Postmarks](src/postmarks.ts) · [Photo booth](src/souvenir.ts) · [Postcard artwork](src/postcard.ts) |

To change the simulation, edit [engine/life.cpp](engine/life.cpp) and run `npm run engine` followed by `npm run build`. The [build script](engine/build.sh) targets `wasm32-freestanding` and uses Zig from your PATH or the `ZIG` environment variable.

## Art and music

**Porto Rosa FM** plays *Porto Rosa Keeps the Night* by **vxstash**.

[City panorama](Panorama.png) · [Portrait postcard](Postcard.png) · [High sun](art/01-High-sun.png) · [Harbour](art/02-Harbour.png) · [After dark](art/03-After-dark.png)

Built with TypeScript, Three.js and C++ compiled to WebAssembly. The [Three.js MIT licence](THREE-LICENSE.txt) applies to Three.js.
