{
const C = window.MOBC || {}; const L = C.links || {};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
const setLink = (id, href, text) => { const a = $(id); if (!a) return; if (href) a.href = href; else a.removeAttribute('href'); if (text) a.textContent = text; };

/* Text size */
const applySize = on => { document.documentElement.classList.toggle('big', on); $('tsize').setAttribute('aria-pressed', on); };
applySize(store.get('mobc-big') === '1');
$('tsize').addEventListener('click', () => { const on = !document.documentElement.classList.contains('big'); applySize(on); store.set('mobc-big', on ? '1' : '0'); });

/* Static links */
setLink('liveLink', L.youtubeLive); setLink('pastLink', L.youtubeStreams); setLink('radioLink', L.radio);
setLink('giveOnline', L.giveOnline); setLink('givePage', L.givingPage);
setLink('ttgLink', L.textToGiveHref, L.textToGive); $('ttgNum').textContent = 'Text-to-give number: ' + L.textToGive;
$('mailTo').textContent = 'Mail checks to Mount Olive Baptist Church, ' + C.address + '.';
setLink('prayLink', L.prayerForm); setLink('careCall', C.phoneHref, 'Call ' + C.phone);
setLink('streamsLink', L.youtubeStreams); setLink('channelLink', L.youtube); setLink('bibleLink', L.bible);
$('tagline').textContent = C.tagline; $('since').textContent = C.since;
$('pastor').textContent = C.pastor + ', with ' + C.firstLady;
$('addr').textContent = C.address; setLink('mapLink', C.mapUrl);
setLink('callLink', C.phoneHref, C.phone); setLink('mailLink', 'mailto:' + C.email, C.email);
setLink('connectLink', L.connectForm); setLink('serveLink', L.serve);
setLink('ddConnect', L.connectForm);
$('follow').innerHTML = [['YouTube', L.youtube], ['Facebook', L.facebook], ['Instagram', L.instagram], ['Church website', L.website], ['WMOC Online Radio', L.radio]]
  .filter(x => x[1]).map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join('');

/* Weekly schedule and online classes */
$('weekly').innerHTML = (C.schedule || []).map(s => `<div class="row"><span class="t">${esc(s.time)}</span><span><b>${esc(s.name)}</b><br><span class="muted">${esc(s.day)}s</span></span></div>`).join('');
$('classes').innerHTML = (C.online || []).map(o => `<div class="card"><b>${esc(o.name)}</b><p class="muted">${esc(o.when)}</p>${o.zoom
  ? `<a class="btn gold" style="margin-top:10px" href="${esc(o.zoom)}" target="_blank" rel="noopener">Join on Zoom</a>`
  : `<a class="btn plain" style="margin-top:10px" href="${esc(o.phoneHref || C.phoneHref)}">Call for the Zoom link: ${esc(o.phone || C.phone)}</a>`}</div>`).join('');

/* Next worship and live status (Sunday 9:30 AM, live window 9:15 AM to 12:00 PM) */
const now = new Date();
const isLive = now.getDay() === 0 && (now.getHours() * 60 + now.getMinutes()) >= 555 && now.getHours() < 12;
if (isLive) { $('nextLbl').textContent = 'Happening now'; $('liveDot').hidden = false; $('watchTxt').textContent = 'Watch Live now'; }
else { const days = (7 - now.getDay()) % 7 || 7; const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getDay() === 0 && now.getHours() < 9 ? 0 : days));
  $('nextWhen').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at 9:30 AM · in person and online'; $('watchTxt').textContent = 'Watch Live or past services'; }

/* Player: embed works on the church's own web address; inside a preview, show the buttons only */
const embedOk = (() => { try { return window.top === window.self; } catch(e) { return false; } })();
$('player').innerHTML = (embedOk && C.youtubeChannelId)
  ? `<div class="frame"><iframe src="https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(C.youtubeChannelId)}" title="Mount Olive live worship" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`
  : `<div class="card"><b>Sunday Morning Worship, 9:30 AM</b><p class="muted">The live service plays here once the YouTube channel ID is added. Until then, the button below opens it on YouTube.</p></div>`;

/* App Control Sheet: alerts, announcements, events, service guide */
const parseCSV = text => { const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i+1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; } else if (c !== '\r') f += c; }
  if (f || r.length) { r.push(f); rows.push(r); }
  const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
  return rows.filter(x => x.some(v => v.trim())).map(x => Object.fromEntries(head.map((h, i) => [h, (x[i] || '').trim()]))); };
const tab = name => fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(C.sheetId)}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`, { cache: 'no-store' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(parseCSV);
const localDate = s => { s = s || '';
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(s); if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?)?/i.exec(s);
  if (m) { let h = +(m[4] || 0); if (m[6]) { h = h % 12 + (/pm/i.test(m[6]) ? 12 : 0); } return new Date(+m[3], +m[1] - 1, +m[2], h, +(m[5] || 0)); }
  return s ? new Date(s) : null; };
const shortDate = s => { const d = /^\d{1,2}\/\d{1,2}\/\d{4}|^\d{4}-\d{1,2}-\d{1,2}/.test(s || '') ? localDate(s) : null; return d && !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : s; };

const render = (d, isSample) => {
  const note = isSample ? '<p class="sample">Sample content: connect the App Control Sheet to show live updates.</p>' : '';
  const t = new Date();
  const live = (d.alerts || []).filter(a => /^(true|yes|y|1)$/i.test(a.show) && a.message && (!a.ends || !(localDate(a.ends) < t)));
  $('alerts').innerHTML = live.map(a => `<div class="alert" role="alert"><b>${esc(a.message)}</b>${a.details ? `<p>${esc(a.details)}</p>` : ''}${isSample ? '<span class="tag">Sample alert</span>' : ''}</div>`).join('');
  const news = (d.announcements || []).map(n => `<div class="card"><span class="muted">${esc(shortDate(n.date))}</span><h3 style="font-size:20px;margin:2px 0 0">${esc(n.title)}</h3>${n.body ? `<p>${esc(n.body)}</p>` : ''}</div>`);
  $('homeNews').innerHTML = note + (news.slice(0, 2).join('') || '<p class="muted">No announcements this week.</p>');
  $('news').innerHTML = note + (news.join('') || '<p class="muted">No announcements this week.</p>');
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const ev = (d.events || []).map(e => ({ ...e, _d: localDate(e.date) })).filter(e => !e._d || isNaN(e._d) || e._d >= today).sort((a, b) => (a._d || 0) - (b._d || 0));
  $('events').innerHTML = ev.map(e => `<div class="row"><span class="t">${e._d && !isNaN(e._d) ? esc(e._d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) : esc(e.date)}</span><span><b>${esc(e.title)}</b><br><span class="muted">${esc([e.time, e.place].filter(Boolean).join(' · '))}</span></span></div>`).join('') || '<p class="muted">No upcoming events listed.</p>';
  $('guide').innerHTML = (isSample ? '<p class="sample">Sample order of worship.</p>' : '') + ((d.guide || []).map(g => `<div class="row g"><b>${esc(g.part)}</b><span class="muted">${esc(g.detail)}</span></div>`).join('') || '<p class="muted">This Sunday\'s guide will be posted Saturday.</p>');
};

const load = () => {
  if (!C.sheetId) { render(C.sample || {}, true); return; }
  Promise.all(['Alerts', 'Announcements', 'Events', 'Guide'].map(n => tab(n).catch(() => null)))
    .then(([alerts, announcements, events, guide]) => {
      if (!alerts && !announcements && !events && !guide) throw new Error('offline');
      const d = { alerts: alerts || [], announcements: announcements || [], events: events || [], guide: guide || [] };
      store.set('mobc-cache', JSON.stringify(d)); render(d, false); })
    .catch(() => { let c = null; try { c = JSON.parse(store.get('mobc-cache')); } catch(e) {} render(c || C.sample || {}, !c); });
};
load(); setInterval(load, (C.refreshSeconds || 60) * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });

/* Routing on the hash */
const views = ['home', 'watch', 'give', 'prayer', 'events', 'online', 'sermons', 'about', 'disciples', 'me', 'pathway', 'finance', 'office', 'securitycheck'];
const tabFor = { prayer: 'home', online: 'home', disciples: 'home', about: 'home', sermons: 'watch', pathway: 'me', finance: 'me', office: 'me', securitycheck: 'me' };
const route = () => { const v = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  views.forEach(x => $('v-' + x).classList.toggle('on', x === v));
  const cur = '#' + (tabFor[v] || v);
  document.querySelectorAll('.tabs a').forEach(a => { if (a.getAttribute('href') === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  window.scrollTo(0, 0); window.dispatchEvent(new CustomEvent('mobc:route', { detail: v })); };
window.addEventListener('hashchange', route); route();

/* Install and alerts */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let deferred = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('installBtn').hidden = false; });
$('installBtn').addEventListener('click', () => { if (deferred) { deferred.prompt(); deferred = null; $('installBtn').hidden = true; } });
if (isIOS && !standalone) { $('installBtn').hidden = false; $('installBtn').onclick = () => $('iosSheet').classList.add('on'); }
if (standalone) $('installTip').textContent = 'You are using the installed Mount Olive app.';
$('iosClose').addEventListener('click', () => $('iosSheet').classList.remove('on'));
$('alertBtn').addEventListener('click', () => {
  if (isIOS && !standalone) { $('iosSheet').classList.add('on'); return; }
  if (!C.oneSignalAppId) { $('alertMsg').textContent = 'Alerts are being set up. Until then, alerts show at the top of the Home screen and go out by text and email.'; return; }
  try { window.OneSignalDeferred = window.OneSignalDeferred || []; window.OneSignalDeferred.push(os => os.Notifications.requestPermission()); } catch(e) { $('alertMsg').textContent = 'Alerts could not be turned on here.'; }
});
if (C.oneSignalAppId) { const s = document.createElement('script'); s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js'; s.defer = true; s.onload = () => { window.OneSignalDeferred = window.OneSignalDeferred || []; window.OneSignalDeferred.push(os => os.init({ appId: C.oneSignalAppId })); }; document.head.appendChild(s); }
if ('serviceWorker' in navigator && embedOk) { navigator.serviceWorker.register('sw.js').catch(() => {}); }
}
