// Inlining this local build makes one portable, offline, double-clickable file.
import { readFileSync, writeFileSync } from 'node:fs'
let html = readFileSync('dist/index.html', 'utf8')
const load = (p) => readFileSync('dist/' + p, 'utf8')
html = html
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, src) => '<script type="module">' + load(src).replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, src) => '<style>' + load(src) + '</style>')
if (html.includes('="./assets/')) throw Error('Unbundled resources')
const notice = '\n<!-- Three.js\n' + readFileSync('THREE-LICENSE.txt', 'utf8') + '-->\n'
writeFileSync('Porto Rosa.html', html + notice)
