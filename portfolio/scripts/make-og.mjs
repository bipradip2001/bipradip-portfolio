// Builds public/og.jpg (1200×630): notebook paper, name + title on the left, the Good Ads Matter poster taped on the right.
import sharp from 'sharp';
const W = 1200, H = 630;
const poster = await sharp('public/media/portrait/good-ads-matter.webp').resize({ height: 540 }).toBuffer();
const pw = (await sharp(poster).metadata()).width;
const grid = Array.from({ length: Math.ceil(W / 22) }, (_, i) => `<line x1="${i * 22}" y1="0" x2="${i * 22}" y2="${H}" stroke="#e4dfd1"/>`).join('')
  + Array.from({ length: Math.ceil(H / 22) }, (_, i) => `<line x1="0" y1="${i * 22}" x2="${W}" y2="${i * 22}" stroke="#e4dfd1"/>`).join('');
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#f6f3ea"/>${grid}
  <line x1="46" y1="0" x2="46" y2="${H}" stroke="#f2a7a0" stroke-width="2"/>
  <rect x="80" y="86" width="12" height="12" fill="#ff6a1a" stroke="#151515" stroke-width="2"/>
  <text x="104" y="99" font-family="Helvetica, Arial" font-size="22" fill="#6b6761">Bengaluru, India</text>
  <text x="76" y="250" font-family="Helvetica, Arial" font-weight="800" font-size="92" fill="#151515">BIPRADIP</text>
  <text x="76" y="345" font-family="Helvetica, Arial" font-weight="800" font-size="92" fill="#151515">MANDAL</text>
  <rect x="72" y="398" width="430" height="22" fill="#ffd84a"/>
  <text x="76" y="418" font-family="Helvetica, Arial" font-weight="700" font-size="34" fill="#151515">BRAND MARKETING &amp; CONTENT</text>
  <text x="76" y="462" font-family="Helvetica, Arial" font-weight="700" font-size="34" fill="#8a857c">SPECIALIST</text>
  <text x="76" y="560" font-family="Helvetica, Arial" font-size="22" fill="#6b6761">375% engagement · 500+ creatives · 40+ brands</text>
  <rect x="${W - pw - 60}" y="28" width="${pw}" height="540" fill="#000" opacity=".12" transform="translate(6 8)"/>
</svg>`;
const tape = Buffer.from(`<svg width="110" height="30" xmlns="http://www.w3.org/2000/svg"><rect width="110" height="30" fill="#ffd84a" opacity=".8"/></svg>`);
await sharp(Buffer.from(svg)).composite([
  { input: poster, left: W - pw - 60, top: 28 },
  { input: tape, left: W - pw - 60 + Math.round(pw / 2) - 55, top: 16 },
]).jpeg({ quality: 82 }).toFile('public/og.jpg');
console.log('public/og.jpg');
