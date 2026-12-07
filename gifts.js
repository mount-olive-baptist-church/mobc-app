/* Spiritual Gifts Assessment, from Mount Olive's assessment page (60 statements, 15 gifts).
   Answers stay on the device. Top gifts are saved to the member's profile when signed in.
   Sign-ups go to the church's existing Google Form, filled in for the member. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GIFTS=[
 {n:"Administration",ref:"1 Corinthians 12:28",what:"Organizes people, plans and resources so ministry runs well.",serve:"Church office, event planning, Finance and Stewardship, Logan Center operations"},
 {n:"Discernment",ref:"1 Corinthians 12:10",what:"Tells truth from error and senses what is of God.",serve:"Prayer ministry, Deacon and Deaconess ministries, leadership teams"},
 {n:"Encouragement",ref:"Romans 12:8",what:"Strengthens others and urges them on in faith.",serve:"New Members Ministry, Coffee & Conversations, care calls"},
 {n:"Evangelism",ref:"Ephesians 4:11",what:"Shares the gospel with clarity and ease.",serve:"Outreach teams, Downtown Newcomer Welcome, big-door Sundays"},
 {n:"Faith",ref:"1 Corinthians 12:9",what:"Trusts God boldly and helps others do the same.",serve:"Prayer ministry, capital stewardship, new ministry launches"},
 {n:"Giving",ref:"Romans 12:8",what:"Gives generously and cheerfully to meet needs.",serve:"Stewardship, benevolence, Friends of the Logan"},
 {n:"Helps and Service",ref:"1 Corinthians 12:28",what:"Does practical tasks that free others to minister.",serve:"Facilities, kitchen, set-up teams, Ushers"},
 {n:"Hospitality",ref:"1 Peter 4:9–10",what:"Makes people feel welcome and at home.",serve:"Greeters, Hospitality, Newcomers' Lunch"},
 {n:"Intercession",ref:"Colossians 4:12",what:"Prays faithfully and at length for others.",serve:"Prayer ministry, the January consecration, prayer line"},
 {n:"Leadership",ref:"Romans 12:8",what:"Sets direction and helps people work toward it.",serve:"Ministry leadership, the leadership pipeline, Youth and Young Adults"},
 {n:"Mercy",ref:"Romans 12:8",what:"Comforts the hurting and serves the overlooked.",serve:"Sick and shut-in visits, bereavement, Beloved Community Disability Ministry"},
 {n:"Shepherding",ref:"Ephesians 4:11",what:"Cares for a group's spiritual growth over time.",serve:"Small group leader, discipleship partner, Deacon and Deaconess ministries"},
 {n:"Teaching",ref:"Romans 12:7",what:"Explains God's Word so others understand and apply it.",serve:"Sunday School, Bible study, Christian Education, children's ministry"},
 {n:"Wisdom",ref:"1 Corinthians 12:8",what:"Applies Scripture to real decisions.",serve:"Boards and committees, mentoring, counseling support"},
 {n:"Creative Arts",ref:"Exodus 31:3–5",what:"Uses art, music, media or craft to serve God.",serve:"Music ministry, Media team, drama, Logan Center media room"}
];
const Q=["I enjoy turning a big goal into clear steps, deadlines and assignments.","I can usually sense when something said or taught does not line up with Scripture.","I look for ways to lift up people who are discouraged.","I look for natural ways to talk about Jesus with people who don't know him.","I trust God for things others think are impossible.","I find real joy in giving money or resources to God's work.","I like doing practical tasks that free others to minister.","I enjoy making newcomers feel at home.","I pray for others regularly and for long stretches.","I can describe a vision in a way that makes others want to follow.","I am moved by people who are hurting, sick, grieving or forgotten.","I enjoy caring for a small group of people over a long time.","I enjoy studying the Bible and explaining it so others understand.","I can apply Scripture to real-life problems in practical ways.","I express worship through music, art, drama, writing or media.",
"I notice when a ministry is disorganized and want to fix the system.","I can often tell whether a person's motives are sincere.","People leave a conversation with me feeling stronger.","I enjoy building friendships with people outside the church.","When a plan looks risky, I am often the one who says, \"God can do this.\"","I manage my money so that I can give more.","I notice what needs doing (setting up, cleaning, fixing) and just do it.","I like opening my home or my table to others.","People often ask me to pray for them.","When a group lacks direction, I tend to step up.","I like visiting people in hospitals, nursing homes or at home.","I keep up with how others are doing spiritually.","I like preparing lessons or Bible studies.","People seek my advice on hard decisions.","I like using creativity to communicate the gospel.",
"People count on me to keep records, schedules or details straight.","I notice spiritual warning signs in a situation before others do.","I like helping someone take practical next steps to grow in faith.","I can explain how to become a Christian in simple words.","My confidence in God stays steady in hard seasons.","When I hear of a need, I want to meet it with what I have.","I am content to serve where no one sees.","I remember names and notice who is sitting alone.","I keep a list of people and needs I pray about.","I can delegate tasks and help people work together toward a goal.","I can sit with someone in pain without needing to fix it.","I want to guide newer believers as they grow.","I notice when people misunderstand something and want to clarify it.","I often see the simple solution in a complicated situation.","I enjoy designing, building or crafting things for ministry.",
"I would rather plan an event behind the scenes than speak at it.","People ask me whether an idea or opportunity is \"of God.\"","I send notes, texts or calls to cheer people on.","I would gladly invite a neighbor or coworker to church.","I believe prayer changes outcomes, and I act on that belief.","I give quietly and do not need recognition.","I would rather help on a project than lead it.","Planning a meal or a welcome for a group energizes me.","I feel drawn to pray when I hear about a crisis.","People look to me to make a decision when a group is stuck.","I want to help the people others overlook.","People come to me for counsel and follow-up.","Others tell me they learn a lot from me.","I can usually see the likely consequences of a choice.","I am happiest helping with worship, visuals or production."];
const MINISTRIES=[
 {n:"Greeters and Hospitality",d:"Welcome guests at the door, help them find their way, and make newcomers feel at home.",g:["Hospitality","Encouragement","Helps and Service"]},
 {n:"Ushers",d:"Serve worship by seating, guiding and caring for the congregation during services.",g:["Helps and Service","Hospitality"]},
 {n:"New Members Ministry",d:"Walk alongside new members through their first months at Mount Olive.",g:["Encouragement","Shepherding","Hospitality"]},
 {n:"Sunday School and Bible Study",d:"Teach or assist classes that help people understand and apply God's Word.",g:["Teaching","Wisdom","Shepherding"]},
 {n:"Children's Ministry",d:"Teach and care for our children so they grow in faith.",g:["Teaching","Helps and Service","Shepherding"]},
 {n:"Youth and Young Adult Ministry",d:"Mentor and lead the next generation in faith and service.",g:["Leadership","Teaching","Encouragement"]},
 {n:"Coffee & Conversations and Small Groups",d:"Host or help lead small groups where people grow together.",g:["Shepherding","Encouragement","Teaching"]},
 {n:"Prayer Ministry",d:"Pray for the church, its members and requests that come in each week.",g:["Intercession","Faith","Discernment"]},
 {n:"Sick and Shut-in Visitation",d:"Visit, call and pray with members who are ill, homebound or grieving.",g:["Mercy","Encouragement","Intercession"]},
 {n:"Beloved Community Disability Ministry",d:"Help every person, whatever their abilities, take part fully in church life.",g:["Mercy","Helps and Service","Hospitality"]},
 {n:"Music Ministry",d:"Lead God's people in worship through choir, praise team and instruments.",g:["Creative Arts"]},
 {n:"Media and AV Team",d:"Run sound, livestream, slides, photos and social media.",g:["Creative Arts","Helps and Service","Administration"]},
 {n:"Outreach and Evangelism",d:"Share Christ in Hackensack through outreach events and invitation.",g:["Evangelism","Faith","Hospitality"]},
 {n:"Logan Family Life Center Programs",d:"Serve the community through classes, youth programs and events at the Logan.",g:["Leadership","Administration","Mercy","Teaching"]},
 {n:"Finance and Stewardship",d:"Support counting, records, budgets and generosity at Mount Olive.",g:["Giving","Administration","Wisdom"]},
 {n:"Church Office and Event Planning",d:"Help plan events and keep the church office running smoothly.",g:["Administration","Helps and Service"]},
 {n:"Kitchen, Facilities and Set-up",d:"Prepare meals, set up rooms and care for the building.",g:["Helps and Service"]}
];
const SIGNUP_FORM={url:"https://docs.google.com/forms/d/e/1FAIpQLScp5_fROJsBh4V1QHDIO4giW53qvg5MlE0LA9S8_1Ei1ximYg/viewform",fields:{name:"entry.951464947",phone:"entry.1587950814",email:"entry.1360190359",contact:"entry.922961275",gifts:"entry.21835747",ministries:"entry.1405588678",availability:"entry.794903306",note:"entry.1669224633"}};
const OPTS=[[3,"Often"],[2,"Sometimes"],[1,"Rarely"],[0,"Never"]];
const PER=10, PAGES=Q.length/PER, KEY="mobc-gifts-v1";
let ans=new Array(Q.length).fill(null), page=0;
try { const s=JSON.parse(localStorage.getItem(KEY)||"null"); if (s && Array.isArray(s.a) && s.a.length===Q.length) { ans=s.a; page=Math.min(s.p||0,PAGES-1); } } catch(e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({a:ans,p:page})); } catch(e) {} };
const box = $('giftsBox');

const intro = () => `<p>A spiritual gift is an ability the Holy Spirit gives every believer to build up the church and serve others (1 Corinthians 12:4–7). Sixty short statements, about 20 minutes. Rate each one by how true it is of you today. Go with your first answer.</p>
  <p class="muted" style="font-style:italic;border-left:3px solid var(--gold);padding-left:12px;margin:10px 0">"Each of you should use whatever gift you have received to serve others, as faithful stewards of God's grace in its various forms." 1 Peter 4:10</p>`;

const renderQuiz = () => {
  const done = ans.filter(a => a !== null).length;
  let html = (page === 0 ? intro() : '') + `<div class="card" style="position:sticky;top:0;z-index:3"><b>Page ${page+1} of ${PAGES}</b> <span class="muted">· ${done} of ${Q.length} answered</span><div class="bar"><i style="width:${done/Q.length*100}%"></i></div></div>`;
  for (let i = page*PER; i < (page+1)*PER; i++) {
    html += `<div class="card" id="gq${i}"><p style="margin:0 0 10px"><b style="color:var(--gold)">${i+1}.</b> ${esc(Q[i])}</p><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">` +
      OPTS.map(([v,l]) => `<button type="button" class="chip${ans[i]===v?' on':''}" data-q="${i}" data-v="${v}" aria-pressed="${ans[i]===v}" style="justify-content:center;padding:0 4px;font-size:14px">${l}</button>`).join('') + '</div></div>';
  }
  html += `<p class="err" id="gMiss" hidden>Answer the highlighted statements to continue.</p><div class="split"><button class="btn plain" id="gPrev" type="button"${page===0?' disabled':''}>Back</button><button class="btn gold" id="gNext" type="button">${page===PAGES-1?'See my gifts':'Next'}</button></div><p class="note" style="text-align:center">Your answers stay on this phone.</p>`;
  box.innerHTML = html;
  box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = +b.dataset.q; ans[i] = +b.dataset.v; save();
    b.parentElement.querySelectorAll('button').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed','false'); }); b.classList.add('on'); b.setAttribute('aria-pressed','true');
    $('gq'+i).style.borderColor = ''; });
  $('gPrev').onclick = () => { if (page > 0) { page--; save(); renderQuiz(); scrollTo(0,0); } };
  $('gNext').onclick = () => { const miss = []; for (let i = page*PER; i < (page+1)*PER; i++) if (ans[i] === null) miss.push(i);
    if (miss.length) { miss.forEach(i => $('gq'+i).style.borderColor = 'var(--gold)'); $('gMiss').hidden = false; $('gq'+miss[0]).scrollIntoView({block:'center'}); return; }
    if (page < PAGES-1) { page++; save(); renderQuiz(); scrollTo(0,0); } else renderResults(); };
};

const renderResults = () => {
  const all = GIFTS.map((g,k) => { let s = 0; for (let r = 0; r < 4; r++) s += ans[r*15+k] || 0; return {k, s, ...g}; });
  const ranked = [...all].sort((a,b) => b.s - a.s || a.k - b.k), top = ranked.slice(0,3), topNames = top.map(g => g.n);
  const scoreOf = {}; ranked.forEach(g => scoreOf[g.n] = g.s);
  window.dispatchEvent(new CustomEvent('mobc:gifts', { detail: top.map(g => g.n + ' (' + g.s + '/12)').join(', ') }));
  const mins = MINISTRIES.map((m,i) => ({...m, i, fit: m.g.filter(x => topNames.includes(x)), sum: m.g.reduce((a,x) => a + (scoreOf[x]||0), 0) / m.g.length}))
    .sort((a,b) => b.fit.length - a.fit.length || b.sum - a.sum || a.i - b.i);
  box.innerHTML = `<h3 class="sec" style="margin-top:0">Your top three gifts</h3><p class="note">A score of 9 or more out of 12 usually points to a gift worth exploring. Talk these over with someone who knows you well.</p>` +
    top.map((g,i) => `<div class="card"${i===0?' style="border-color:var(--gold);border-width:2px"':''}><h3 style="font-size:20px">${i+1}. ${esc(g.n)} <span class="muted" style="font-size:15px;font-weight:400">${g.s} of 12</span></h3><p style="color:var(--gold);font-weight:700;font-size:15px">${esc(g.ref)}</p><p>${esc(g.what)}</p><p class="note"><b>Where it serves at Mount Olive:</b> ${esc(g.serve)}</p></div>`).join('') +
    `<div class="card"><b>All fifteen gifts</b>` + ranked.map(g => `<div style="display:grid;grid-template-columns:8.5em minmax(0,1fr) 2em;gap:8px;align-items:center;font-size:15px;margin-top:6px"><span>${esc(g.n)}</span><div class="bar" style="margin:0"><i style="width:${g.s/12*100}%;${topNames.includes(g.n)?'':'background:var(--line)'}"></i></div><span class="muted" style="text-align:right">${g.s}</span></div>`).join('') + '</div>' +
    `<h3 class="sec">Where you can serve</h3><p class="note">Ministries that fit your gifts are listed first. Check every ministry you'd like to hear more about. Your gifts are a guide, not a limit.</p>` +
    mins.map(m => `<label class="card" style="display:flex;gap:12px;align-items:flex-start;cursor:pointer${m.fit.length?';border-color:var(--gold)':''}"><input type="checkbox" value="${esc(m.n)}" class="gMin" style="width:24px;height:24px;flex:none;margin-top:2px;accent-color:var(--plum)"><span><b>${esc(m.n)}</b>${m.fit.length?' <span class="badge">Fits your gifts</span>':''}<br><span style="font-size:15px">${esc(m.d)}</span></span></label>`).join('') +
    `<form class="card" id="gForm"><b>Sign up to get involved</b><p class="note">A ministry leader will reach out within two weeks.</p>
      <label class="field"><span>Name</span><input id="gfName" autocomplete="name" required></label>
      <label class="field"><span>Phone</span><input id="gfPhone" type="tel" autocomplete="tel"></label>
      <label class="field"><span>Email</span><input id="gfEmail" type="email" autocomplete="email"></label>
      <label class="field"><span>Best way to reach you</span><select id="gfContact"><option>Call</option><option>Text</option><option>Email</option></select></label>
      <label class="field"><span>When are you available?</span><input id="gfAvail" placeholder="Sunday mornings, weekday evenings…"></label>
      <label class="field"><span>Anything else? <small>(optional)</small></span><textarea id="gfNote"></textarea></label>
      <p class="err" id="gfErr" hidden></p><button class="btn gold" type="submit">Continue to sign-up form</button><div id="gfDone"></div></form>
    <div class="split"><button class="btn plain" id="gRedo" type="button">Change my answers</button><button class="btn plain" id="gReset" type="button">Start over</button></div>`;
  const p = window.MOBC_PROFILE && window.MOBC_PROFILE(); if (p) { $('gfName').value = p.name || ''; $('gfPhone').value = p.phone || ''; $('gfEmail').value = p.email || ''; }
  $('gForm').onsubmit = e => { e.preventDefault();
    const nm = $('gfName').value.trim(), ph = $('gfPhone').value.trim(), em = $('gfEmail').value.trim(), picked = [...box.querySelectorAll('.gMin:checked')].map(x => x.value);
    const miss = []; if (!nm) miss.push('your name'); if (!ph && !em) miss.push('a phone number or email'); if (!picked.length) miss.push('at least one ministry');
    if (miss.length) { $('gfErr').textContent = 'Please add ' + miss.join(', ') + '.'; $('gfErr').hidden = false; return; }
    $('gfErr').hidden = true; const f = SIGNUP_FORM.fields, q = new URLSearchParams(); q.set('usp','pp_url');
    [[f.name,nm],[f.phone,ph],[f.email,em],[f.contact,$('gfContact').value],[f.gifts,top.map(g => g.n+' ('+g.s+'/12)').join(', ')],[f.ministries,picked.join('; ')],[f.availability,$('gfAvail').value.trim()],[f.note,$('gfNote').value.trim()]].forEach(([k,v]) => q.append(k,v));
    $('gfDone').innerHTML = `<p class="ok" style="margin-top:12px">One last step: tap below, then press <b>Submit</b> on the form to send it to the New Members Ministry.</p><a class="btn gold" target="_blank" rel="noopener" href="${esc(SIGNUP_FORM.url + '?' + q.toString())}" id="gfOpen">Open the sign-up form</a>`;
    $('gfOpen').onclick = () => window.dispatchEvent(new CustomEvent('mobc:serve')); };
  $('gRedo').onclick = () => { page = 0; save(); renderQuiz(); scrollTo(0,0); };
  $('gReset').onclick = () => { $('gReset').textContent = 'Tap again to clear every answer'; $('gReset').onclick = () => { ans = new Array(Q.length).fill(null); page = 0; save(); renderQuiz(); scrollTo(0,0); }; };
  scrollTo(0,0);
};
if (box) { if (ans.every(a => a !== null)) renderResults(); else renderQuiz(); }
window.addEventListener('mobc:route', e => { if (e.detail === 'gifts' && box && !box.innerHTML) renderQuiz(); });
}
