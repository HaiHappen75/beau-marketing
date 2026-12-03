// Reference image of Hüpfburgen OWL for /de/gastgeber/event-verleih and the third
// tile of the hub: a real screenshot of the PUBLIC start page of
// https://huepfburg-owl.de, desktop and phone, set side by side on one 4:3 image
// (decision Stephan 03.12.2026: one image as a montage, no text on it — the
// production image has no fonts). The client's release for the reference exists.
// Never screenshots of the admin or the operations app.
//
// Run: pnpm capture:referenz — writes
// public/brand/referenzen/referenz-huepfburgen-owl-desktop-mobil.png (committed).
// The seed uploads it as a media entry; neither the build nor the seed runs this.
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium, devices } from '@playwright/test'
import sharp from 'sharp'

const URL_ = 'https://huepfburg-owl.de'
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public', 'brand', 'referenzen')
const outFile = path.join(outDir, 'referenz-huepfburgen-owl-desktop-mobil.png')

const OFFWHITE = '#f6f5f2'
const LINE = '#e4e2dd'
const INK = '#111111'

/** Closes a cookie banner if there is one — the least consent that closes it. */
async function dismissConsent(page) {
  for (const name of [/nur notwendige/i, /ablehnen/i, /alle ablehnen/i, /akzeptieren/i, /zustimmen/i, /verstanden/i, /ok/i]) {
    const button = page.getByRole('button', { name }).first()
    if (await button.isVisible().catch(() => false)) {
      await button.click().catch(() => {})
      await page.waitForTimeout(600)
      return
    }
  }
}

async function shoot(browser, options) {
  const context = await browser.newContext({ ...options, locale: 'de-DE' })
  const page = await context.newPage()
  await page.goto(URL_, { waitUntil: 'networkidle', timeout: 60_000 })
  await dismissConsent(page)
  // Lazy images and fonts above the fold.
  await page.waitForTimeout(1500)
  const png = await page.screenshot({ type: 'png' })
  await context.close()
  return png
}

const browser = await chromium.launch()
const desktop = await shoot(browser, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
// The full screen height of the phone (the device profile leaves out the browser bars: 664 px).
const phone = await shoot(browser, { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } })
await browser.close()

// Canvas 1600 × 1200 (4:3, the ratio of the Text/Bild block and the hub tiles).
const W = 1600
const H = 1200
const desktopW = 1300
const desktopH = Math.round((desktopW * 900) / 1440)
const desktopImg = await sharp(desktop).resize(desktopW, desktopH).png().toBuffer()

const phoneH = 900
const phoneScreen = await sharp(phone).resize({ height: phoneH - 28 }).png().toBuffer()
const { width: screenW } = await sharp(phoneScreen).metadata()
const phoneW = screenW + 28
const radius = 44
// Phone: dark bezel with rounded corners, the screen inside with rounded corners too.
const bezel = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${phoneW}" height="${phoneH}"><rect width="${phoneW}" height="${phoneH}" rx="${radius}" fill="${INK}"/></svg>`,
)
const screenMask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${screenW}" height="${phoneH - 28}"><rect width="${screenW}" height="${phoneH - 28}" rx="${radius - 12}" fill="#fff"/></svg>`,
)
const screenRounded = await sharp(phoneScreen).composite([{ input: screenMask, blend: 'dest-in' }]).png().toBuffer()
const phoneImg = await sharp(bezel).composite([{ input: screenRounded, left: 14, top: 14 }]).png().toBuffer()

// Desktop: thin frame line around the screenshot.
const frame = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${desktopW + 2}" height="${desktopH + 2}"><rect x="0.5" y="0.5" width="${desktopW + 1}" height="${desktopH + 1}" fill="none" stroke="${LINE}"/></svg>`,
)

const desktopLeft = 70
const desktopTop = 110
const phoneLeft = W - phoneW - 110
const phoneTop = H - phoneH - 70

await mkdir(outDir, { recursive: true })
await sharp({ create: { width: W, height: H, channels: 3, background: OFFWHITE } })
  .composite([
    { input: desktopImg, left: desktopLeft + 1, top: desktopTop + 1 },
    { input: frame, left: desktopLeft, top: desktopTop },
    { input: phoneImg, left: phoneLeft, top: phoneTop },
  ])
  .png({ compressionLevel: 9 })
  .toFile(outFile)

console.log(`geschrieben: ${path.relative(root, outFile)} (${W} × ${H})`)
