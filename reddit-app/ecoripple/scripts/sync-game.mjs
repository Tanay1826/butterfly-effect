import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEVVIT_ROOT = path.resolve(__dirname, '..');
const GAME_ROOT = path.resolve(DEVVIT_ROOT, '../..');

const CLIENT_GAME_DIR = path.join(DEVVIT_ROOT, 'src', 'client', 'game');
const SERVER_SHARED_DIR = path.join(DEVVIT_ROOT, 'src', 'server', 'game-shared');
const SERVER_SERVICES_DIR = path.join(DEVVIT_ROOT, 'src', 'server', 'game-services');

const CLIENT_SUBDIRS = [
  'assets',
  'community',
  'components',
  'game',
  'leaderboard',
  'localization',
  'platform/interfaces',
  'screens',
  'services',
  'storage',
  'styles',
  'tutorial',
];

const SERVER_SERVICE_SUBDIRS = [
  'community',
  'dailyReset',
  'ranking',
  'validation',
];

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function rewriteServerImports(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await rewriteServerImports(fullPath);
    } else if (entry.isFile() && fullPath.endsWith('.ts')) {
      let content = await fs.readFile(fullPath, 'utf8');
      content = content
        .replace(/(['"])\.\.\/\.\.\/src\/game\//g, '$1../../game-shared/game/')
        .replace(/(['"])\.\.\/\.\.\/src\/storage\//g, '$1../../game-shared/storage/')
        .replace(/(['"])\.\.\/src\/game\//g, '$1../game-shared/game/')
        .replace(/(['"])\.\.\/src\/storage\//g, '$1../game-shared/storage/');
      await fs.writeFile(fullPath, content, 'utf8');
    }
  }
}

function transformAppTsx(source) {
  let out = source;

  // 1. Replace LocalPlatformAdapter with DevvitPlatformAdapter
  out = out.replace(
    "import { LocalPlatformAdapter } from './platform/local/LocalPlatformAdapter';",
    "import { DevvitPlatformAdapter } from '../devvit/DevvitPlatformAdapter';"
  );
  out = out.replace(
    'new LocalPlatformAdapter()',
    'new DevvitPlatformAdapter()'
  );

  // 2. Replace localStorage helpers with Devvit server Redis preferences helpers
  const storageBlockRegex =
    /const STORAGE_LANG =[\s\S]*?function safeStorageSet\([\s\S]*?\n\}/;
  if (!storageBlockRegex.test(out)) {
    throw new Error('Could not locate localStorage helper block in src/App.tsx');
  }
  out = out.replace(
    storageBlockRegex,
    `interface UserPreferences {
  language: Language;
  soundEnabled: boolean;
  tutorialDone: boolean;
}

async function fetchDevvitPreferences(): Promise<UserPreferences | null> {
  try {
    const res = await fetch('/api/preferences/me');
    if (!res.ok) return null;
    return (await res.json()) as UserPreferences;
  } catch {
    return null;
  }
}

async function saveDevvitPreferences(patch: Partial<UserPreferences>): Promise<void> {
  try {
    await fetch('/api/preferences/me', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(patch),
    });
  } catch {
    // Keep UI responsive even if preference persistence fails transiently
  }
}`
  );

  // 3. Replace initial state reads from safeStorageGet
  out = out.replace(
    /const \[language, setLanguage\] = useState<Language>\(\(\) => \{[\s\S]*?\}\);/,
    "const [language, setLanguage] = useState<Language>('en');"
  );
  out = out.replace(
    /const \[soundEnabled, setSoundEnabled\] = useState<boolean>\(\(\) => \{[\s\S]*?\}\);/,
    `const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    soundService.setEnabled(false);
    return false;
  });`
  );
  out = out.replace(
    /const \[tutorialDone, setTutorialDone\] = useState<boolean>\(\s*\(\) => safeStorageGet\(STORAGE_TUTORIAL\) === 'true'\s*\);/,
    'const [tutorialDone, setTutorialDone] = useState<boolean>(false);'
  );
  out = out.replace(
    /const \[showWelcome, setShowWelcome\] = useState<boolean>\(\s*\(\) => safeStorageGet\(STORAGE_TUTORIAL\) !== 'true'\s*\);/,
    'const [showWelcome, setShowWelcome] = useState<boolean>(false);'
  );

  // 4. Hydrate preferences from Devvit server Redis on mount
  out = out.replace(
    'const handleLanguageChange = (nextLang: Language) => {',
    `useEffect(() => {
    let active = true;
    void fetchDevvitPreferences().then((prefs) => {
      if (!active) return;
      if (prefs) {
        setLanguage(prefs.language === 'hi' ? 'hi' : 'en');
        setSoundEnabled(Boolean(prefs.soundEnabled));
        soundService.setEnabled(Boolean(prefs.soundEnabled));
        const done = Boolean(prefs.tutorialDone);
        setTutorialDone(done);
        setShowWelcome(!done);
      } else {
        setShowWelcome(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLanguageChange = (nextLang: Language) => {`
  );

  // 5. Replace safeStorageSet calls with saveDevvitPreferences
  out = out.replace(
    'safeStorageSet(STORAGE_LANG, nextLang);',
    'void saveDevvitPreferences({ language: nextLang });'
  );
  out = out.replace(
    'safeStorageSet(STORAGE_SOUND, String(next));',
    'void saveDevvitPreferences({ soundEnabled: next });'
  );
  out = out.replace(
    "safeStorageSet(STORAGE_TUTORIAL, 'true');",
    'void saveDevvitPreferences({ tutorialDone: true });'
  );

  return out;
}

async function main() {
  console.log('Syncing Butterfly Effect game into Devvit Web app...');

  // Clean previous synced folders
  await fs.rm(CLIENT_GAME_DIR, { recursive: true, force: true });
  await fs.rm(SERVER_SHARED_DIR, { recursive: true, force: true });
  await fs.rm(SERVER_SERVICES_DIR, { recursive: true, force: true });

  // Copy client modules
  for (const sub of CLIENT_SUBDIRS) {
    await copyDir(
      path.join(GAME_ROOT, 'src', sub),
      path.join(CLIENT_GAME_DIR, sub)
    );
  }

  // Copy and transform App.tsx
  const appSource = await fs.readFile(path.join(GAME_ROOT, 'src', 'App.tsx'), 'utf8');
  const transformedApp = transformAppTsx(appSource);
  await fs.writeFile(path.join(CLIENT_GAME_DIR, 'App.tsx'), transformedApp, 'utf8');

  // Copy server shared game engine & storage interface
  await copyDir(
    path.join(GAME_ROOT, 'src', 'game'),
    path.join(SERVER_SHARED_DIR, 'game')
  );
  await copyDir(
    path.join(GAME_ROOT, 'src', 'storage'),
    path.join(SERVER_SHARED_DIR, 'storage')
  );

  // Copy server domain services & rewrite imports
  for (const sub of SERVER_SERVICE_SUBDIRS) {
    await copyDir(
      path.join(GAME_ROOT, 'server', sub),
      path.join(SERVER_SERVICES_DIR, sub)
    );
  }
  await rewriteServerImports(SERVER_SERVICES_DIR);

  console.log('Sync complete!');
}

main().catch((err) => {
  console.error('Failed to sync game:', err);
  process.exit(1);
});
