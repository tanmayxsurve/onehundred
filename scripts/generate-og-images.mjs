import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const publicDir = path.join(process.cwd(), 'public');

// Create SVG for OG image (1200x630)
const svgOG1200 = `
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .bg { fill: #E8ECE6; }
      .grid { stroke: #101A14; stroke-width: 1; opacity: 0.08; }
      .title { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 96px; font-weight: 800; fill: #101A14; letter-spacing: -2px; }
      .subtitle { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 36px; fill: #56645A; }
      .cell { fill: #1E7B4D; }
    </style>
  </defs>

  <!-- Background -->
  <rect class="bg" width="1200" height="630"/>

  <!-- Grid pattern -->
  <g class="grid">
    ${Array.from({ length: 12 }).map((_, i) => `<line x1="0" y1="${i * 100}" x2="1200" y2="${i * 100}"/>`).join('')}
    ${Array.from({ length: 13 }).map((_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="630"/>`).join('')}
  </g>

  <!-- Logo grid (100 cells) -->
  <g id="logo">
    ${Array.from({ length: 100 }).map((_, i) => {
      const x = 420 + (i % 10) * 12;
      const y = 220 + Math.floor(i / 10) * 12;
      return `<rect class="cell" x="${x}" y="${y}" width="10" height="10" rx="1"/>`;
    }).join('')}
  </g>

  <!-- Text -->
  <text x="600" y="420" class="title" text-anchor="middle">onehundred</text>
  <text x="600" y="490" class="subtitle" text-anchor="middle">100 permanent spaces for your brand</text>
</svg>
`;

// Create SVG for square OG image (800x800)
const svgOG800 = `
<svg width="800" height="800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .bg { fill: #E8ECE6; }
      .grid { stroke: #101A14; stroke-width: 1; opacity: 0.08; }
      .title { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 72px; font-weight: 800; fill: #101A14; letter-spacing: -2px; }
      .subtitle { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 28px; fill: #56645A; }
      .cell { fill: #1E7B4D; }
    </style>
  </defs>

  <!-- Background -->
  <rect class="bg" width="800" height="800"/>

  <!-- Grid pattern -->
  <g class="grid">
    ${Array.from({ length: 9 }).map((_, i) => `<line x1="0" y1="${i * 100}" x2="800" y2="${i * 100}"/>`).join('')}
    ${Array.from({ length: 9 }).map((_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="800"/>`).join('')}
  </g>

  <!-- Logo grid (100 cells) -->
  <g id="logo">
    ${Array.from({ length: 100 }).map((_, i) => {
      const x = 300 + (i % 10) * 12;
      const y = 200 + Math.floor(i / 10) * 12;
      return `<rect class="cell" x="${x}" y="${y}" width="10" height="10" rx="1"/>`;
    }).join('')}
  </g>

  <!-- Text -->
  <text x="400" y="420" class="title" text-anchor="middle">onehundred</text>
  <text x="400" y="480" class="subtitle" text-anchor="middle">100 permanent spaces</text>
  <text x="400" y="520" class="subtitle" text-anchor="middle">for your brand</text>
</svg>
`;

async function generateImages() {
  try {
    // Generate 1200x630 image
    await sharp(Buffer.from(svgOG1200))
      .png()
      .toFile(path.join(publicDir, 'og-image.png'));
    console.log('✓ Created og-image.png (1200x630)');

    // Generate 800x800 image
    await sharp(Buffer.from(svgOG800))
      .png()
      .toFile(path.join(publicDir, 'og-image-square.png'));
    console.log('✓ Created og-image-square.png (800x800)');

    console.log('\nOpen Graph images generated successfully!');
  } catch (err) {
    console.error('Error generating images:', err);
    process.exit(1);
  }
}

generateImages();
