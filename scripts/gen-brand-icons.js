// Builds src/assets/SVGs/brand/brandIcons.ts from the asset pack's currentColor icons.
// Usage: node scripts/gen-brand-icons.js <asset-pack>/icons/currentColor src/assets/SVGs/brand/brandIcons.ts
const fs = require('fs');
const path = require('path');
const [src, out] = process.argv.slice(2);
const files = fs.readdirSync(src).filter(f => /^ic_.*\.svg$/.test(f)).sort();
const entries = files.map(f => {
  const name = f.replace(/^ic_/, '').replace(/\.svg$/, '');
  const xml = fs.readFileSync(path.join(src, f), 'utf8').trim().replace(/`/g, '');
  return `  ${name}: \`${xml}\`,`;
});
const body = `// Generated from the Chaabi mobile asset pack (icons/currentColor).
// 24x24, stroke 1.8; colour comes from the \`color\` prop via currentColor.
// Do not edit by hand: regenerate from the asset pack instead.
export const brandIcons = {
${entries.join('\n')}
} as const;

export type BrandIconName = keyof typeof brandIcons;
`;
fs.writeFileSync(out, body);
console.log(files.length + ' icons');
