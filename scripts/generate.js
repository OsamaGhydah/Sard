#!/usr/bin/env node
/**
 * Code generators for the feature-based structure (see ARCHITECTURE.md).
 *
 *   npm run gen:feature   -- <feature-name>                      e.g. claims-v2
 *   npm run gen:screen    -- <feature-name> <Name>               e.g. claims ClaimHistory   -> ClaimHistoryScreen + route
 *   npm run gen:component -- <feature-name|shared> <Name> [--hook]
 *   npm run gen:ui        -- <Name>                              -> src/shared/ui/<Name> + barrel export
 *
 * Every component is a folder:
 *   <Name>/<Name>.tsx  <Name>.styles.ts  <Name>.types.ts  [use<Name>.ts]  index.ts
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const ROUTES = path.join(SRC, 'app/navigation/Routes.ts');

const fail = msg => {
  console.error(`❌  ${msg}`);
  process.exit(1);
};
const isPascal = s => /^[A-Z][A-Za-z0-9]*$/.test(s);
const isKebab = s => /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(s);
const rel = p => path.relative(ROOT, p).replace(/\\/g, '/');

function write(file, content) {
  if (fs.existsSync(file)) fail(`${rel(file)} already exists`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content.replace(/^\n/, ''));
  console.log(`✔️  ${rel(file)}`);
}

function appendLine(file, line) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (cur.includes(line)) return;
  fs.writeFileSync(file, cur.replace(/\n*$/, '\n') + line + '\n');
  console.log(`✔️  ${rel(file)} (+ export)`);
}

function component(dir, name, { hook = false } = {}) {
  const base = path.join(dir, name);
  write(
    path.join(base, `${name}.types.ts`),
    `
export type ${name}Props = {
  // TODO: props
};
`,
  );
  write(
    path.join(base, `${name}.styles.ts`),
    `
import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (isRTL: boolean, theme: typeof Colors = Colors) =>
  StyleSheet.create({
    container: {},
  });
`,
  );
  if (hook) {
    write(
      path.join(base, `use${name}.ts`),
      `
import { ${name}Props } from './${name}.types';

export function use${name}(props: ${name}Props) {
  // state, form and API calls go here
  return {};
}
`,
    );
  }
  write(
    path.join(base, `${name}.tsx`),
    `
import React, { useMemo } from 'react';
import { View } from 'react-native';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStyles } from './${name}.styles';
import { ${name}Props } from './${name}.types';
${hook ? `import { use${name} } from './use${name}';\n` : ''}
const ${name} = (props: ${name}Props) => {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL), [isRTL]);
${hook ? `  const state = use${name}(props);\n` : ''}
  return <View style={styles.container} />;
};

export default ${name};
`,
  );
  write(
    path.join(base, 'index.ts'),
    `
export { default } from './${name}';
export type { ${name}Props } from './${name}.types';
`,
  );
}

function featureDir(name) {
  if (!isKebab(name)) fail(`feature name must be kebab-case, got "${name}"`);
  return path.join(SRC, 'features', name);
}

const commands = {
  feature([name]) {
    const dir = featureDir(name || '');
    if (fs.existsSync(dir)) fail(`${rel(dir)} already exists`);
    for (const sub of ['screens', 'components', 'hooks', 'api']) {
      fs.mkdirSync(path.join(dir, sub), { recursive: true });
      fs.writeFileSync(path.join(dir, sub, '.gitkeep'), '');
    }
    write(path.join(dir, 'types.ts'), `\n// Types of the ${name} feature\nexport {};\n`);
    write(path.join(dir, 'constants.ts'), `\n// Constants of the ${name} feature\nexport {};\n`);
    write(
      path.join(dir, 'index.ts'),
      `\n// Public API of the ${name} feature. Import from '@/features/${name}' only.\nexport {};\n`,
    );
  },

  screen([feature, name]) {
    const dir = featureDir(feature || '');
    if (!fs.existsSync(dir)) fail(`feature ${rel(dir)} does not exist (npm run gen:feature -- ${feature})`);
    if (!isPascal(name || '')) fail('screen name must be PascalCase, e.g. ClaimHistory');
    const screen = name.endsWith('Screen') ? name : `${name}Screen`;
    const routeKey = screen.replace(/Screen$/, '');
    const base = path.join(dir, 'screens', screen);
    write(
      path.join(base, `${screen}.tsx`),
      `
import React from 'react';
import { CustomLayout } from '@/shared/layout';
import { TranslatedText } from '@/shared/i18n';

type Props = { navigation: any; route: any };

export default function ${screen}({ navigation, route }: Props) {
  return (
    <CustomLayout headerText="${routeKey}">
      <TranslatedText>${routeKey}</TranslatedText>
    </CustomLayout>
  );
}
`,
    );
    write(path.join(base, 'index.ts'), `\nexport { default } from './${screen}';\n`);
    appendLine(path.join(dir, 'index.ts'), `export { default as ${screen} } from './screens/${screen}';`);

    // register route
    let routes = fs.readFileSync(ROUTES, 'utf8');
    if (new RegExp(`\\b${routeKey}:`).test(routes)) return console.log(`⚠️  ${routeKey} already in Routes.ts`);
    routes = routes
      .replace(/export const Routes = \{/, m => `${m}\n  ${routeKey}: '${routeKey}',`)
      .replace(/(export const Screens[\s\S]*?> = \{)/, m => `${m}\n  ${routeKey}: require('@/features/${feature}').${screen},`);
    fs.writeFileSync(ROUTES, routes);
    console.log(`✔️  ${rel(ROUTES)} (+ ${routeKey})`);
  },

  component([where, name, ...flags]) {
    if (!isPascal(name || '')) fail('component name must be PascalCase');
    const dir = where === 'shared' ? path.join(SRC, 'shared/components') : path.join(featureDir(where || ''), 'components');
    if (where !== 'shared' && !fs.existsSync(path.dirname(dir))) fail(`feature "${where}" does not exist`);
    component(dir, name, { hook: flags.includes('--hook') });
    if (where === 'shared') appendLine(path.join(SRC, 'shared/components/index.ts'), `export { default as ${name} } from './${name}';`);
  },

  ui([name]) {
    if (!isPascal(name || '')) fail('component name must be PascalCase');
    component(path.join(SRC, 'shared/ui'), name);
    appendLine(path.join(SRC, 'shared/ui/index.ts'), `export { default as ${name} } from './${name}';`);
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!commands[cmd]) fail(`unknown command "${cmd}". Use: feature | screen | component | ui`);
commands[cmd](args);
