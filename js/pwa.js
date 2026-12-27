/* Version installable : icône sur l'écran d'accueil, hors connexion, mises à jour. Chargé seulement par la version web. */
const PWA = (() => {
  const mode = m => matchMedia(`(display-mode: ${m})`).matches, installed = navigator.standalone === true || mode('standalone') || mode('fullscreen');
  const ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), droid = /Android/.test(ua);
  const seen = { get: () => { try { return localStorage.getItem('etincelle-inst') } catch { return '1' } }, set: () => { try { localStorage.setItem('etincelle-inst', '1') } catch { } } };
  const me = { installed, fresh: false, change() { }, closed() { }, get greets() { return !installed && (ios || droid) && !seen.get() } }; let ask = null, reg = null, going = false, sheet = null;

  /* ---- Installer ---- */
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (sheet) draw() });
  addEventListener('appinstalled', () => { ask = null; me.installed = true; close(); me.change() });
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, SHARE = 'M12 15V3M8 6.500L12 2.500l4 4M7 10H5v11h14V10h-2', PLUS = 'M4 4h16v16H4zM12 8.500v7M8.500 12h7', OK = 'M4 12.500l5.500 5.500L20 7', DOTS = 'M12 5v.1M12 12v.1M12 19v.1';
  const steps = () => ask ? [] : ios ? [[SHARE, 'Touche <b>Partager</b>', 'Dans Safari. Si tu ne le vois pas, touche d’abord les trois points.'], [PLUS, 'Puis <b>Sur l’écran d’accueil</b>', 'Fais défiler la liste pour le trouver.'], [OK, 'Puis <b>Ajouter</b>', 'Ouvre ensuite le jeu par son icône.']]
    : droid ? [[DOTS, 'Ouvre le menu <b>⋮</b>', 'Dans Chrome, en haut à droite.'], [PLUS, 'Puis <b>Installer</b>', 'Ou « Ajouter à l’écran d’accueil ».'], [OK, 'Ouvre le jeu', 'Par son icône.']]
      : [[PLUS, 'Dans <b>Chrome</b> ou <b>Edge</b>', 'Clique sur l’icône d’installation, à droite de l’adresse.'], [OK, 'Ouvre le jeu', 'Par son icône, comme une application.']];
  function draw() { sheet.innerHTML = `<div class="in"><header><img src="icons/icon-192.png" alt=""><div><h2>Étincelle</h2><p>Installe le jeu : une icône, le plein écran, et ça marche sans connexion.</p></div></header>${ask ? '' : `<ol>${steps().map(([d, h, t]) => `<li>${svg(d)}<div><span>${h}</span><small>${t}</small></div></li>`).join('')}</ol>`}<p class="tip">Installe-le avant de commencer : la partie jouée ici reste ici.${installed ? '' : ' Au premier lancement, garde internet quelques secondes.'}</p><footer>${ask ? '<button class="go" data-a>Installer</button>' : ''}<button class="alt" data-c>${ask ? 'Plus tard' : 'Jouer ici sans installer'}</button></footer></div>`; sheet.querySelector('[data-c]').onclick = close; const a = sheet.querySelector('[data-a]'); if (a) a.onclick = async () => { const e = ask; ask = null; try { await e.prompt(); const r = await e.userChoice; if (r?.outcome === 'accepted') return close() } catch { } if (sheet) draw() } }
  function open() { if (sheet) return; sheet = document.createElement('div'); sheet.id = 'install'; sheet.setAttribute('role', 'dialog'); document.body.append(sheet); draw() }
  function close() { if (!sheet) return; seen.set(); sheet.remove(); sheet = null; me.closed() }

  /* ---- Hors connexion et mises à jour ---- */
  const ready = () => { if (!reg?.waiting || !navigator.serviceWorker.controller) return; me.fresh = true; me.change() };
  if ('serviceWorker' in navigator) addEventListener('load', async () => { try { reg = await navigator.serviceWorker.register('sw.js'); const follow = () => reg.installing?.addEventListener('statechange', e => { if (e.target.state === 'installed') ready() }); ready(); follow(); reg.addEventListener('updatefound', follow); if (reg.active) reg.update().catch(() => { }); navigator.serviceWorker.ready.then(r => setTimeout(() => { if (!navigator.connection?.saveData) r.active?.postMessage('musique') }, 12000)); navigator.serviceWorker.addEventListener('controllerchange', () => { if (going) location.reload() }); document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { }) }) } catch { } if (installed) navigator.storage?.persist?.().catch(() => { }) });
  function update() { if (!reg?.waiting) return location.reload(); going = true; reg.waiting.postMessage('maj') }
  return Object.assign(me, { open, update, welcome() { if (me.greets) open() } }, {});
})();
