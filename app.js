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
/* Photos from the church website */
const IMG = C.images || {};
if (IMG.hero) { const h = document.querySelector('#v-home .hero'); h.classList.add('photo'); h.style.backgroundImage = `linear-gradient(180deg,rgba(74,31,48,.55) 0%,rgba(74,31,48,.92) 62%),url("${IMG.hero}")`; }
if (IMG.pastor) { const pp = $('pastorPhoto'); pp.src = IMG.pastor; pp.hidden = false; pp.onerror = () => { pp.hidden = true; }; }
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

/* An image cell may hold a web address or a Google Drive share link (file shared as "Anyone with the link"). */
const imgUrl = u => { u = (u || '').trim(); const m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(u);
  if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1200'; return /^https:\/\//i.test(u) ? u : ''; };
const pic = (u, alt) => { const src = imgUrl(u); return src ? `<img class="pic" src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy" onerror="this.remove()">` : ''; };
const pastorMsg = (m, full) => `${pic(m.image, m.title)}<span class="muted">${esc(shortDate(m.date))}</span><h3 style="font-size:21px;margin:2px 0 4px">${esc(m.title)}</h3>${m.scripture ? `<p style="color:var(--gold);font-weight:700;font-size:15px">${esc(m.scripture)}</p>` : ''}<p class="msg">${esc(full ? m.message : (m.message.length > 180 ? m.message.slice(0, 180).replace(/\s+\S*$/, '') + '…' : m.message))}</p>`;

/* Daily devotional: one row per day; each day opens on its own date */
const dayKey = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
let devoPick = null;
const devoBody = m => `<div class="card devo">${pic(m.image, m.title)}<span class="muted">${esc(m._d && !isNaN(m._d) ? m._d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : m.date)}</span><h3 style="font-size:22px;margin:2px 0 0">${esc(m.title)}</h3>${m.sermon ? `<p class="note">From the sermon "${esc(m.sermon)}"</p>` : ''}
  ${m.read ? `<h4>Read</h4><p style="font-weight:700">${esc(m.read)}</p>${L.bible ? `<a class="chip" style="margin-top:6px" href="https://www.bible.com/search/bible?q=${encodeURIComponent(m.read)}" target="_blank" rel="noopener">Open ${esc(m.read)}</a>` : ''}` : ''}
  ${m.devotion ? `<h4>Devotion</h4><p class="msg">${esc(m.devotion)}</p>` : ''}${m.reflect ? `<h4>Reflect</h4><p class="msg">${esc(m.reflect)}</p>` : ''}${m.pray ? `<h4>Pray</h4><p class="msg" style="font-style:italic">${esc(m.pray)}</p>` : ''}
  <button class="btn plain" type="button" data-devoshare="${esc(m.date)}" style="margin-top:16px">Share this devotional</button></div>`;
const renderDevotional = (rows, isSample, t) => {
  const today = dayKey(t), all = rows.map(m => ({ ...m, _d: localDate(m.date) })).filter(m => m.title && m._d && !isNaN(m._d)).sort((a, b) => a._d - b._d);
  const open = all.filter(m => dayKey(m._d) <= today), cur = open[open.length - 1];
  if (!cur) { $('devoCard').innerHTML = ''; $('devoDays').innerHTML = ''; $('devoOld').innerHTML = ''; $('devoBox').innerHTML = '<p class="muted">This week\'s devotional starts Monday.</p>'; return; }
  const week = all.filter(m => m.sermon === cur.sermon && Math.abs(m._d - cur._d) < 8 * 864e5), isToday = dayKey(cur._d) === today;
  const note = isSample ? '<p class="sample">Sample devotional: the Devotional tab of the App Control Sheet fills this in.</p>' : '';
  $('devoCard').innerHTML = `<a class="card" href="#devotional" style="display:flex;gap:14px;align-items:center;text-decoration:none;color:inherit;margin:12px 0 0"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="flex:none;color:var(--gold)" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6"/></svg><span><span style="display:block;color:var(--gold);font-weight:700;font-size:14px;letter-spacing:.04em">${isToday ? "TODAY'S DEVOTIONAL" : 'LATEST DEVOTIONAL'}</span><b style="font-size:19px">${esc(cur.title)}</b><br><span class="note">${esc(cur.read || '')}${cur.read ? ' · ' : ''}About 5 minutes</span></span></a>`;
  const pick = (devoPick && open.find(m => m.date === devoPick)) || cur;
  $('devoSub').textContent = cur.sermon ? `Five days with "${cur.sermon}," Monday to Friday.` : "Five days with Sunday's sermon, Monday to Friday.";
  $('devoDays').innerHTML = week.map(m => { const ok = dayKey(m._d) <= today; return `<button class="chip${m === pick ? ' on' : ''}" type="button" data-devo="${esc(m.date)}"${ok ? '' : ' disabled'} aria-pressed="${m === pick}">${esc(m._d.toLocaleDateString('en-US', { weekday: 'short' }))}<small>${ok ? esc(m._d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) : 'Opens then'}</small></button>`; }).join('');
  $('devoBox').innerHTML = note + devoBody(pick);
  const older = [...new Set(open.filter(m => !week.includes(m)).reverse().map(m => m.sermon || ''))].slice(0, 12);
  $('devoOld').innerHTML = older.length ? '<h3 class="sec">Earlier weeks</h3>' + older.map(sm => `<details class="card"><summary style="cursor:pointer;font-weight:700">${esc(sm || 'Devotional')}</summary>${open.filter(m => (m.sermon || '') === sm && !week.includes(m)).map(devoBody).join('')}</details>`).join('') : '';
  document.querySelectorAll('[data-devo]').forEach(b => b.onclick = () => { devoPick = b.dataset.devo; renderDevotional(rows, isSample, t); });
  document.querySelectorAll('[data-devoshare]').forEach(b => b.onclick = async () => { const m = open.find(x => x.date === b.dataset.devoshare); const url = location.origin + location.pathname + '#devotional';
    const text = `${m.title}${m.read ? ' (' + m.read + ')' : ''}: a devotional from Mount Olive Baptist Church.`;
    try { if (navigator.share) { await navigator.share({ title: m.title, text, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); b.textContent = 'Link copied'; } catch (e) { b.textContent = url; } });
};

const render = (d, isSample) => {
  const note = isSample ? '<p class="sample">Sample content: connect the App Control Sheet to show live updates.</p>' : '';
  const t = new Date();
  const live = (d.alerts || []).filter(a => /^(true|yes|y|1)$/i.test(a.show) && a.message && (!a.ends || !(localDate(a.ends) < t)));
  $('alerts').innerHTML = live.map(a => `<div class="alert" role="alert"><b>${esc(a.message)}</b>${a.details ? `<p>${esc(a.details)}</p>` : ''}${isSample ? '<span class="tag">Sample alert</span>' : ''}</div>`).join('');
  const news = (d.announcements || []).map(n => `<div class="card">${pic(n.image, n.title)}<span class="muted">${esc(shortDate(n.date))}</span><h3 style="font-size:20px;margin:2px 0 0">${esc(n.title)}</h3>${n.body ? `<p>${esc(n.body)}</p>` : ''}</div>`);
  $('homeNews').innerHTML = note + (news.slice(0, 2).join('') || '<p class="muted">No announcements this week.</p>');
  $('news').innerHTML = note + (news.join('') || '<p class="muted">No announcements this week.</p>');
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const ev = (d.events || []).map(e => ({ ...e, _d: localDate(e.date) })).filter(e => !e._d || isNaN(e._d) || e._d >= today).sort((a, b) => (a._d || 0) - (b._d || 0));
  $('events').innerHTML = ev.map(e => `<div class="row"><span class="t">${e._d && !isNaN(e._d) ? esc(e._d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) : esc(e.date)}</span><span><b>${esc(e.title)}</b><br><span class="muted">${esc([e.time, e.place].filter(Boolean).join(' · '))}</span></span></div>`).join('') || '<p class="muted">No upcoming events listed.</p>';
  const pm = (d.pastor || []).map(m => ({ ...m, message: m.message || '', _d: localDate(m.date) })).filter(m => m.title && !(m._d && !isNaN(m._d) && m._d > t)).sort((a, b) => (b._d || 0) - (a._d || 0));
  const pnote = isSample ? '<p class="sample">Sample message: the Pastor tab of the App Control Sheet fills this in.</p>' : '';
  $('pastorCard').innerHTML = pm[0] ? `<a class="card" href="#pastor" style="display:block;text-decoration:none;color:inherit;margin:12px 0 0;border-color:var(--gold)"><span style="display:block;color:var(--gold);font-weight:700;font-size:14px;letter-spacing:.04em;margin-bottom:4px">FROM THE PASTOR</span>${pastorMsg(pm[0], false)}<span class="note">Read more ›</span></a>` : '';
  $('pastorBox').innerHTML = pnote + (pm.length ? `<div class="card">${pastorMsg(pm[0], true)}<p style="margin-top:12px">Blessings,<br><b>Pastor Page</b></p></div>` + (pm.length > 1 ? '<h3 class="sec">Earlier messages</h3>' + pm.slice(1, 25).map(m => `<details class="card"><summary style="cursor:pointer;font-weight:700">${esc(m.title)} <span class="muted" style="font-weight:400">· ${esc(shortDate(m.date))}</span></summary>${pastorMsg(m, true)}</details>`).join('') : '') : '<p class="muted">No message from the Pastor yet this week.</p>');
  renderDevotional(d.devotional || [], isSample, t);
  $('guide').innerHTML = (isSample ? '<p class="sample">Sample order of worship.</p>' : '') + ((d.guide || []).map(g => `<div class="row g"><b>${esc(g.part)}</b><span class="muted">${esc(g.detail)}</span></div>`).join('') || '<p class="muted">This Sunday\'s guide will be posted Saturday.</p>');
};

const load = () => {
  if (!C.sheetId) { render(C.sample || {}, true); return; }
  Promise.all(['Alerts', 'Announcements', 'Events', 'Guide', 'Pastor', 'Devotional'].map(n => tab(n).catch(() => null)))
    .then(([alerts, announcements, events, guide, pastor, devotional]) => {
      if (!alerts && !announcements && !events && !guide) throw new Error('offline');
      const d = { alerts: alerts || [], announcements: announcements || [], events: events || [], guide: guide || [], pastor: pastor || [], devotional: devotional || [] };
      store.set('mobc-cache', JSON.stringify(d)); render(d, false); })
    .catch(() => { let c = null; try { c = JSON.parse(store.get('mobc-cache')); } catch(e) {} render(c || C.sample || {}, !c); });
};
load(); setInterval(load, (C.refreshSeconds || 60) * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });

/* Routing on the hash */
const views = ['home', 'watch', 'give', 'prayer', 'events', 'online', 'sermons', 'about', 'disciples', 'me', 'pathway', 'finance', 'office', 'securitycheck', 'pastor', 'gifts', 'devotional'];
const tabFor = { prayer: 'home', online: 'home', disciples: 'home', about: 'home', sermons: 'watch', pathway: 'me', finance: 'me', office: 'me', securitycheck: 'me', pastor: 'home', gifts: 'me', devotional: 'home' };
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
