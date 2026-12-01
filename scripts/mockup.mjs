// Compune o imagine „laptop + telefon” dintr-o captură desktop (1440×900) și una de telefon (390×844, @2x).
// Folosire: node scripts/mockup.mjs <desktop.png> <telefon.png> <iesire.png> <culoare #hex> <eticheta>
// Imaginea are 1600×1200 (4:3), potrivită pentru galeria de proiecte de pe Upwork.
import sharp from 'sharp';

const [desk, phone, out, color = '#0E7C86', label = ''] = process.argv.slice(2);
const W = 1600, H = 1200;

// fundal: gradient în culoarea brandului, cu o lumină moale
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${color}" stop-opacity=".42"/></linearGradient>
    <radialGradient id="r" cx=".3" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#F4F5F7"/><rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#r)"/>
  <!-- umbrele dispozitivelor -->
  <rect x="150" y="250" width="1210" height="790" rx="30" fill="#0b0f1a" opacity=".28" filter="url(#s)"/>
  <rect x="1150" y="470" width="330" height="680" rx="50" fill="#0b0f1a" opacity=".32" filter="url(#s)"/>
  ${label ? `<g font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="2">
    <rect x="96" y="80" width="${label.length * 22 + 48}" height="56" rx="28" fill="${label === 'PREMIUM' ? '#F59E0B' : '#0B1120'}"/>
    <text x="${120}" y="118" fill="${label === 'PREMIUM' ? '#1A1206' : '#FFFFFF'}">${label}</text></g>` : ''}
</svg>`;

// laptopul: rama, ecranul și baza
const LX = 140, LY = 200, SW = 1180, SH = 738, B = 22;
const laptop = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="${LX}" y="${LY}" width="${SW + B * 2}" height="${SH + B * 2 + 14}" rx="28" fill="#1C1D22"/>
  <circle cx="${LX + B + SW / 2}" cy="${LY + 12}" r="4" fill="#3A3B42"/>
  <path d="M${LX - 70} ${LY + SH + B * 2 + 14} h${SW + B * 2 + 140} l-26 30 h${-(SW + B * 2 + 88)} z" fill="#C9CCD3"/>
  <rect x="${LX + (SW + B * 2) / 2 - 90}" y="${LY + SH + B * 2 + 14}" width="180" height="10" rx="5" fill="#A9ADB6"/>
</svg>`;

// telefonul: ramă neagră, colțuri rotunjite, decupaj sus
const PW = 300, PH = 649, PB = 14, PX = 1160, PY = 440;
const phoneFrame = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW + PB * 2}" height="${PH + PB * 2}">
  <rect width="${PW + PB * 2}" height="${PH + PB * 2}" rx="52" fill="#111216"/>
  <rect x="${(PW + PB * 2) / 2 - 50}" y="${PB + 8}" width="100" height="26" rx="13" fill="#111216"/>
</svg>`;
const round = (w, h, r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);

const screen = await sharp(desk).resize(SW, SH, { fit: 'cover', position: 'top' }).png().toBuffer();
const phoneImg = await sharp(phone).resize(PW, PH, { fit: 'cover', position: 'top' })
  .composite([{ input: round(PW, PH, 40), blend: 'dest-in' }]).png().toBuffer();
// decupajul de sus al telefonului se pune după captură, ca să stea peste ea
const notch = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="18"><rect width="64" height="18" rx="9" fill="#111216"/></svg>`);

await sharp(Buffer.from(bg))
  .composite([
    { input: Buffer.from(laptop), left: 0, top: 0 },
    { input: screen, left: LX + B, top: LY + B },
    { input: Buffer.from(phoneFrame), left: PX, top: PY },
    { input: phoneImg, left: PX + PB, top: PY + PB },
    { input: notch, left: PX + PB + PW / 2 - 32, top: PY + PB + 4 }
  ])
  .png({ compressionLevel: 9 })
  .toFile(out);
console.log('ok', out);
