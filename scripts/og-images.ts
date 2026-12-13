/**
 * Genera las imágenes Open Graph (1200×630, PNG) en public/og/: og-es.png y og-en.png.
 *
 *   node scripts/og-images.ts
 *
 * Usa Chrome sin interfaz para capturar una composición HTML hecha solo con piezas del kit
 * (logo con lema, patrón de circuitos, paleta y fuentes de marca). No forma parte del build:
 * las imágenes se generan una vez y se versionan. Vuelve a ejecutarlo si cambian los textos.
 * Chrome: variable CHROME_PATH o la ruta habitual de cada sistema.
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'public', 'og')
const SIZE = { width: 1200, height: 630 }

const COPY = {
  es: { title: 'Software a la medida', subtitle: 'ERP · IoT · Logística' },
  en: { title: 'Custom software', subtitle: 'ERP · IoT · Logistics' },
} as const

const fileUrl = (...parts: string[]) => pathToFileURL(join(ROOT, ...parts)).href

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ]
  const found = candidates.find((c): c is string => Boolean(c) && existsSync(c!))
  if (!found) throw new Error('No se encontró Chrome. Define CHROME_PATH.')
  return found
}

function page(locale: keyof typeof COPY): string {
  const { title, subtitle } = COPY[locale]
  const font = (family: string, pkg: string, file: string) =>
    `@font-face { font-family: '${family}'; font-weight: 100 900; src: url('${fileUrl('node_modules', '@fontsource-variable', pkg, 'files', file)}') format('woff2'); }`

  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="UTF-8" />
<style>
  ${font('Montserrat', 'montserrat', 'montserrat-latin-wght-normal.woff2')}
  ${font('Inter', 'inter', 'inter-latin-wght-normal.woff2')}
  * { box-sizing: border-box; margin: 0; }
  html, body { width: ${SIZE.width}px; height: ${SIZE.height}px; overflow: hidden; }
  body {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 96px;
    background: #0b1f3a url('${fileUrl('public', 'brand', 'patterns', 'patron-mosaico-200.svg')}') repeat;
    color: #ffffff;
    font-family: 'Inter', sans-serif;
  }
  /* Velo marino a la izquierda: el patrón queda de textura y el texto respira. */
  body::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, #0b1f3a 0%, #0b1f3a 55%, rgba(11, 31, 58, 0.55) 100%);
  }
  .content { position: relative; }
  .logo { display: block; width: 420px; height: auto; margin-left: -18px; margin-bottom: 36px; }
  .bar { width: 72px; height: 6px; background: #d7192f; margin-bottom: 28px; }
  h1 { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 84px; line-height: 1.05; letter-spacing: -0.01em; }
  p { margin-top: 20px; font-size: 36px; font-weight: 500; color: #a9b6c8; letter-spacing: 0.02em; }
</style>
</head>
<body>
  <div class="content">
    <img class="logo" src="${fileUrl('public', 'brand', 'logo', `horizontal-lema-${locale}-oscuro.svg`)}" alt="" />
    <div class="bar"></div>
    <h1>${title}</h1>
    <p>${subtitle}</p>
  </div>
</body>
</html>`
}

/** Ancho y alto de un PNG, leídos de su cabecera IHDR. */
async function pngSize(path: string) {
  const header = await readFile(path)
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) }
}

const chrome = findChrome()
const work = await mkdtemp(join(tmpdir(), 'og-'))
await mkdir(OUT_DIR, { recursive: true })

try {
  for (const locale of Object.keys(COPY) as (keyof typeof COPY)[]) {
    const html = join(work, `og-${locale}.html`)
    const png = join(OUT_DIR, `og-${locale}.png`)
    await writeFile(html, page(locale))
    execFileSync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--force-device-scale-factor=1',
      `--window-size=${SIZE.width},${SIZE.height}`,
      '--virtual-time-budget=5000', // espera a fuentes e imágenes
      `--user-data-dir=${join(work, 'profile')}`,
      `--screenshot=${png}`,
      pathToFileURL(html).href,
    ], { stdio: 'ignore' })

    const size = await pngSize(png)
    if (size.width !== SIZE.width || size.height !== SIZE.height) {
      throw new Error(`og-${locale}.png mide ${size.width}×${size.height}, se esperaba ${SIZE.width}×${SIZE.height}`)
    }
    console.log(`public/og/og-${locale}.png · ${size.width}×${size.height}`)
  }
} finally {
  await rm(work, { recursive: true, force: true })
}
