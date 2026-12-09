const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const PAGES_BASE = '/hobby-hub/';
const HUB_SOURCE = path.join(ROOT, 'pages', 'hub');
const HUB_ART = 'assets/night-study';
const HUB_STYLES = ['assets/css/app.css', 'assets/css/pwa.css'];
const HUB_SCRIPTS = ['assets/js/flavor-messages.js', 'assets/js/app.js', 'assets/js/pwa-client.js'];
const HUB_THEME = '#10131b';
const PUZZLE_LIBRARY = {
  path: 'puzzle-library/',
  title: '謎解き図書館',
  src: 'https://nikoneco.github.io/Puzzle-Library/',
  themeColor: HUB_THEME
};

const APPS = [
  {
    id: 'hub',
    title: '趣味HUB',
    sourceDir: path.join(ROOT, 'gas'),
    outDir: DOCS,
    publicPath: PAGES_BASE,
    gasEndpoint: 'https://script.google.com/macros/s/AKfycbxXGa_ahv1ZvjJ9-kbSqTJbdtY1NgrqJQu85LYERrBEi5QQnl1uwDMCIZ25zzYNMGG1/exec',
    bootstrap: {
      ok: true,
      data: {
        appName: '趣味HUB',
        setup: {},
        modules: [
          {
            module_id: 'study737',
            module_name: '737 Study Finder',
            category: 'aviation',
            description: '737-800の学習ノートと問題検索',
            enabled: true,
            display_order: 1,
            icon: 'book-open',
            target_url: 'https://nikoneco.github.io/Study_Finder/'
          },
          {
            module_id: 'room_library',
            module_name: '趣味部屋図書館',
            category: 'hobby',
            description: '本と資料を眺める趣味部屋の図書館',
            enabled: true,
            display_order: 2,
            icon: 'library',
            target_url: 'https://nikoneco.github.io/hobby-room-library-PWA/'
          },
          {
            module_id: 'lifeboard',
            module_name: 'LifeBoard',
            category: 'daily',
            description: '朝のバス、天気、電車状況をまとめて確認',
            enabled: true,
            display_order: 3,
            icon: 'morning',
            target_url: './lifeboard/'
          },
          {
            module_id: 'izakaya_scout',
            module_name: '居酒屋Scout',
            category: 'daily',
            description: '場所と気分から、今夜の居酒屋候補を3つに絞る',
            enabled: true,
            display_order: 4,
            icon: 'map',
            target_url: './izakaya-scout/'
          },
          {
            module_id: 'celestiframe',
            module_name: 'CelestiFrame',
            category: 'hobby',
            description: '月と星の位置を地図で確認する撮影支援アプリ',
            enabled: true,
            display_order: 5,
            icon: 'celestial',
            target_url: 'https://nikoneco.github.io/CelestiFrame/'
          },
          {
            module_id: 'jack_load',
            module_name: 'JACK LOAD',
            category: 'aviation',
            description: '航空機JACK UP時の各JACK荷重とLimit判定を計算',
            enabled: true,
            display_order: 6,
            icon: 'jack',
            target_url: 'https://script.google.com/macros/s/AKfycbzO_TsuxIRSqSn5a-YOGyOPDRgaJNHZRDr_8GZpGCOMhYkzLg5QIa3kcli8ETOx1fmEKQ/exec'
          },
          {
            module_id: 'puzzle_library',
            module_name: PUZZLE_LIBRARY.title,
            category: 'game',
            description: '数独や矢印パズルなど、ひと息つける謎解きゲーム集',
            enabled: true,
            display_order: 7,
            icon: 'grid',
            target_url: './' + PUZZLE_LIBRARY.path
          },
          {
            module_id: 'household_account_book',
            module_name: '家計簿',
            category: 'daily',
            description: '日々の収入と支出を記録する家計簿',
            enabled: true,
            display_order: 8,
            icon: 'wallet',
            target_url: 'https://nikoneco.github.io/household-account-book/'
          }
        ]
      }
    },
    pwaMode: 'hub'
  },

  {
    id: 'izakaya',
    title: '居酒屋Scout',
    sourceDir: path.join(ROOT, 'IzakayaScout', 'gas'),
    outDir: path.join(DOCS, 'izakaya-scout'),
    publicPath: PAGES_BASE + 'izakaya-scout/',
    gasEndpoint: 'https://script.google.com/macros/s/AKfycbwzeUjS7KakeQJbJNE83WupMhVT9Qid2gWHh-9jw0hepywdAE5Y5RIgPEUcCnEFEOE/exec',
    bootstrap: {
      appName: '居酒屋Scout',
      setup: {},
      defaults: {
        GENRE_CODE: 'G001',
        MOOD: 'safe',
        WALK_MINUTES: '',
        SMOKING_PREFERENCE: '',
        AREA_TEXT: ''
      }
    },
    pwaMode: 'izakaya'
  },
  {
    id: 'lifeboard',
    title: 'LifeBoard',
    sourceDir: path.join(ROOT, 'LifeBoard', 'gas'),
    outDir: path.join(DOCS, 'lifeboard'),
    publicPath: PAGES_BASE + 'lifeboard/',
    gasEndpoint: 'https://script.google.com/macros/s/AKfycbxgGdT-E3xm8XKNklnKwzPDxkE4kXHt-xh1n0eOlTST6APtbbZ4jOAJ_kw_BIGLbg_jxg/exec',
    bootstrap: {
      ok: true,
      data: {
        appName: 'LifeBoard',
        busRoutes: [],
        railRoutes: [],
        weatherLocations: [],
        garbageRules: []
      }
    },
    pwaMode: 'lifeboard'
  }
];

const BUILD_VERSION = process.env.PWA_BUILD_VERSION || createBuildVersion();

function createBuildVersion() {
  const hash = crypto.createHash('sha256');
  const files = [__filename];
  files.push(...listFilesRecursively(HUB_SOURCE));
  // Keep the legacy portrait URL available for saved links and older HUB pages.
  files.push(path.join(ROOT, 'assets', 'hobby-hub-night-librarian.webp'));
  files.push(path.join(ROOT, 'gas', 'flavor_messages.html'));
  APPS.forEach((app) => {
    if (app.id === 'hub') return;
    ['index.html', 'style.html', 'script.html'].forEach((name) => {
      files.push(path.join(app.sourceDir, name));
    });
    if (app.staticAssetsDir && fs.existsSync(app.staticAssetsDir)) {
      files.push(...listFilesRecursively(app.staticAssetsDir));
    }
  });
  files.sort().forEach((filePath) => {
    hash.update(path.relative(ROOT, filePath).replace(/\\/g, '/'));
    hash.update('\0');
    hash.update(fs.readFileSync(filePath));
    hash.update('\0');
  });
  return 'content-' + hash.digest('hex').slice(0, 12);
}

function listFilesRecursively(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listFilesRecursively(fullPath) : entry.isFile() ? [fullPath] : [];
  });
}

function main() {
  resetDir(DOCS);
  APPS.forEach(buildApp);
  writeSharedPwaFiles();
}

function buildApp(app) {
  if (app.id === 'hub') {
    buildHubPages(app);
    return;
  }
  ensureDir(app.outDir);
  const assetDir = path.join(app.outDir, 'assets');
  const cssDir = path.join(assetDir, 'css');
  const jsDir = path.join(assetDir, 'js');
  ensureDir(cssDir);
  ensureDir(jsDir);
  if (app.staticAssetsDir && fs.existsSync(app.staticAssetsDir)) {
    fs.cpSync(app.staticAssetsDir, assetDir, { recursive: true });
  }

  const css = stripWrapper(readSource(app, 'style.html'), 'style');
  const js = stripWrapper(readSource(app, 'script.html'), 'script');
  fs.writeFileSync(path.join(cssDir, 'app.css'), css, 'utf8');
  fs.writeFileSync(path.join(cssDir, 'pwa.css'), buildPwaCss(app), 'utf8');
  fs.writeFileSync(path.join(jsDir, 'gas-run-shim.js'), buildGasRunShim(app), 'utf8');
  fs.writeFileSync(path.join(jsDir, 'pwa-client.js'), buildPwaClient(app), 'utf8');
  fs.writeFileSync(path.join(jsDir, 'app.js'), js, 'utf8');

  let html = readSource(app, 'index.html');
  html = inlineIncludes(app, html);
  html = ensureDocumentMeta(html, app.title);
  html = html.replace(/<base\s+target="_top">\s*/i, '');
  html = html.replace(/<\?!=\s*include\('style'\);\s*\?>/g, [
    '<link rel="stylesheet" href="./assets/css/app.css?v=' + BUILD_VERSION + '">',
    '<link rel="stylesheet" href="./assets/css/pwa.css?v=' + BUILD_VERSION + '">'
  ].join('\n    '));
  html = html.replace(/<\?!=\s*include\('script'\);\s*\?>/g, [
    '<script src="./assets/js/gas-run-shim.js?v=' + BUILD_VERSION + '"></script>',
    '<script src="./assets/js/app.js?v=' + BUILD_VERSION + '"></script>',
    '<script src="./assets/js/pwa-client.js?v=' + BUILD_VERSION + '"></script>'
  ].join('\n    '));
  html = html.replace(/data-bootstrap='\s*<\?=\s*bootstrapJson\s*;?\s*\?>'/g, "data-bootstrap='" + escapeAttr(JSON.stringify(app.bootstrap)) + "'");
  html = html.replace(/<\/head>/i, [
    '    <link rel="manifest" href="' + relativeToRoot(app, 'manifest.webmanifest') + '">',
    '    <link rel="apple-touch-icon" href="' + relativeToRoot(app, 'assets/icons/icon-192.png?v=' + BUILD_VERSION) + '">',
    '    <meta name="theme-color" content="#15110e">',
    '    <meta name="apple-mobile-web-app-capable" content="yes">',
    '    <meta name="apple-mobile-web-app-title" content="' + escapeAttr(app.title) + '">',
    '  </head>'
  ].join('\n'));
  fs.writeFileSync(path.join(app.outDir, 'index.html'), html, 'utf8');
}

function versionedAsset(relativePath) {
  return relativePath + '?v=' + BUILD_VERSION;
}

function buildHubPages(app) {
  ensureDir(path.join(DOCS, 'assets/css'));
  ensureDir(path.join(DOCS, 'assets/js'));
  fs.copyFileSync(path.join(HUB_SOURCE, 'study.css'), path.join(DOCS, HUB_STYLES[0]));
  fs.writeFileSync(path.join(DOCS, HUB_STYLES[1]), buildPwaCss(app), 'utf8');
  fs.writeFileSync(path.join(DOCS, HUB_SCRIPTS[0]),
    stripWrapper(readSource(app, 'flavor_messages.html'), 'script'), 'utf8');
  fs.copyFileSync(path.join(HUB_SOURCE, 'study.js'), path.join(DOCS, HUB_SCRIPTS[1]));
  fs.writeFileSync(path.join(DOCS, HUB_SCRIPTS[2]), buildPwaClient(app), 'utf8');
  fs.cpSync(path.join(HUB_SOURCE, 'art'), path.join(DOCS, HUB_ART), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'assets', 'hobby-hub-night-librarian.webp'),
    path.join(DOCS, 'assets/hobby-hub-night-librarian.webp'));

  const head = [
    '<meta name="theme-color" content="' + HUB_THEME + '">',
    '<link rel="manifest" href="./manifest.webmanifest">',
    '<link rel="icon" href="./' + versionedAsset('assets/icons/icon-192.png') + '">',
    '<link rel="apple-touch-icon" href="./' + versionedAsset('assets/icons/icon-192.png') + '">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="' + escapeAttr(app.title) + '">',
    ...HUB_STYLES.map((file) => '<link rel="stylesheet" href="./' + versionedAsset(file) + '">')
  ].join('\n  ');
  const scripts = HUB_SCRIPTS.map((file) =>
    '<script src="./' + versionedAsset(file) + '" defer></script>').join('\n  ');
  const catalog = JSON.stringify(app.bootstrap.data.modules).replace(/</g, '\\u003c');
  const html = fs.readFileSync(path.join(HUB_SOURCE, 'index.html'), 'utf8')
    .replace('<!-- HUB_PWA_HEAD -->', () => head)
    .replace('<!-- HUB_PWA_SCRIPTS -->', () => scripts)
    .replace('__HUB_CATALOG_JSON__', () => catalog);
  fs.writeFileSync(path.join(DOCS, 'index.html'), html, 'utf8');
}

function ensureDocumentMeta(html, title) {
  const tags = [];
  if (!/<meta\s+charset=/i.test(html)) {
    tags.push('<meta charset="utf-8">');
  }
  if (!/<meta\s+name=["']viewport["']/i.test(html)) {
    tags.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  }
  if (!/<title(?:\s[^>]*)?>/i.test(html)) {
    tags.push('<title>' + escapeAttr(title || '趣味HUB') + '</title>');
  }
  if (!tags.length) {
    return html;
  }
  return html.replace(/<head>/i, '<head>\n    ' + tags.join('\n    '));
}

function inlineIncludes(app, html) {
  return html.replace(/<\?!=\s*include\('([^']+)'\);\s*\?>/g, (match, name) => {
    if (name === 'style' || name === 'script') {
      return match;
    }
    return readSource(app, name + '.html').trim();
  });
}

function writeSharedPwaFiles() {
  ensureDir(path.join(DOCS, PUZZLE_LIBRARY.path));
  fs.writeFileSync(path.join(DOCS, PUZZLE_LIBRARY.path, 'index.html'),
    buildExternalAppShell(PUZZLE_LIBRARY), 'utf8');
  ensureDir(path.join(DOCS, '737-study-finder'));
  fs.writeFileSync(path.join(DOCS, '737-study-finder', 'index.html'), buildRedirectAppShell({
    title: '737 Study Finder',
    src: 'https://nikoneco.github.io/Study_Finder/',
    themeColor: '#15110e'
  }), 'utf8');
  // Existing GAS direct views still reference these reviewed figure URLs.
  fs.cpSync(path.join(ROOT, 'assets', 'study737-legacy-figures'),
    path.join(DOCS, '737-study-finder', 'assets', 'answer-figures'), { recursive: true });
  ensureDir(path.join(DOCS, 'sudoku'));
  fs.writeFileSync(path.join(DOCS, 'sudoku', 'index.html'), buildRedirectAppShell({
    title: '数独',
    src: 'https://nikoneco.github.io/Sudoku/',
    themeColor: '#f7f5ef'
  }), 'utf8');
  ensureDir(path.join(DOCS, 'room-library'));
  fs.writeFileSync(path.join(DOCS, 'room-library', 'index.html'), buildRedirectAppShell({
    title: '趣味部屋図書館',
    src: 'https://nikoneco.github.io/hobby-room-library-PWA/',
    themeColor: '#07151a'
  }), 'utf8');
  ensureDir(path.join(DOCS, 'celestiframe'));
  fs.writeFileSync(path.join(DOCS, 'celestiframe', 'index.html'), buildRedirectAppShell({
    title: 'CelestiFrame',
    src: 'https://nikoneco.github.io/CelestiFrame/',
    themeColor: '#07151a'
  }), 'utf8');
  ensureDir(path.join(DOCS, 'jack-load'));
  fs.writeFileSync(path.join(DOCS, 'jack-load', 'index.html'), buildRedirectAppShell({
    title: 'JACK LOAD',
    src: 'https://script.google.com/macros/s/AKfycbzO_TsuxIRSqSn5a-YOGyOPDRgaJNHZRDr_8GZpGCOMhYkzLg5QIa3kcli8ETOx1fmEKQ/exec',
    themeColor: '#07151a'
  }), 'utf8');
  fs.writeFileSync(path.join(DOCS, 'manifest.webmanifest'), JSON.stringify({
    name: '趣味HUB',
    short_name: '趣味HUB',
    start_url: PAGES_BASE,
    scope: PAGES_BASE,
    display: 'standalone',
    background_color: HUB_THEME,
    theme_color: HUB_THEME,
    icons: [
      { src: 'assets/icons/icon-192.png?v=' + BUILD_VERSION, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: 'assets/icons/icon-512.png?v=' + BUILD_VERSION, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
    ]
  }, null, 2), 'utf8');
  fs.writeFileSync(path.join(DOCS, 'offline.html'), buildOfflineHtml(), 'utf8');
  fs.writeFileSync(path.join(DOCS, 'sw.js'), buildServiceWorker(), 'utf8');
  copyIconAsset('hobby-hub-icon-192.png', path.join(DOCS, 'assets', 'icons', 'icon-192.png'));
  copyIconAsset('hobby-hub-icon-512.png', path.join(DOCS, 'assets', 'icons', 'icon-512.png'));
}

function buildGasRunShim(app) {
  const jsonpRetryDelays = app.id === 'study737' ? [0, 1500] : [0];
  const jsonpAttemptTimeoutMs = app.id === 'study737' ? 50000 : 30000;
  return `(() => {
  const GAS_ENDPOINT = ${JSON.stringify(app.gasEndpoint)};
  const STATIC_RESPONSES = ${JSON.stringify(buildStaticResponses(app), null, 2)};
  const JSONP_RETRY_DELAYS = ${JSON.stringify(jsonpRetryDelays)};
${app.id === 'study737' ? `  const JSONP_ATTEMPT_TIMEOUT_MS = ${jsonpAttemptTimeoutMs};
` : ''}  let requestSeq = 0;
${app.id === 'study737' ? `
  function notifyProgress(method, phase, detail) {
    window.dispatchEvent(new CustomEvent('gas-api-progress', {
      detail: Object.assign({
        method,
        phase,
        maxAttempts: JSONP_RETRY_DELAYS.length,
        attemptTimeoutSeconds: JSONP_ATTEMPT_TIMEOUT_MS / 1000
      }, detail || {})
    }));
  }

` : '\n'}  function encodeArgs(args) {
    const json = JSON.stringify(args || []);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/g, '');
  }

  function callJsonp(method, args, successHandler, failureHandler) {
    if (Object.prototype.hasOwnProperty.call(STATIC_RESPONSES, method)) {
      window.setTimeout(() => {
        if (successHandler) successHandler(STATIC_RESPONSES[method]);
      }, 0);
      return;
    }

    const callbackName = '__gasJsonp_' + Date.now() + '_' + (++requestSeq);
    let activeScript = null;
    let attemptTimeout = 0;
    let retryTimer = 0;
    let attempt = 0;
    let settled = false;

    function clearAttempt() {
      window.clearTimeout(attemptTimeout);
      attemptTimeout = 0;
      if (activeScript && activeScript.parentNode) activeScript.parentNode.removeChild(activeScript);
      activeScript = null;
    }

    function cleanup(keepLateCallback) {
      clearAttempt();
      window.clearTimeout(retryTimer);
      if (keepLateCallback) {
        window[callbackName] = () => {};
        window.setTimeout(() => { delete window[callbackName]; }, 5 * 60 * 1000);
      } else {
        delete window[callbackName];
      }
    }

    window[callbackName] = (response) => {
      if (settled) return;
      settled = true;
${app.id === 'study737' ? '      cleanup(attempt > 1);' : '      cleanup();'}
${app.id === 'study737' ? "      notifyProgress(method, 'success', { attempt });\n" : ''}      if (successHandler) successHandler(response);
    };

    function failAttempt(errorType) {
      if (settled) return;
      clearAttempt();
      if (attempt < JSONP_RETRY_DELAYS.length) {
${app.id === 'study737' ? "        notifyProgress(method, 'retry', { attempt, nextAttempt: attempt + 1, errorType });\n" : ''}        retryTimer = window.setTimeout(loadAttempt, JSONP_RETRY_DELAYS[attempt]);
        return;
      }
      settled = true;
      cleanup(errorType === 'timeout');
      if (failureHandler) failureHandler(new Error('GAS API ' + errorType + ': ' + method));
    }

    function loadAttempt() {
      if (settled) return;
      const attemptNumber = ++attempt;
${app.id === 'study737' ? "      notifyProgress(method, 'attempt', { attempt: attemptNumber });\n" : ''}      const script = document.createElement('script');
      activeScript = script;
      const url = new URL(GAS_ENDPOINT);
      url.searchParams.set('api', method);
      url.searchParams.set('callback', callbackName);
      url.searchParams.set('argsB64', encodeArgs(args));
      url.searchParams.set('_attempt', String(attemptNumber));
      url.searchParams.set('_ts', String(Date.now()));
      script.onerror = () => {
        if (activeScript !== script) return;
        failAttempt('load failed');
      };
      script.src = url.toString();
      document.head.appendChild(script);
      attemptTimeout = window.setTimeout(() => {
        if (activeScript !== script) return;
        failAttempt('timeout');
      }, ${app.id === 'study737' ? 'JSONP_ATTEMPT_TIMEOUT_MS' : '30000'});
    }

    loadAttempt();
  }

  function makeRunner(state) {
    return new Proxy({}, {
      get(_target, property) {
        if (property === 'withSuccessHandler') {
          return (handler) => makeRunner(Object.assign({}, state, { successHandler: handler }));
        }
        if (property === 'withFailureHandler') {
          return (handler) => makeRunner(Object.assign({}, state, { failureHandler: handler }));
        }
        return (...args) => callJsonp(String(property), args, state.successHandler, state.failureHandler);
      }
    });
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = makeRunner({});
})();`;
}

function buildStaticResponses(app) {
  if (app.pwaMode !== 'hub') {
    return {};
  }
  const modulesResponse = {
    ok: true,
    data: app.bootstrap.data.modules
  };
  return {
    modules: modulesResponse,
    apiGetModules: modulesResponse
  };
}

function buildPwaClient(app) {
  const modeScript = buildModeScript(app);
  return `(() => {
  document.documentElement.classList.add('is-pages-pwa', 'pwa-${app.pwaMode}');
${modeScript ? '  ' + modeScript + '\n' : ''}
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(${JSON.stringify(relativeToRoot(app, 'sw.js'))}).catch(() => {});
    });
  }

  window.addEventListener('offline', () => document.body.classList.add('is-offline'));
  window.addEventListener('online', () => document.body.classList.remove('is-offline'));
})();`;
}

function buildModeScript(app) {
  if (app.pwaMode === 'hub') return '';
  if (app.pwaMode === 'study') {
    return `const promptPanel = document.querySelector('.prompt-panel');
  const adminTools = document.querySelector('.admin-tools');
  const studyShell = document.querySelector('.study-shell');
  if (promptPanel && studyShell) {
    const promptShell = document.createElement('section');
    promptShell.className = 'pwa-prompt-shell';
    promptShell.appendChild(promptPanel);
    studyShell.appendChild(promptShell);
  }
  document.querySelectorAll('#setupButton, .admin-tools, .answer-editor, .import-panel').forEach((element) => {
    element.hidden = true;
  });`;
  }
  return `document.querySelectorAll('#setupButton, .admin-tools').forEach((element) => {
    element.hidden = true;
  });`;
}

function buildPwaCss(app) {
  return `html.is-pages-pwa #setupButton,
html.is-pages-pwa .admin-tools,
[hidden] {
  display: none !important;
}

.pwa-prompt-shell {
  margin-top: 14px;
}

body.is-offline::after {
  content: "オフラインです。表示中の画面は開けますが、最新データの取得には通信が必要です。";
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 9999;
  padding: 10px 12px;
  border: 1px solid rgba(234, 211, 162, 0.6);
  border-radius: 6px;
  background: rgba(21, 17, 14, 0.96);
  color: #f8efe0;
  font: 13px/1.5 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35);
}`;
}

function buildOfflineHtml() {
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>趣味HUB Offline</title>
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:#15110e;color:#f8efe0;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      main{max-width:520px;padding:28px}
      h1{margin:0 0 12px;font-size:28px}
      p{margin:0;color:#c3b39d;line-height:1.7}
      a{color:#ead3a2}
    </style>
  </head>
  <body>
    <main>
      <h1>通信が切れています</h1>
      <p>趣味HUBの入口は開けますが、GASから最新データを読むには通信が必要です。接続が戻ったら再読み込みしてね。</p>
      <p><a href="./">趣味HUBへ戻る</a></p>
    </main>
  </body>
</html>`;
}

function buildExternalAppShell(app) {
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>${escapeAttr(app.title)}</title>
    <link rel="manifest" href="../manifest.webmanifest">
    <meta name="theme-color" content="${escapeAttr(app.themeColor)}">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="${escapeAttr(app.title)}">
    <style>
      html,
      body {
        margin: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: ${app.themeColor};
      }
      iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
        background: ${app.themeColor};
      }
    </style>
  </head>
  <body>
    <iframe title="${escapeAttr(app.title)}" src="${escapeAttr(app.src)}"></iframe>
  </body>
</html>`;
}

function buildRedirectAppShell(app) {
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta http-equiv="refresh" content="0; url=${escapeAttr(app.src)}">
    <title>${escapeAttr(app.title)}</title>
    <link rel="manifest" href="../manifest.webmanifest">
    <meta name="theme-color" content="${escapeAttr(app.themeColor)}">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="${escapeAttr(app.title)}">
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: ${app.themeColor};
        color: #f8efe0;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      a {
        color: #ead3a2;
      }
    </style>
    <script>
      window.location.replace(${JSON.stringify(app.src)});
    </script>
  </head>
  <body>
    <p>${escapeAttr(app.title)}を開いています。自動で切り替わらない場合は <a href="${escapeAttr(app.src)}">こちら</a> を開いてください。</p>
  </body>
</html>`;
}

function buildServiceWorker() {
  const cacheName = 'hobby-hub-pwa-' + BUILD_VERSION;
  const roomArt = listFilesRecursively(path.join(DOCS, HUB_ART))
    .map((file) => path.relative(DOCS, file).replace(/\\/g, '/')).sort();
  const urls = [
    PAGES_BASE,
    PAGES_BASE + 'index.html',
    PAGES_BASE + 'offline.html',
    PAGES_BASE + 'manifest.webmanifest',
    PAGES_BASE + 'assets/icons/icon-192.png',
    PAGES_BASE + 'assets/icons/icon-512.png',
    PAGES_BASE + 'assets/hobby-hub-night-librarian.webp',
    ...[...HUB_STYLES, ...HUB_SCRIPTS].map((file) => PAGES_BASE + versionedAsset(file)),
    ...roomArt.map((file) => PAGES_BASE + file),
    PAGES_BASE + 'room-library/index.html',
    PAGES_BASE + 'celestiframe/index.html',
    PAGES_BASE + 'jack-load/index.html',
    PAGES_BASE + 'sudoku/index.html',
    PAGES_BASE + PUZZLE_LIBRARY.path,
    PAGES_BASE + '737-study-finder/index.html',





    PAGES_BASE + 'izakaya-scout/index.html',
    PAGES_BASE + 'izakaya-scout/assets/css/app.css',
    PAGES_BASE + 'izakaya-scout/assets/css/pwa.css',
    PAGES_BASE + 'izakaya-scout/assets/js/gas-run-shim.js',
    PAGES_BASE + 'izakaya-scout/assets/js/app.js',
    PAGES_BASE + 'izakaya-scout/assets/js/pwa-client.js',
    PAGES_BASE + 'lifeboard/index.html',
    PAGES_BASE + 'lifeboard/assets/css/app.css',
    PAGES_BASE + 'lifeboard/assets/css/pwa.css',
    PAGES_BASE + 'lifeboard/assets/js/gas-run-shim.js',
    PAGES_BASE + 'lifeboard/assets/js/app.js',
    PAGES_BASE + 'lifeboard/assets/js/pwa-client.js'
  ];
  return `const CACHE_NAME = ${JSON.stringify(cacheName)};
const APP_SHELL = ${JSON.stringify(urls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('hobby-hub-pwa-') && key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(${JSON.stringify(PAGES_BASE + 'offline.html')})));
    return;
  }
  event.respondWith(
    fetch(event.request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      return response;
    }).catch(() => caches.match(event.request))
  );
});`;
}

function relativeToRoot(app, file) {
  return app.id === 'hub' ? './' + file : '../' + file;
}

function readSource(app, name) {
  return fs.readFileSync(path.join(app.sourceDir, name), 'utf8');
}

function stripWrapper(content, tagName) {
  return content
    .replace(new RegExp('^\\s*<' + tagName + '[^>]*>\\s*', 'i'), '')
    .replace(new RegExp('\\s*</' + tagName + '>\\s*$', 'i'), '');
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/'/g, '&#039;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function writePngPlaceholder(filePath, size) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, createPng(size, size));
}

function copyIconAsset(sourceName, outPath) {
  const sourcePath = path.join(ROOT, 'assets', 'icons', sourceName);
  if (!fs.existsSync(sourcePath)) {
    throw new Error('Missing icon asset: ' + sourcePath);
  }
  ensureDir(path.dirname(outPath));
  fs.copyFileSync(sourcePath, outPath);
}

function createPng(width, height) {
  const rowLength = width * 4 + 1;
  const raw = Buffer.alloc(rowLength * height);
  for (let y = 0; y < height; y++) {
    const row = y * rowLength;
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const offset = row + 1 + x * 4;
      const inset = Math.min(x, y, width - x - 1, height - y - 1);
      const isBorder = inset < Math.max(4, Math.round(width * 0.04));
      raw[offset] = isBorder ? 234 : 21;
      raw[offset + 1] = isBorder ? 211 : 17;
      raw[offset + 2] = isBorder ? 162 : 14;
      raw[offset + 3] = 255;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', Buffer.concat([uint32(width), uint32(height), Buffer.from([8, 6, 0, 0, 0])])),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function pngChunk(type, data) {
  const name = Buffer.from(type);
  return Buffer.concat([
    uint32(data.length),
    name,
    data,
    uint32(crc32(Buffer.concat([name, data])))
  ]);
}

function uint32(value) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32BE(value >>> 0, 0);
  return buffer;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function resetDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  ensureDir(dir);
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

main();
