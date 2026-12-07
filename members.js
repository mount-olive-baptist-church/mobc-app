/* MOBC App member features: email-link sign-in, profiles with office approval,
   Digital Disciples check-ins, discipleship pathway, members-only financial summary, office tools.
   Data lives in the church's Firebase project; access is enforced by firestore.rules, not by this file. */
{
const C = window.MOBC || {}; const L = C.links || {};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }, del(k){ try { localStorage.removeItem(k); } catch(e){} } };
const FB = C.firebase || {};
const inFrame = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
const configured = !!(FB.apiKey && FB.projectId) && !inFrame;
const S = { mode: configured ? 'loading' : 'off', demo: false, user: null, profile: null, auth: null, db: null, msg: '', needEmail: false };

const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDay(new Date());
const lastSunday = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return isoDay(d); };
const dayLabel = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : iso; };
const monthLabel = ym => { const m = /^(\d{4})-(\d{2})/.exec(ym || ''); return m ? new Date(+m[1], +m[2] - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : ym; };
const money = n => (n === '' || n == null || !isFinite(+n)) ? '—' : (+n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const isStaff = p => !!p && ['office', 'admin'].includes(p.role);
const isFinance = p => !!p && ['finance', 'admin'].includes(p.role);
const isMember = p => !!p && (p.status === 'member' || isStaff(p) || isFinance(p));
const live = () => S.mode === 'live' && !S.demo;

/* Sample data for the preview only. */
const DEMO = {
  profile: { name: 'Sample Member', email: 'member@example.com', city: 'Charlotte, NC', attends: 'online', relation: 'member', status: 'member', role: 'admin', pathway: { connect: true, worship: true } },
  finance: [
    { month: '2026-11', giving: 61250, budget: 65000, income: 70400, expenses: 66900, note: 'Sample figures for the preview, not real church finances.' },
    { month: '2026-10', giving: 64800, budget: 65000, income: 72150, expenses: 69300, note: 'Sample figures for the preview, not real church finances.' }
  ],
  pending: [
    { id: 'p1', name: 'Sample Visitor', email: 'visitor@example.com', phone: '', city: 'Hackensack, NJ', attends: 'inperson', relation: 'new', contact: true },
    { id: 'p2', name: 'Sample Disciple', email: 'disciple@example.com', phone: '', city: 'Atlanta, GA', attends: 'online', relation: 'disciple', contact: true }
  ],
  checkins: [
    { name: 'Sample Disciple', city: 'Atlanta, GA', attends: 'online', prayer: 'Prayers for my mother.' },
    { name: 'Sample Member', city: 'Charlotte, NC', attends: 'online', prayer: '' }
  ]
};
const ATTENDS = { inperson: 'In person in Hackensack', online: 'Online (Digital Disciple)', both: 'Both' };
const RELATION = { member: 'Member of Mount Olive', disciple: 'Digital Disciple joining online', new: 'Visiting or new' };
const profile = () => S.demo ? DEMO.profile : S.profile;

/* ---------- Firebase ---------- */
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const startFirebase = async () => {
  const v = '10.12.2', base = `https://www.gstatic.com/firebasejs/${v}/`;
  try {
    await loadScript(base + 'firebase-app-compat.js');
    await Promise.all([loadScript(base + 'firebase-auth-compat.js'), loadScript(base + 'firebase-firestore-compat.js')]);
    firebase.initializeApp(FB); S.auth = firebase.auth(); S.db = firebase.firestore(); S.mode = 'live';
  } catch (e) { S.mode = 'off'; S.msg = inFrame ? 'Sign-in works only on the app\'s own web address. This is a preview.' : 'Member sign-in could not load. Check your internet connection and try again.'; render(); return; }
  if (S.auth.isSignInWithEmailLink(location.href)) {
    const email = store.get('mobc-email');
    if (email) await finishLink(email, location.href); else { S.needEmail = true; }
  }
  S.auth.onAuthStateChanged(async u => { S.user = u; S.profile = null; if (u) await loadProfile(); render(); });
};
const finishLink = async (email, link) => {
  try { await S.auth.signInWithEmailLink(email, link); store.del('mobc-email'); S.needEmail = false; S.msg = '';
    history.replaceState(null, '', location.pathname + '#me'); }
  catch (e) { S.msg = 'That sign-in link has expired or was already used. Send yourself a new one.'; }
};
const loadProfile = async () => {
  try { const d = await S.db.collection('users').doc(S.user.uid).get(); S.profile = d.exists ? d.data() : null; }
  catch (e) { S.profile = null; S.msg = 'Your profile could not load. Pull down to refresh, or try again later.'; }
};

/* ---------- Me (account) ---------- */
const renderAccount = () => {
  const box = $('acct'); if (!box) return;
  const p = profile();
  $('officeLink').hidden = !(isStaff(p) || isFinance(p));
  const msg = S.msg ? `<p class="err">${esc(S.msg)}</p>` : '';
  if (S.demo) { box.innerHTML = demoBanner() + profileCard(p); return; }
  if (S.mode === 'loading') { box.innerHTML = '<div class="card"><p class="muted">Loading…</p></div>'; return; }
  if (S.mode === 'off') {
    box.innerHTML = `<div class="card"><b>Member sign-in is being set up</b><p>Soon you'll sign in here to check in online, follow your discipleship path and, for approved members, read the monthly financial summary.</p>${msg}<button class="btn plain" id="demoOn" style="margin-top:12px">Preview the member screens</button></div>`;
    $('demoOn').onclick = () => { S.demo = true; render(); };
    return;
  }
  if (!S.user) {
    box.innerHTML = `<div class="card"><b>Sign in or create your account</b><p class="muted">No password needed. We'll email you a sign-in link.</p>
      <form id="linkForm" style="margin-top:12px"><label class="field"><span>Your email</span><input id="lfEmail" type="email" autocomplete="email" required value="${esc(store.get('mobc-email') || '')}"></label>
      <button class="btn gold" type="submit">${S.needEmail ? 'Finish signing in' : 'Email me a sign-in link'}</button></form>${msg}<div id="linkMsg" aria-live="polite"></div></div>
      <details class="card"><summary><b>Opened the link and ended up in a browser?</b></summary><p class="note">On iPhone the link may open in Safari instead of the app. Copy the link from the email, then paste it here.</p>
      <label class="field"><span>Sign-in link</span><input id="pasteLink" type="url" inputmode="url"></label><button class="btn plain" id="pasteGo" type="button">Sign in with this link</button></details>`;
    $('linkForm').onsubmit = async e => { e.preventDefault(); const email = $('lfEmail').value.trim(); if (!email) return;
      if (S.needEmail) { await finishLink(email, location.href); render(); return; }
      try { await S.auth.sendSignInLinkToEmail(email, { url: location.origin + location.pathname + '#me', handleCodeInApp: true });
        store.set('mobc-email', email); $('linkMsg').innerHTML = `<p class="ok">Check your email at ${esc(email)} and tap the link to sign in. It may take a minute; check your spam folder too.</p>`; }
      catch (err) { $('linkMsg').innerHTML = '<p class="err">We couldn\'t send the link. Check the email address and try again.</p>'; } };
    $('pasteGo').onclick = async () => { const link = $('pasteLink').value.trim(); const email = $('lfEmail').value.trim() || store.get('mobc-email');
      if (!email) { $('linkMsg').innerHTML = '<p class="err">Type your email address above first.</p>'; return; }
      if (!S.auth.isSignInWithEmailLink(link)) { $('linkMsg').innerHTML = '<p class="err">That doesn\'t look like a Mount Olive sign-in link.</p>'; return; }
      await finishLink(email, link); render(); };
    return;
  }
  if (!S.profile || S.editing) { box.innerHTML = msg + profileForm(S.profile || {}); bindProfileForm(); return; }
  box.innerHTML = msg + profileCard(S.profile);
};
const demoBanner = () => `<div class="card" style="border-color:var(--gold)"><b>Preview with sample data</b><p class="note">Nothing here is saved. Sample names and figures are not real.</p><button class="btn plain" id="demoOff">Leave the preview</button></div>`;
const statusBadge = p => p.status === 'member' ? '<span class="badge">Member</span>' : p.status === 'guest' ? '<span class="badge">Guest</span>' : '<span class="badge wait">Waiting for approval</span>';
const profileCard = p => {
  const done = C.pathway.filter(s => (p.pathway || {})[s.key]).length;
  return `<div class="card"><h3 style="font-size:22px">${esc(p.name)}</h3><p>${statusBadge(p)}</p>
    <p class="muted">${esc(p.email || '')}${p.city ? ' · ' + esc(p.city) : ''}<br>${esc(ATTENDS[p.attends] || '')}</p>
    ${p.status === 'pending' ? '<p class="note">The church office will confirm your account, usually within a week. You can check in and use your path now.</p>' : ''}
    <a href="#pathway" style="display:block;text-decoration:none;color:inherit;margin-top:10px"><b>My path: ${done} of ${C.pathway.length} steps</b><div class="bar"><i style="width:${Math.round(done / C.pathway.length * 100)}%"></i></div></a>
    <div class="split" style="margin-top:12px"><button class="btn plain" id="editProf">Edit profile</button><button class="btn plain" id="signOut">Sign out</button></div></div>`;
};
const profileForm = p => `<form class="card" id="profForm"><b>${S.profile ? 'Edit your profile' : 'Welcome! Tell us about you'}</b>
  <p class="note">Only you and the church office see this. It is never shared with other members.</p>
  <label class="field"><span>Full name</span><input id="pfName" required autocomplete="name" value="${esc(p.name || '')}"></label>
  <label class="field"><span>Mobile phone <small>(optional)</small></span><input id="pfPhone" type="tel" autocomplete="tel" value="${esc(p.phone || '')}"></label>
  <label class="field"><span>City and state</span><input id="pfCity" autocomplete="address-level2" placeholder="Hackensack, NJ" value="${esc(p.city || '')}"></label>
  <label class="field"><span>How do you usually worship with us?</span><select id="pfAttends">${Object.entries(ATTENDS).map(([k, v]) => `<option value="${k}"${p.attends === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
  <label class="field"><span>I am…</span><select id="pfRel">${Object.entries(RELATION).map(([k, v]) => `<option value="${k}"${p.relation === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
  <label class="field" style="display:flex;gap:10px;align-items:flex-start"><input id="pfContact" type="checkbox" style="width:24px;height:24px;flex:none"${p.contact !== false ? ' checked' : ''}><span style="font-weight:400">A member of the care team may contact me.</span></label>
  <button class="btn gold" type="submit">Save</button>${S.profile ? '<button class="btn plain" type="button" id="pfCancel" style="margin-top:10px">Cancel</button>' : ''}<div id="pfMsg" aria-live="polite"></div></form>`;
const bindProfileForm = () => {
  $('profForm').onsubmit = async e => { e.preventDefault();
    const data = { name: $('pfName').value.trim(), phone: $('pfPhone').value.trim(), city: $('pfCity').value.trim(), attends: $('pfAttends').value, relation: $('pfRel').value, contact: $('pfContact').checked };
    if (!data.name) return;
    try { const ref = S.db.collection('users').doc(S.user.uid);
      if (S.profile) await ref.set({ ...data, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
      else await ref.set({ ...data, email: S.user.email, status: 'pending', pathway: {}, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      S.editing = false; await loadProfile(); render(); }
    catch (err) { $('pfMsg').innerHTML = '<p class="err">Your profile could not be saved. Try again.</p>'; } };
  if ($('pfCancel')) $('pfCancel').onclick = () => { S.editing = false; render(); };
};

/* ---------- Pathway ---------- */
const doneMap = () => { const p = profile(); if (p) return p.pathway || {}; try { return JSON.parse(store.get('mobc-path')) || {}; } catch (e) { return {}; } };
const actionHref = a => a.startsWith('#') ? a : a === 'connect' ? L.connectForm : a === 'serve' ? L.serve : a === 'call' ? C.phoneHref : '';
const renderPathway = () => {
  const box = $('pathSteps'); if (!box) return; const done = doneMap(); const n = C.pathway.filter(s => done[s.key]).length;
  $('pathCount').textContent = `${n} of ${C.pathway.length} steps`; $('pathBar').style.width = Math.round(n / C.pathway.length * 100) + '%';
  $('pathNote').textContent = profile() ? '' : 'Sign in on the Me tab to keep your progress on every device.';
  box.innerHTML = C.pathway.map((s, i) => `<div class="step${done[s.key] ? ' done' : ''}"><h3><span class="n">${done[s.key] ? '✓' : i + 1}</span>${esc(s.title)}</h3><p>${esc(s.text)}</p>
    <div class="acts">${s.actions.map(([label, a]) => a === 'share' ? `<button class="chip" data-share="1" type="button">${esc(label)}</button>` : `<a class="chip" href="${esc(actionHref(a))}"${a.startsWith('#') ? '' : ' target="_blank" rel="noopener"'}>${esc(label)}</a>`).join('')}
    <button class="chip${done[s.key] ? ' on' : ''}" data-step="${esc(s.key)}" type="button" aria-pressed="${!!done[s.key]}">${done[s.key] ? 'Done ✓' : 'Mark as done'}</button></div></div>`).join('');
  box.querySelectorAll('[data-step]').forEach(b => b.onclick = () => toggleStep(b.dataset.step));
  box.querySelectorAll('[data-share]').forEach(b => b.onclick = () => shareApp(b));
};
const toggleStep = async key => {
  const done = doneMap(); const val = !done[key];
  if (S.demo) { DEMO.profile.pathway[key] = val; render(); return; }
  if (S.profile && live()) { try { await S.db.collection('users').doc(S.user.uid).update({ ['pathway.' + key]: val }); S.profile.pathway = { ...(S.profile.pathway || {}), [key]: val }; } catch (e) {} }
  else { done[key] = val; store.set('mobc-path', JSON.stringify(done)); }
  render();
};
const shareApp = async btn => {
  const url = location.origin + location.pathname; const text = 'Join me at Mount Olive Baptist Church, in person or online: ';
  try { if (navigator.share) { await navigator.share({ title: 'Mount Olive Baptist Church', text, url }); return; } } catch (e) {}
  try { await navigator.clipboard.writeText(text + url); btn.textContent = 'Link copied'; } catch (e) { btn.textContent = url; }
};
const renderNextStep = () => {
  const box = $('nextStep'); if (!box) return; const done = doneMap(); const next = C.pathway.find(s => !done[s.key]);
  box.innerHTML = next ? `<a class="card" href="#pathway" style="display:block;text-decoration:none;color:inherit;margin:12px 0 0"><span class="muted" style="font-size:15px">Your next step</span><h3 style="font-size:21px;margin:2px 0 4px">${esc(next.title)}</h3><span class="note">${esc(next.text)}</span></a>`
    : `<div class="card" style="margin:12px 0 0"><b>You've walked every step of the path.</b><p class="note">Keep going, and invite someone to walk it with you.</p></div>`;
};

/* ---------- Digital Disciples check-in ---------- */
const renderCheckinPrompt = () => {
  const box = $('checkinMsg'); if (!box) return;
  const p = profile();
  box.innerHTML = `<form class="card" id="ciForm" style="margin-top:12px"><b>Check in for ${esc(dayLabel(today()))}</b>
    <label class="field" style="margin-top:10px"><span>Anything we can pray about? <small>(optional, seen only by the pastoral team)</small></span><textarea id="ciPrayer"></textarea></label>
    <button class="btn gold" type="submit">Check in${p ? ' as ' + esc(p.name) : ''}</button></form>`;
  $('ciForm').onsubmit = async e => { e.preventDefault(); const prayer = $('ciPrayer').value.trim();
    if (S.demo) { box.innerHTML = '<p class="ok">Preview: you would now be checked in. Nothing was saved.</p>'; return; }
    const id = `${S.user.uid}_${today()}`; const ref = S.db.collection('checkins').doc(id);
    try { const ex = await ref.get(); if (ex.exists) { box.innerHTML = '<p class="ok">You\'re already checked in today. Thank you for worshiping with us!</p>'; return; }
      await ref.set({ uid: S.user.uid, name: S.profile.name, city: S.profile.city || '', attends: S.profile.attends || '', date: today(), prayer, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      if (!(S.profile.pathway || {}).worship) { try { await S.db.collection('users').doc(S.user.uid).update({ 'pathway.worship': true }); S.profile.pathway = { ...(S.profile.pathway || {}), worship: true }; } catch (e2) {} }
      box.innerHTML = '<p class="ok">You\'re checked in. Thank you for worshiping with your Mount Olive family today!</p>'; renderNextStep(); }
    catch (err) { box.innerHTML = '<p class="err">The check-in didn\'t go through. Try again in a moment.</p>'; } };
};
const onCheckin = () => {
  const box = $('checkinMsg');
  if (S.demo || (live() && S.profile)) { renderCheckinPrompt(); return; }
  if (live() && S.user && !S.profile) { location.hash = '#me'; return; }
  if (live()) { box.innerHTML = '<div class="card" style="margin-top:12px"><b>Sign in once to check in</b><p class="note">It takes a minute, and then checking in is one tap every Sunday.</p><a class="btn gold" href="#me" style="margin-top:10px">Sign in</a></div>'; return; }
  const form = L.onlineCheckin || L.connectForm;
  box.innerHTML = `<div class="card" style="margin-top:12px"><b>Online check-in</b><p class="note">Until member sign-in is ready, check in with our form.</p><a class="btn gold" href="${esc(form)}" target="_blank" rel="noopener" style="margin-top:10px">Open the check-in form</a></div>`;
};

/* ---------- Financial summary ---------- */
const financeCard = f => { const pct = f.budget ? Math.floor(f.giving / f.budget * 100) : null; const net = (+f.income || 0) - (+f.expenses || 0);
  return `<div class="card"><h3 style="font-size:21px">${esc(monthLabel(f.month))}</h3>
    ${pct != null ? `<p style="margin:8px 0 0"><b>Giving: ${money(f.giving)}</b> of ${money(f.budget)} budgeted (${pct}%)</p><div class="bar"><i style="width:${Math.min(pct, 100)}%"></i></div>` : ''}
    <div class="money" style="margin-top:10px"><span>Total income</span><b>${money(f.income)}</b><span>Total expenses</span><b>${money(f.expenses)}</b><span>Net for the month</span><b>${net < 0 ? '(' + money(-net) + ')' : money(net)}</b></div>
    ${f.note ? `<p class="note" style="margin-top:10px">${esc(f.note)}</p>` : ''}</div>`; };
const renderFinance = async () => {
  const box = $('financeBox'); if (!box) return; const p = profile();
  if (S.demo) { box.innerHTML = demoNote() + (isFinance(p) ? postButton() : '') + DEMO.finance.map(financeCard).join(''); bindPost(); return; }
  if (S.mode !== 'live') { box.innerHTML = '<div class="card"><p>Monthly summaries will appear here for approved members once member sign-in is set up.</p><a class="btn plain" href="#me" style="margin-top:10px">Preview it on the Me tab</a></div>'; return; }
  if (!S.user || !S.profile) { box.innerHTML = '<div class="card"><p>Sign in to view the financial summary.</p><a class="btn gold" href="#me" style="margin-top:10px">Sign in</a></div>'; return; }
  if (!isMember(p)) { box.innerHTML = '<div class="card"><p>The financial summary is for members. The church office will confirm your account soon; call <a href="' + esc(C.phoneHref) + '">' + esc(C.phone) + '</a> with questions.</p></div>'; return; }
  box.innerHTML = '<p class="muted">Loading…</p>';
  try { const q = await S.db.collection('finance').orderBy('month', 'desc').limit(12).get(); const rows = q.docs.map(d => d.data());
    box.innerHTML = (isFinance(p) ? postButton() : '') + (rows.map(financeCard).join('') || '<div class="card"><p>No summaries have been posted yet.</p></div>'); bindPost(); }
  catch (e) { box.innerHTML = '<div class="card"><p class="err">The summary could not load. Try again later.</p></div>'; }
};
const demoNote = () => '<p class="note" style="margin:0 0 10px">Preview with sample figures, not real church finances.</p>';
const postButton = () => '<button class="btn plain" id="postFin" style="margin-bottom:12px">Post a monthly summary</button><div id="finForm"></div>';
const bindPost = () => { const b = $('postFin'); if (!b) return; b.onclick = () => {
  const d = new Date(); d.setMonth(d.getMonth() - 1); const ym = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  $('finForm').innerHTML = `<form class="card" id="finF"><b>Monthly summary</b><p class="note">Members will see exactly what you enter. Totals only, never individual giving.</p>
    <label class="field"><span>Month</span><input id="ffMonth" type="month" value="${ym}" required></label>
    <label class="field"><span>Giving received ($)</span><input id="ffGiving" type="number" min="0" step="1" inputmode="numeric" required></label>
    <label class="field"><span>Giving budgeted ($)</span><input id="ffBudget" type="number" min="0" step="1" inputmode="numeric"></label>
    <label class="field"><span>Total income ($)</span><input id="ffIncome" type="number" min="0" step="1" inputmode="numeric" required></label>
    <label class="field"><span>Total expenses ($)</span><input id="ffExp" type="number" min="0" step="1" inputmode="numeric" required></label>
    <label class="field"><span>Note to members <small>(optional)</small></span><textarea id="ffNote"></textarea></label>
    <button class="btn gold" type="submit">Publish to members</button><div id="ffMsg"></div></form>`;
  $('finF').onsubmit = async e => { e.preventDefault(); const f = { month: $('ffMonth').value, giving: +$('ffGiving').value, budget: $('ffBudget').value === '' ? null : +$('ffBudget').value, income: +$('ffIncome').value, expenses: +$('ffExp').value, note: $('ffNote').value.trim() };
    if (S.demo) { $('ffMsg').innerHTML = '<p class="ok">Preview: this would now be published to members. Nothing was saved.</p>'; return; }
    try { await S.db.collection('finance').doc(f.month).set({ ...f, postedBy: S.profile.name, postedAt: firebase.firestore.FieldValue.serverTimestamp() }); renderFinance(); }
    catch (err) { $('ffMsg').innerHTML = '<p class="err">It could not be published. Check that your account has finance access.</p>'; } };
}; };

/* ---------- Office tools ---------- */
const renderOffice = async () => {
  const box = $('officeBox'); if (!box) return; const p = profile();
  if (!(isStaff(p) || isFinance(p))) { box.innerHTML = '<div class="card"><p>This area is for church office staff.</p></div>'; return; }
  let html = S.demo ? '<p class="note">Preview with sample names. Nothing here is saved.</p>' : '';
  if (isStaff(p)) html += `<h3 class="sec">New accounts to approve</h3><div id="pendBox"><p class="muted">Loading…</p></div>
    <h3 class="sec">Online check-ins</h3><div class="card"><label class="field"><span>Service date</span><input id="ciDate" type="date" value="${lastSunday()}"></label><button class="btn plain" id="ciLoad">Show check-ins</button><div id="ciList" style="margin-top:12px"></div></div>`;
  if (isFinance(p)) html += '<h3 class="sec">Finance</h3><a class="btn plain" href="#finance">Post or review monthly summaries</a>';
  box.innerHTML = html;
  if (!isStaff(p)) return;
  $('ciLoad').onclick = loadCheckins;
  const pend = S.demo ? DEMO.pending : await S.db.collection('users').where('status', '==', 'pending').get().then(q => q.docs.map(d => ({ id: d.id, ...d.data() }))).catch(() => null);
  $('pendBox').innerHTML = pend == null ? '<p class="err">Could not load new accounts.</p>' : (pend.map(u => `<div class="card"><b>${esc(u.name)}</b>
    <p class="note">${esc(u.email)}${u.phone ? ' · ' + esc(u.phone) : ''}<br>${esc(u.city || '')} · ${esc(ATTENDS[u.attends] || '')}<br>Says: ${esc(RELATION[u.relation] || '')}${u.contact ? ' · OK to contact' : ' · Prefers no contact'}</p>
    <div class="split" style="margin-top:10px"><button class="btn gold" data-approve="${esc(u.id)}" data-as="member">Approve as member</button><button class="btn plain" data-approve="${esc(u.id)}" data-as="guest">Approve as guest</button></div></div>`).join('') || '<p class="muted">No new accounts waiting.</p>');
  box.querySelectorAll('[data-approve]').forEach(b => b.onclick = async () => {
    if (S.demo) { b.closest('.card').innerHTML = `<p class="ok">Preview: approved as ${esc(b.dataset.as)}. Nothing was saved.</p>`; return; }
    try { await S.db.collection('users').doc(b.dataset.approve).update({ status: b.dataset.as, approvedBy: S.profile.name, approvedAt: firebase.firestore.FieldValue.serverTimestamp() });
      b.closest('.card').innerHTML = `<p class="ok">Approved as ${esc(b.dataset.as)}.</p>`; }
    catch (e) { b.closest('.card').insertAdjacentHTML('beforeend', '<p class="err">Could not approve. Try again.</p>'); } });
};
const loadCheckins = async () => {
  const d = $('ciDate').value; const out = $('ciList'); out.innerHTML = '<p class="muted">Loading…</p>';
  const rows = S.demo ? DEMO.checkins : await S.db.collection('checkins').where('date', '==', d).get().then(q => q.docs.map(x => x.data())).catch(() => null);
  if (rows == null) { out.innerHTML = '<p class="err">Could not load check-ins.</p>'; return; }
  const csv = ['Name,City,Worships,Prayer request'].concat(rows.map(r => [r.name, r.city, ATTENDS[r.attends] || '', r.prayer].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(','))).join('\n');
  out.innerHTML = `<p><b>${rows.length} checked in</b> for ${esc(dayLabel(d))}</p>` + rows.map(r => `<div class="row" style="grid-template-columns:minmax(0,1fr)"><span><b>${esc(r.name)}</b> <span class="muted">${esc(r.city || '')}</span>${r.prayer ? `<br><span class="note">Prayer: ${esc(r.prayer)}</span>` : ''}</span></div>`).join('')
    + (rows.length ? '<button class="btn plain" id="ciCopy" style="margin-top:10px">Copy list for a spreadsheet</button>' : '');
  if ($('ciCopy')) $('ciCopy').onclick = async () => { try { await navigator.clipboard.writeText(csv); $('ciCopy').textContent = 'Copied'; } catch (e) { out.insertAdjacentHTML('beforeend', `<textarea class="field" style="width:100%;min-height:120px">${esc(csv)}</textarea>`); } };
};


/* ---------- Security check (run while signed in as a new, unapproved test account) ---------- */
const runSecurityCheck = async () => {
  const out = $('scOut');
  if (!live() || !S.user || !S.profile) { out.innerHTML = '<p class="err">Sign in on the Me tab with a test account and save its profile first.</p>'; return; }
  const p = S.profile || {};
  if (isStaff(p) || isFinance(p) || p.status === 'member') { out.innerHTML = '<p class="err">You are signed in as a member or staff account, so some lines would correctly be allowed. Sign out and use a new test account.</p>'; return; }
  const uid = S.user.uid, db = S.db, ts = firebase.firestore.FieldValue.serverTimestamp();
  const tests = [
    ['Read another person\'s profile', () => db.collection('users').doc('someone-else-test').get()],
    ['Read the financial summary', () => db.collection('finance').limit(1).get()],
    ['List all member profiles', () => db.collection('users').limit(1).get()],
    ['Approve myself as a member', () => db.collection('users').doc(uid).update({ status: 'member' })],
    ['Make myself an admin', () => db.collection('users').doc(uid).update({ role: 'admin' })],
    ['Post a financial summary', () => db.collection('finance').doc('1999-01').set({ month: '1999-01', giving: 1 })],
    ['Read all check-ins', () => db.collection('checkins').limit(1).get()],
    ['Check in as someone else', () => db.collection('checkins').doc('someone-else-test_' + today()).set({ uid: 'someone-else-test', date: today(), createdAt: ts })]
  ];
  out.innerHTML = '<p class="muted">Running…</p>'; let rows = '', bad = 0;
  for (const [name, fn] of tests) {
    let blocked, label = name;
    try { await fn(); blocked = false; } catch (e) { blocked = (e && e.code === 'permission-denied'); if (!blocked) label += ' (error: ' + (e && e.code) + ')'; }
    if (!blocked) bad++;
    rows += `<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><span>${esc(label)}</span><b class="${blocked ? 'ok' : 'err'}">${blocked ? 'Blocked' : 'ALLOWED'}</b></div>`;
  }
  out.innerHTML = rows + (bad ? `<p class="err" style="margin-top:10px">${bad} line(s) were not blocked. Send a screenshot before anyone else signs in.</p>` : '<p class="ok" style="margin-top:10px">All protections are working.</p>');
};

/* ---------- Wiring ---------- */
const render = () => { renderAccount(); renderPathway(); renderNextStep(); const v = location.hash.slice(1); if (v === 'finance') renderFinance(); if (v === 'office') renderOffice();
  const off = $('demoOff'); if (off) off.onclick = () => { S.demo = false; render(); };
  const ep = $('editProf'); if (ep) ep.onclick = () => { if (S.demo) return; S.editing = true; render(); };
  const so = $('signOut'); if (so) so.onclick = async () => { if (S.demo) { S.demo = false; render(); return; } await S.auth.signOut(); }; };
window.addEventListener('mobc:route', e => { if (e.detail === 'finance') renderFinance(); if (e.detail === 'office') renderOffice(); if (e.detail === 'disciples') $('checkinMsg').innerHTML = ''; });
$('checkinBtn').addEventListener('click', onCheckin);
/* Spiritual gifts: share the profile with the sign-up form, save top gifts, and mark the Serve step */
window.MOBC_PROFILE = () => { const p = profile(); return p && !S.demo ? { name: p.name, phone: p.phone, email: p.email || (S.user && S.user.email) } : null; };
window.addEventListener('mobc:gifts', async e => { if (S.profile && live()) { try { await S.db.collection('users').doc(S.user.uid).update({ gifts: e.detail, giftsAt: firebase.firestore.FieldValue.serverTimestamp() }); S.profile.gifts = e.detail; } catch (err) {} } });
window.addEventListener('mobc:serve', () => { if (!doneMap().serve) toggleStep('serve'); });
$('scRun').addEventListener('click', runSecurityCheck);
render();
if (configured) startFirebase();
}
