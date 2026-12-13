// Coordinates follow the postcard itself. The SVG and the original art use the
// same centre crop, so the light stays on the beacon on every screen.
export function harbour() {
  const sky = document.getElementById('harbour-light')!
  let seed = 327
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const timing = (seconds: number) =>
    'style="animation-delay:-' +
    (rand() * seconds).toFixed(2) +
    's;animation-duration:' +
    seconds.toFixed(2) +
    's"'
  let art = `<defs>
    <radialGradient id="halo"><stop stop-color="#fffacc"/><stop offset=".2" stop-color="#ffcb64" stop-opacity=".72"/><stop offset="1" stop-color="#ff9540" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam"><stop stop-color="#fcffd8" stop-opacity=".88"/><stop offset="1" stop-color="#ffebb2" stop-opacity="0"/></linearGradient>
  </defs>
  <ellipse cx="669" cy="87" rx="73" ry="48" opacity=".52" fill="url(#halo)"/>
  <ellipse cx="94" cy="354" rx="31" ry="28" fill="url(#halo)" class="pulse"/>
  <path d="M96 352L306 320V389L96 357Z" fill="url(#beam)" class="beam"/>
  `
  // Restrict highlights to the water, avoiding the sand, boats and stone piers.
  for (let i = 0; i < 148; i++) {
    const y = 391 + rand() * 155
    const min = Math.max(193, 301 - (y - 391) * 1.55)
    const x = min + rand() * (Math.min(944, 662 + (y - 391) * 2.5) - min)
    if ((x < 370 && y > 429 && y < 483) || (x > 622 && x < 686 && y < 487)) continue
    const r = 1.7 + rand() ** 2 * 9
    art +=
      '<ellipse class="ripple" cx="' +
      x.toFixed(1) +
      '" cy="' +
      y.toFixed(1) +
      '" rx="' +
      r.toFixed(2) +
      '" ry="' +
      (0.29 + rand() * 0.63).toFixed(2) +
      '" fill="#fffad1" ' +
      timing(1.8 + rand() * 3.45) +
      '/>'
  }
  for (const [x, y, size, delay] of [
    [262, 46, 0.81, 0],
    [319, 18, 0.54, -3],
    [590, 34, 0.66, -8],
    [629, 51, 0.41, -6],
  ]) {
    art +=
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      size +
      ')"><g class="soar" style="animation-delay:' +
      delay +
      's"><path class="wing" d="M-14-3Q-4-4 0 2Q4-5 15-6Q5-2 0 5Q-6 0-14-3Z" fill="#fff7dc" stroke="#854759" stroke-width=".8"/></g></g>'
  }
  sky.innerHTML = art
}
