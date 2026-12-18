// Inline the production assets so a reviewer can open the page from disk.
import { readFileSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
const read = (name) => readFileSync('dist/' + name, 'utf8')
const types = { '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' }
function data(name) {
  const type = types[extname(name)]
  if (!type) throw Error('Unknown file type: ' + name)
  return 'data:' + type + ';base64,' + readFileSync('dist/assets/' + name).toString('base64')
}
const html = read('index.html')
  .replace(/<script type="module"[^>]+src="([^"]+)"[^>]*><\/script>/, (_, file) => {
    const js = read(file).replace(/new URL\("([^"]+)",import.meta.url\).href/g, (_, name) =>
      JSON.stringify(data(name)),
    )
    if (js.includes('import.meta')) throw Error('Unresolved module-relative URL')
    return '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>'
  })
  .replace(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/, (_, file) => {
    const css = read(file).replace(/url\(\.\/([^)]+)\)/g, (_, name) => 'url(' + data(name) + ')')
    return '<style>' + css + '</style>'
  })
  .replace(/href="\.\/assets\/([^"]+\.svg)"/, (_, name) => 'href="' + data(name) + '"')
if (html.includes('./assets/') || !html.includes('data:font/woff2') || !html.includes('data:image/webp'))
  throw Error('Unresolved assets')
const credits = read('credits.txt').replaceAll('--', '—')
writeFileSync('portfolio-preview.html', html + '\n<!-- ' + credits + ' -->')
