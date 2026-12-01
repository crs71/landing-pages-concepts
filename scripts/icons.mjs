// Generează apple-touch-icon.png (180×180) din favicon.svg-ul fiecărei pagini.
// Rulează: node scripts/icons.mjs   (are nevoie de sharp, instalat ca devDependency)
import sharp from 'sharp';
for (const dir of ['molarbay', 'oven-bean', 'paywren', 'assets']) {
  await sharp(`${dir}/favicon.svg`, { density: 400 }).resize(180, 180).png().toFile(`${dir}/apple-touch-icon.png`);
  console.log('ok', dir);
}
