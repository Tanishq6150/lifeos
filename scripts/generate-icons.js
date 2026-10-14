const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate valid SVG icons
function createSvgIcon(size) {
  const fontSize = Math.round(size * 0.48);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${Math.round(size * 0.22)}" fill="#0a0a0a"/>
  <rect x="${Math.round(size * 0.08)}" y="${Math.round(size * 0.08)}" width="${Math.round(size * 0.84)}" height="${Math.round(size * 0.84)}" rx="${Math.round(size * 0.18)}" fill="#171717" stroke="#262626" stroke-width="${Math.max(1, Math.round(size * 0.015))}"/>
  <text x="50%" y="54%" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="bold" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">L</text>
</svg>`;
}

fs.writeFileSync(path.join(iconsDir, 'icon-192.svg'), createSvgIcon(192));
fs.writeFileSync(path.join(iconsDir, 'icon-512.svg'), createSvgIcon(512));

console.log('SVG icons generated in public/icons/');
