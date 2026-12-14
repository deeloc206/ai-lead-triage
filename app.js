// UI for this demo page.
{
const $ = s => document.querySelector(s), esc = E.esc;
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
// Static demo: replies come from the built-in rules + retrieval engine (engine.js). In production the same flow runs in n8n with Claude.
let sample = null, live = false; const ask = async () => null;
/* ================= 3. Lead triage ================= */
const L = { items: LEADS.map((l, i) => ({ ...l, id: i })), res: {}, sel: null };
const lInbox = () => {
  $('#l-inbox').innerHTML = L.items.map(l => {
    const r = L.res[l.id];
    return `<li data-id="${l.id}" class="${L.sel === l.id ? 'sel' : ''}"><span class="ch">${esc(l.ch)} · ${esc(l.at)}</span><b>${esc(l.subj)}</b><span class="sn">${esc(l.body.replace(/\n/g, ' ').slice(0, 90))}…</span>${r ? `<i class="tag ${r.label.toLowerCase()}">${r.label} ${r.score}</i>` : ''}</li>`;
  }).join('');
};
const lBoard = () => {
  ['Hot', 'Warm', 'Cold', 'Spam'].forEach(c => {
    const cards = L.items.filter(l => L.res[l.id] && L.res[l.id].label === c);
    $('#l-' + c.toLowerCase()).innerHTML = cards.map(l => { const r = L.res[l.id]; return `<button data-id="${l.id}"><b>${esc(r.name !== '—' ? r.name : l.from)}</b><span>${esc(r.intent)} · ${esc(r.need !== '—' ? r.need : l.subj)}</span><em>${r.score}</em></button>`; }).join('') || '<p class="mute">Empty</p>';
  });
};
const lDetail = () => {
  const l = L.items.find(x => x.id === L.sel), r = l && L.res[l.id];
  if (!l) { $('#l-detail').innerHTML = '<p class="mute">Process the inbox, then pick a lead to see what the AI extracted.</p>'; return; }
  if (!r) { $('#l-detail').innerHTML = `<h4>${esc(l.subj)}</h4><pre class="raw">${esc(l.body)}</pre><p class="mute">Not processed yet.</p>`; return; }
  const f = [['Name', r.name], ['Email', r.email], ['Phone', r.phone], ['Intent', r.intent], ['Looking for', r.need], ['Budget', r.budget], ['Timeline', r.timeline]];
  $('#l-detail').innerHTML = `<h4>${esc(l.subj)} <i class="tag ${r.label.toLowerCase()}">${r.label} ${r.score}/100</i></h4>
  <dl>${f.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  <p class="why">Why: ${esc(r.why.join(', '))}</p>
  ${r.reply ? `<h5>Draft reply, waiting for the agent's approval</h5><pre class="draft">${esc(r.reply)}</pre>` : '<p class="why">No reply drafted: archived as spam.</p>'}
  <details><summary>Original message</summary><pre class="raw">${esc(l.body)}</pre></details>`;
};
const lLive = async l => {
  const v = await ask(`You triage inbound leads for a real estate agency. Extract the fields from the message and score how ready the person is to transact (0-100). Label: Hot >= 70, Warm 40-69, Cold < 40, Spam for promotions. Draft a short, polite reply in the sender's language signed "Harbor & Hill Realty" (empty for spam). Use "—" for unknown fields; do not invent data.
Message (channel ${l.ch}, from ${l.from}):
${l.body}
Return only JSON: {"name":string,"email":string,"phone":string,"intent":"buy|sell|rent|enquiry|spam","need":string,"budget":string,"timeline":string,"score":number,"label":"Hot|Warm|Cold|Spam","why":[string],"reply":string}`);
  if (!v || !['Hot', 'Warm', 'Cold', 'Spam'].includes(v.label)) return null;
  return { ...v, score: Math.max(0, Math.min(100, Math.round(+v.score || 0))), why: Array.isArray(v.why) ? v.why.map(String) : [], reply: String(v.reply || '') };
};
const lRun = async () => {
  const btn = $('#l-run'); btn.disabled = true;
  for (const l of L.items) {
    if (L.res[l.id]) continue;
    btn.textContent = `Processing ${l.subj.slice(0, 24)}…`;
    let r = null;
    if (live && sample) r = await lLive(l);
    if (!r) { await new Promise(ok => setTimeout(ok, 350)); r = E.triage(l.body, l); }
    L.res[l.id] = r; if (L.sel === null) L.sel = l.id; lInbox(); lBoard(); lDetail();
  }
  btn.disabled = false; btn.textContent = 'Process inbox with AI';
  $('#l-sum').textContent = `${L.items.length} messages processed: ` + ['Hot', 'Warm', 'Cold', 'Spam'].map(c => `${L.items.filter(l => L.res[l.id] && L.res[l.id].label === c).length} ${c.toLowerCase()}`).join(', ') + '. Hot leads are pinged to the agent on WhatsApp.';
};
$('#l-run').addEventListener('click', lRun);
const pick = e => { const t = e.target.closest('[data-id]'); if (t) { L.sel = +t.dataset.id; lInbox(); lDetail(); } };
$('#l-inbox').addEventListener('click', pick); $('#l-board').addEventListener('click', pick);
$('#l-add').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#l-new').value.trim(); if (!v) return;
  const id = L.items.length; L.items.unshift({ id, ch: 'Pasted', at: now(), from: 'you', subj: v.split('\n')[0].slice(0, 40), body: v });
  $('#l-new').value = ''; L.sel = id; lInbox(); lDetail(); lRun();
});
$('#l-reset').addEventListener('click', () => { L.items = LEADS.map((l, i) => ({ ...l, id: i })); L.res = {}; L.sel = null; $('#l-sum').textContent = ''; lInbox(); lBoard(); lDetail(); });
lInbox(); lBoard(); lDetail();

}