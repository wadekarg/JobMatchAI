import { resolve } from 'node:path';
import { defineConfig } from 'wxt';

// P0.1: the service worker is a WXT entrypoint (src/entrypoints/background.ts)
// that bundles the legacy background.js and everything it imports. The legacy
// page and content-script files still ship unchanged: they are copied
// byte-for-byte to the same paths they had at the repo root, so the <script>
// tags in profile.html and the content_scripts list below keep working. Files
// leave this list as they move into src/ (strangler pattern, AGENTS §8).
const LEGACY_FILES = [
  // content scripts, in load order (they share globals)
  'lib/urlKey.js',
  'lib/fieldFilter.js',
  'lib/visaPhrases.js',
  'directFill.js',
  'content.js',
  'styles.css',
  // profile page
  'profile.html',
  'profile.js',
  'libs/pdf.min.js',
  'libs/pdf.worker.min.js',
  'libs/mammoth.browser.min.js',
  'libs/jszip.min.js',
  // icons
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
];

function legacyAssets(root: string) {
  return LEGACY_FILES.map((f) => ({ absoluteSrc: resolve(root, f), relativeDest: f }));
}

export default defineConfig({
  srcDir: 'src',
  manifestVersion: 3,
  // version / version_name come from package.json (the single source of truth).
  manifest: {
    name: 'JobMatch AI – Smart Resume & Job Analyzer',
    description:
      'Analyze job postings against your resume using AI. Get match scores, skill gap analysis, and auto-fill applications.',
    permissions: ['storage', 'activeTab', 'webNavigation'],
    host_permissions: [
      'https://api.anthropic.com/*',
      'https://api.openai.com/*',
      'https://generativelanguage.googleapis.com/*',
      'https://api.groq.com/*',
      'https://api.cerebras.ai/*',
      'https://api.together.xyz/*',
      'https://openrouter.ai/*',
      'https://api.mistral.ai/*',
      'https://api.deepseek.com/*',
      'https://api.cohere.com/*',
      'https://jobmatchai-h1b.wadekargajanan.workers.dev/*',
    ],
    action: {
      default_icon: {
        16: 'icons/icon16.png',
        48: 'icons/icon48.png',
        128: 'icons/icon128.png',
      },
    },
    // Unchanged from v1.0.7 in this PR. Narrowing <all_urls> is P0.4.
    content_scripts: [
      {
        matches: ['<all_urls>'],
        js: ['lib/urlKey.js', 'lib/fieldFilter.js', 'lib/visaPhrases.js', 'directFill.js', 'content.js'],
        css: ['styles.css'],
        run_at: 'document_idle',
        all_frames: true,
      },
    ],
    web_accessible_resources: [
      {
        resources: [
          'libs/pdf.min.js',
          'libs/pdf.worker.min.js',
          'libs/mammoth.browser.min.js',
          'libs/jszip.min.js',
        ],
        matches: ['<all_urls>'],
      },
    ],
    icons: {
      16: 'icons/icon16.png',
      48: 'icons/icon48.png',
      128: 'icons/icon128.png',
    },
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
    },
  },
  hooks: {
    'build:publicAssets': (wxt, files) => {
      files.push(...legacyAssets(wxt.config.root));
    },
  },
});
