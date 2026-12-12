// Builds public/og.jpg (1200×630): name + title on near-black, portrait on the right.
import sharp from 'sharp';
const W = 1200, H = 630;
const portrait = await sharp('public/media/portrait/bipradip.webp').resize(420, 630, { fit: 'cover', position: 'top' }).toBuffer();
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#0b0b0c"/>
  <circle cx="72" cy="92" r="7" fill="#ff6a1a"/>
  <text x="92" y="99" font-family="Helvetica, Arial" font-size="20" letter-spacing="4" fill="#9a9792">BENGALURU, INDIA</text>
  <text x="64" y="250" font-family="Helvetica, Arial" font-weight="800" font-size="92" fill="#f4f1ec">BIPRADIP</text>
  <text x="64" y="345" font-family="Helvetica, Arial" font-weight="800" font-size="92" fill="#f4f1ec">MANDAL</text>
  <text x="64" y="430" font-family="Helvetica, Arial" font-weight="700" font-size="34" fill="#ff6a1a">BRAND MARKETING &amp; CONTENT</text>
  <text x="64" y="472" font-family="Helvetica, Arial" font-weight="700" font-size="34" fill="#5d5b58">SPECIALIST</text>
  <text x="64" y="560" font-family="Helvetica, Arial" font-size="22" fill="#9a9792">11.6x ROAS · 500+ creatives · 40+ brands</text>
</svg>`;
await sharp(Buffer.from(svg)).composite([{ input: portrait, left: W - 420, top: 0 }]).jpeg({ quality: 82 }).toFile('public/og.jpg');
console.log('public/og.jpg');
