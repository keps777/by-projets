(() => {
const BOOKDATA = {"books":["Genèse","Exode","Lévitique","Nombres","Deutéronome","Josué","Juges","Ruth","1 Samuel","2 Samuel","1 Rois","2 Rois","1 Chroniques","2 Chroniques","Esdras","Néhémie","Esther","Job","Psaumes","Proverbes","Ecclésiaste","Cantique des cantiques","Ésaïe","Jérémie","Lamentations","Ézéchiel","Daniel","Osée","Joël","Amos","Abdias","Jonas","Michée","Nahum","Habacuc","Sophonie","Aggée","Zacharie","Malachie","Matthieu","Marc","Luc","Jean","Actes","Romains","1 Corinthiens","2 Corinthiens","Galates","Éphésiens","Philippiens","Colossiens","1 Thessaloniciens","2 Thessaloniciens","1 Timothée","2 Timothée","Tite","Philémon","Hébreux","Jacques","1 Pierre","2 Pierre","1 Jean","2 Jean","3 Jean","Jude","Apocalypse"],"extra":{"psaume":19,"ps":19,"gen":1,"gn":1,"ex":2,"lev":3,"lv":3,"nb":4,"nomb":4,"dt":5,"deut":5,"jos":6,"jg":7,"rt":8,"1s":9,"1sam":9,"2s":10,"2sam":10,"1r":11,"2r":12,"1ch":13,"1chr":13,"2ch":14,"2chr":14,"esd":15,"ne":16,"neh":16,"est":17,"jb":18,"pr":20,"prov":20,"ec":21,"eccl":21,"qo":21,"ct":22,"cant":22,"cantique":22,"es":23,"esa":23,"isaie":23,"is":23,"jer":24,"jr":24,"lam":25,"ez":26,"ezech":26,"dn":27,"dan":27,"os":28,"jl":29,"am":30,"ab":31,"abd":31,"jon":32,"mi":33,"mic":33,"na":34,"nah":34,"ha":35,"hab":35,"so":36,"soph":36,"ag":37,"agg":37,"za":38,"zach":38,"ml":39,"mal":39,"mt":40,"mat":40,"matt":40,"mc":41,"mr":41,"lc":42,"lu":42,"jn":43,"ac":44,"act":44,"rm":45,"ro":45,"rom":45,"1co":46,"1cor":46,"2co":47,"2cor":47,"ga":48,"gal":48,"ep":49,"eph":49,"ph":50,"phil":50,"col":51,"1th":52,"1thes":52,"2th":53,"2thes":53,"1tm":54,"1tim":54,"2tm":55,"2tim":55,"tt":56,"tit":56,"phm":57,"philem":57,"he":58,"heb":58,"jc":59,"ja":59,"jac":59,"1p":60,"1pi":60,"1pier":60,"2p":61,"2pi":61,"2pier":61,"1jn":62,"2jn":63,"3jn":64,"jd":65,"ap":66,"apoc":66},"ps1":[3,4,5,6,7,8,9,12,18,19,20,21,22,30,31,34,36,38,39,40,41,42,44,45,46,47,48,49,53,55,56,57,58,59,61,62,63,64,65,67,68,69,70,75,76,77,80,81,83,84,85,88,89,92,102,108,140,142],"ps2":[51,52,54,60]};
const PHASES = ["Dieu","Le problème","Le remède","La réponse","La vie nouvelle"];
const PCOL = {"Dieu":"var(--p1)","Le problème":"var(--p2)","Le remède":"var(--p3)","La réponse":"var(--p4)","La vie nouvelle":"var(--p5)"};
const CATS = {islam:"Islam",catholicisme:"Catholicisme",idees:"Idées fausses",questions:"Questions courantes"};
const TONS = {ouvert:"Cœur ouvert",indifferent:"Indifférent",ferme:"Fermé"};
const TYPES = {religieux:"Religieux",paien:"Païen"};
const SPROF = {protestant:"Religieux protestant (chrétien de nom)",catholique:"Religieux catholique",tj:"Témoin de Jéhovah",musulman:"Musulman",athee:"Agnostique ou athée",traditionnel:"Traditions et spiritualités"};
const PROFS = {essentielle:"Essentiel (court, 1 ou 2 citations)",approfondie:"Approfondi (3 citations)",apologetique:"Apologétique (sérieux, 4 à 6 citations)"};
const PROF_SHORT = {essentielle:"Essentiel",approfondie:"Approfondi",apologetique:"Apologétique"};
const RELIG = {protestant:1,catholique:1,tj:1,musulman:1};
const isV5 = s => !!(s&&s.profondeur&&SPROF[s.profil]);
const scenLabel = s => isV5(s)?`${SPROF[s.profil]} · ${TONS[s.ton]||s.ton} · ${PROF_SHORT[s.profondeur]||s.profondeur}`:(s?.profil||"Scénario");
const MIC = `<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`;
const CLIP = `<svg class="i" viewBox="0 0 24 24"><path d="M21 12.5l-8.5 8.5a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/></svg>`;
const SPARK = `<svg class="i" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>`;

const S = {etapes:[], objections:[], sources:[], props:[], trains:[], meta:[], loaded:{}, db:null, sample:null, caps:null,
  view:"parcours", stepId:null, scen:{}, train:false, revealed:new Set(), objId:null, cat:"tout", onlyRev:false, q:"",
  edit:null, draft:{texte:"",lien:"",files:[]}, busy:null, tfilter:"tout", jobs:[], scriptSel:{}, contacts:[], sorties:[], crm:null, uid:undefined, showArch:false, scdocs:[], live:false, argdocs:[], argId:null};
S.metaDoc = id => S.meta.find(m=>m.id===id);

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl = s => esc(s).replace(/\n/g,"<br>");
const lines = v => String(v||"").split("\n").map(x=>x.trim()).filter(Boolean);
const uid = p => p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const slug = t => (String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,44)||"fiche");
const store = {get(k,d){try{const v=localStorage.getItem("chemin:"+k);return v==null?d:JSON.parse(v)}catch{return d}},
               set(k,v){try{localStorage.setItem("chemin:"+k,JSON.stringify(v))}catch{}}};
function toast(msg,action){const t=$("#toast");t.textContent=msg;if(action){const b=document.createElement("button");b.className="tbtn";b.textContent=action.label;b.onclick=()=>{t.hidden=true;action.fn()};t.appendChild(b)}t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,action?5000:2800)}
const writeErr = err => toast(err?.code==="invalid_argument"?"Tu n'as pas le droit de modifier ce contenu.":"Enregistrement impossible, réessaie.");
const etape = id => S.etapes.find(e=>e.id===id);
const objOf = id => S.objections.find(o=>o.id===id);
const phaseColor = e => PCOL[e?.phase]||"var(--accent)";
function objectionsForStep(id){const r=[];S.objections.forEach(o=>(o.rebonds||[]).forEach(b=>{if(b.etape===id)r.push({o,point:b.point})}));return r}

/* ================= Bible ================= */
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]/g,"");
const ALIAS = {}; BOOKDATA.books.forEach((b,i)=>ALIAS[norm(b)]=i+1); Object.assign(ALIAS,BOOKDATA.extra);
const BIB = {data:null,p:null};
function loadBible(){
  if(BIB.data) return Promise.resolve(BIB.data);
  if(!BIB.p) BIB.p=(async()=>{
    const c=await IDB.get("bible2"); if(Array.isArray(c)&&c.length>=66){BIB.data=c;return c}
    const d=await Promise.all(BOOKDATA.books.map(async(_,i)=>{const r=await fetch(`/bible/lsg/${i}.json`); if(!r.ok) throw new Error("http"); return r.json()})); BIB.data=d; IDB.set("bible2",d); return d;
  })().catch(e=>{BIB.p=null;throw e});
  return BIB.p;
}
function parseRef(ref){
  const m=String(ref||"").match(/^\s*(\d?\s*[^\d]+?)\.?\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?\s*$/);
  if(!m) return null; const b=ALIAS[norm(m[1])]; if(!b) return null;
  const c=+m[2], v1=m[3]?+m[3]:null, v2=m[4]?+m[4]:v1;
  return {b,c,v1,v2,label:BOOKDATA.books[b-1]+" "+c+(v1?":"+v1+(v2&&v2!==v1?"-"+v2:""):"")};
}
function psOffset(p){return p.b===19?(BOOKDATA.ps1.includes(p.c)?1:BOOKDATA.ps2.includes(p.c)?2:0):0}
function lookup(d,p){
  const ch=d[p.b-1]?.[p.c-1]; if(!ch) return null;
  const k=psOffset(p);
  const all=ch.map((t,i)=>({n:i+1+k,t}));
  const sel=p.v1==null?all:all.filter(v=>v.n>=p.v1&&v.n<=p.v2);
  if(k&&p.v1!=null&&p.v1<=k&&!sel.length) sel.push(all[0]);
  return sel.length&&sel.every(v=>v.t)?{sel,all}:null;
}
function refBtn(r,ctx){return `<button class="ref" data-ref="${esc(r)}" ${ctx?`data-ctx="${esc(ctx)}"`:""}>${esc(r)}</button>`}
function refLinks(list,ctx){return (list||[]).filter(Boolean).map(r=>refBtn(r,ctx)).join("")}
function addRefBtn(ctx){return S.db?`<button class="ref add" data-addref="${esc(ctx)}">+ Verset</button>`:""}

function openModal(html){const m=$("#modal");m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;m.hidden=false;
  m.onclick=e=>{if(e.target===m)closeModal()}; m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal); return m}
function closeModal(){const m=$("#modal");m.hidden=true;m.innerHTML="";if(!S.edit&&$("#overlay").hidden)render()}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!$("#modal").hidden)closeModal();else if(!$("#overlay").hidden)closeOv()}});

async function openVerse(ref,ctx){
  const p=parseRef(ref);
  const m=openModal(`<div class="sheet-h"><b>${esc(p?p.label:ref)}</b><button class="btn sm ghost" data-close>Fermer</button></div>
    <div class="sheet-b" id="vbody"><p class="muted"><span class="spin"></span>Ouverture de la Bible…</p></div>
    <div class="sheet-f"><div style="display:flex;gap:8px">${p?`<button class="btn sm primary" id="v-show">Montrer en grand</button>`:""}${ctx?`<button class="btn sm danger" id="v-rm">Retirer</button>`:""}</div><div style="display:flex;gap:8px"><button class="btn sm" id="v-ch" hidden>Tout le chapitre</button><button class="btn sm" data-close>Fermer</button></div></div>`);
  const vs=$("#v-show"); if(vs) vs.onclick=()=>openShow([{titre:p.label,ref:p.label}]);
  const rm=$("#v-rm"); if(rm) rm.onclick=async()=>{if(rm.dataset.armed!=="1"){rm.dataset.armed="1";rm.textContent="Confirmer le retrait";return}await removeRef(ctx,ref);closeModal()};
  const body=$("#vbody");
  if(!p){body.innerHTML=`<p>Je ne reconnais pas cette référence. Écris-la comme « Jean 3:16 » ou « 1 Corinthiens 15:3-4 ».</p>`;return}
  let d; try{d=await loadBible()}catch{body.innerHTML=`<p>La Bible n'a pas pu être chargée. Vérifie ta connexion et réessaie.</p>`;return}
  const r=lookup(d,p);
  if(!r){body.innerHTML=`<p>Ce passage n'existe pas dans la Bible Segond. Vérifie le chapitre et le verset.</p>`;return}
  const show=full=>{body.innerHTML=`<p class="vtext">${(full?r.all:r.sel).map(v=>{const on=full&&p.v1!=null&&v.n>=p.v1&&v.n<=p.v2;return `<sup>${v.n}</sup>${on?`<span class="hl">${esc(v.t)}</span>`:esc(v.t)}`}).join(" ")}</p><p class="vnote">Louis Segond 1910</p>`};
  show(false);
  const ch=$("#v-ch"); if(p.v1!=null){ch.hidden=false;let full=false;ch.onclick=()=>{full=!full;ch.textContent=full?"Seulement le passage":"Tout le chapitre";show(full)}}
}
function refCtx(ctx){
  const [kind,a,b]=String(ctx).split(":");
  if(kind==="etape"){const e=etape(a);return e&&{doc:"etapes/"+a,get:()=>e.versets||[],field:"versets",e}}
  if(kind==="scen"){const e=etape(a);const sc=e&&(e.scenarios||[]).find(s=>s.id===b);return sc&&{scen:true,e,sc}}
  if(kind==="obj"){const o=objOf(a);return o&&{doc:"objections/"+a,get:()=>o.versets||[],field:"versets"}}
  return null;
}
async function saveRefs(ctx,fn){
  const c=refCtx(ctx); if(!c||!S.db) return;
  try{
    if(c.scen){const list=(c.e.scenarios||[]).map(s=>s.id===c.sc.id?{...s,versets:fn(s.versets||[])}:s);if(!await writeScens(c.e,list))return}
    else await S.db.doc(c.doc).update({[c.field]:fn(c.get())});
    return true;
  }catch(err){writeErr(err)}
}
async function removeRef(ctx,ref){if(await saveRefs(ctx,l=>l.filter(x=>x!==ref)))toast("Verset retiré")}
function openAddRef(ctx){
  openModal(`<div class="sheet-h"><b>Ajouter un verset</b><button class="btn sm ghost" data-close>Fermer</button></div>
   <div class="sheet-b"><form class="form" id="addref"><label>Référence<input id="ar-in" placeholder="Ex. Romains 5:8 ou Jean 3:16-18" autocomplete="off" required></label>
   <div id="ar-prev" class="muted" style="font-size:14px">La référence s'affichera ici.</div></form></div>
   <div class="sheet-f"><span></span><div style="display:flex;gap:8px"><button class="btn sm" data-close>Annuler</button><button class="btn sm primary" id="ar-ok" disabled>Ajouter</button></div></div>`);
  const inp=$("#ar-in"), prev=$("#ar-prev"), ok=$("#ar-ok"); let good=null;
  setTimeout(()=>inp.focus(),50);
  const check=async()=>{const p=parseRef(inp.value);good=null;ok.disabled=true;
    if(!inp.value.trim()){prev.textContent="La référence s'affichera ici.";return}
    if(!p){prev.textContent="Livre non reconnu. Exemple : « 1 Pierre 2:24 ».";return}
    let d;try{d=await loadBible()}catch{prev.textContent=p.label+" (texte indisponible hors connexion)";good=p.label;ok.disabled=false;return}
    const r=lookup(d,p); if(!r){prev.textContent=p.label+" n'existe pas.";return}
    prev.innerHTML=`<b>${esc(p.label)}</b> · ${esc(r.sel.map(v=>v.t).join(" ").slice(0,220))}${r.sel.map(v=>v.t).join(" ").length>220?"…":""}`;good=p.label;ok.disabled=false};
  inp.oninput=check;
  const add=async()=>{if(!good)return;if(await saveRefs(ctx,l=>l.includes(good)?l:[...l,good])){toast("Verset ajouté");closeModal()}};
  ok.onclick=add; $("#addref").onsubmit=e=>{e.preventDefault();add()};
}
document.addEventListener("click",e=>{
  const r=e.target.closest("[data-ref]"); if(r){e.preventDefault();openVerse(r.dataset.ref,r.dataset.ctx);return}
  const a=e.target.closest("[data-addref]"); if(a){e.preventDefault();openAddRef(a.dataset.addref)}
});

/* ================= Scripts ================= */
function parseScript(txt){
  const out=[];
  String(txt||"").split(/\n/).forEach(raw=>{
    const l=raw.trim(); if(!l) return;
    const m=l.match(/^(POINT|MOI|LUI|NOTE|Q)\s*:\s*(.*)$/i);
    if(m) out.push({r:m[1].toLowerCase(),t:m[2]});
    else if(out.length) out[out.length-1].t+=" "+l; else out.push({r:"note",t:l});
  });
  return out;
}
function dialogHTML(txt,train,key){
  let qn=0;
  return `<div class="dialog">${parseScript(txt).map((l,i)=>{
    const who=l.r==="q"?"Question "+(++qn):{moi:"Moi",lui:"La personne",note:"Conseil",point:"Point à établir"}[l.r];
    const k=key+":"+i, hidable=l.r==="moi"||l.r==="q", hide=train&&hidable&&!S.revealed.has(k);
    return `<div class="line ${l.r}${hide?" hide":""}" ${hidable?`data-reveal="${esc(k)}"`:""}><span class="who">${who}</span><span class="tx">${rich(l.t)}</span></div>`;
  }).join("")}</div>`;
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-reveal].hide");if(el){e.stopPropagation();S.revealed.add(el.dataset.reveal);el.classList.remove("hide")}},true);

/* ================= Navigation ================= */
function go(view,opts={}){
  S.view=view; Object.assign(S,opts); if(!("edit" in opts)) S.edit=null;
  if(!("train" in opts)){S.train=false;S.revealed?.clear?.()} if(!("argId" in opts)) S.argId=null;
  document.querySelectorAll(".tab").forEach(t=>t.setAttribute("aria-selected",t.dataset.view===view));
  ["parcours","objections","entrainement","ajouter","contacts"].forEach(v=>$("#v-"+v).hidden=v!==view);
  let h=view; if(view==="parcours"&&S.stepId) h="etape-"+S.stepId; if(view==="objections"&&S.objId) h="obj-"+S.objId+(S.argId?"~"+S.argId:"");
  try{history.replaceState(null,"","#"+h)}catch{}
  render(); document.getElementById("defile").scrollTo({top:0});
}
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>go(t.dataset.view,{objId:null}));
function readHash(){
  const h=(location.hash||"").slice(1);
  if(h.startsWith("etape-")){S.view="parcours";S.stepId=h.slice(6)}
  else if(h.startsWith("obj-")){S.view="objections";const [o,a]=h.slice(4).split("~");S.objId=o;S.argId=a||null}
  else if(["parcours","objections","entrainement","ajouter","contacts","videos"].includes(h)) S.view=h==="videos"?"ajouter":h;
}
function badges(){
  $("#n-obj").textContent=S.objections.length||"";
  const np=S.props.filter(p=>p.etat==="en_attente").length, n=$("#n-prop"); n.textContent=np||""; n.classList.toggle("hot",np>0);
  const nd=S.loaded.trains?dueCount():0, t=$("#n-train"); t.textContent=nd||""; t.classList.toggle("hot",nd>0);
  const nc=S.loaded.contacts?dueContacts().length:0, c=$("#n-ct"); c.textContent=nc||""; c.classList.toggle("hot",nc>0);
  renderNotif(); renderFab(); drawBell();
  const of=$("#offl"); if(of){const off=!!S.cachedAt&&!S.live; of.hidden=!off; if(off) of.textContent=`Contenu enregistré sur cet appareil (${new Date(S.cachedAt).toLocaleString("fr-CA",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}). La connexion revient dès que possible ; les modifications attendent le réseau.`}
}
function render(){
  const a=document.activeElement, aid=a&&a.id&&/^(INPUT|TEXTAREA)$/.test(a.tagName)?a.id:null, ss=aid?a.selectionStart:0, se=aid?a.selectionEnd:0;
  render1();
  if(aid){const n=document.getElementById(aid);if(n&&n!==document.activeElement){n.focus({preventScroll:true});try{n.setSelectionRange(ss,se)}catch{}}}
}
function render1(){
  badges();
  if(S.view==="parcours") renderParcours();
  if(S.view==="objections") renderObjections();
  if(S.view==="entrainement") renderEntrainement();
  if(S.view==="ajouter") renderAjouter();
  if(S.view==="contacts") renderContacts();
}
const unavailable = () => S.db===false?"La base de données n'est pas disponible dans cette vue. Ouvre l'application depuis claude.ai.":"Chargement…";

/* ================= Parcours ================= */
function renderParcours(){
  const map=$("#map"), box=$("#step");
  if(!S.etapes.length){map.innerHTML=`<div class="loading">${S.loaded.etapes?"Aucune étape pour l'instant.":unavailable()}</div>`;box.innerHTML="";return}
  if(!etape(S.stepId)) S.stepId=store.get("step",S.etapes[0].id); if(!etape(S.stepId)) S.stepId=S.etapes[0].id;
  const spans=PHASES.map(p=>({p,n:S.etapes.filter(e=>e.phase===p).length})).filter(x=>x.n);
  map.innerHTML=`<div class="phases" style="grid-template-columns:${spans.map(s=>`minmax(${92*s.n}px,${s.n}fr)`).join(" ")}">${spans.map((s,i)=>`<div class="phase-lbl" style="color:${PCOL[s.p]}">${["I","II","III","IV","V"][i]} · ${esc(s.p)}</div>`).join("")}</div>
  <div class="track" style="grid-template-columns:repeat(${S.etapes.length},minmax(92px,1fr))">${S.etapes.map(e=>{
    const n=(e.scenarios||[]).filter(s=>isV5(s)?s.profil===S.sel.profil:!(e.scenarios||[]).some(isV5)).length,k=objectionsForStep(e.id).length;
    return `<button class="stop" style="--c:${phaseColor(e)}" data-step="${esc(e.id)}" ${e.id===S.stepId?'aria-current="step"':""}><span class="dot">${e.ordre}</span><span class="t">${esc(e.titre)}</span><span class="m">${n} sc.${k?` · ${k} obj.`:""}</span></button>`}).join("")}</div>`;
  map.querySelectorAll(".stop").forEach(b=>b.onclick=()=>{selectStep(b.dataset.step);openStepMenu(etape(b.dataset.step))});
  const cur=map.querySelector('[aria-current="step"]'); if(cur) requestAnimationFrame(()=>{map.scrollLeft=Math.max(0,cur.offsetLeft-map.clientWidth/2+cur.clientWidth/2)});

  const e=etape(S.stepId), idx=S.etapes.indexOf(e), prev=S.etapes[idx-1], next=S.etapes[idx+1];
  if(S.edit?.kind==="scen"){box.innerHTML=`<div class="card" style="margin-top:18px;--c:${phaseColor(e)}">${scenFormHTML(S.edit)}</div>`;bindScenForm(S.edit);return}
  const {sc,note,ov,olds}=pickScen(e), sid=sc?.id, sel=S.sel;
  const linked=objectionsForStep(e.id);
  box.innerHTML=`<div class="step" style="--c:${phaseColor(e)}">
   <div class="card">
     <div class="eyebrow">Étape ${e.ordre} · ${esc(e.phase)}</div>
     <h2>${esc(e.titre)}</h2>
     <p class="truth">${esc(e.verite)}</p>
     ${e.versetCle?`<button class="keyverse" data-ref="${esc(e.versetCle.ref)}"><q>${esc(e.versetCle.texte)}</q><cite>${esc(e.versetCle.ref)} · Louis Segond</cite></button>`:""}
     <div class="facts">
       <div class="fact"><h4>Objectif</h4><p>${esc(e.objectif)}</p></div>
       <div class="fact"><h4>Signe que c'est compris</h4><p>${esc(e.signes)}</p></div>
       <div class="fact"><h4>Autres versets</h4><div class="refs">${refLinks(e.versets,"etape:"+e.id)}${addRefBtn("etape:"+e.id)}</div></div>
     </div>
     ${linked.length?`<div class="linked"><h3>Objections qui mènent ici</h3>${linked.map(x=>`<button class="lk" data-obj="${esc(x.o.id)}"><b>${esc(x.o.titre)}</b><span>${esc(x.point)}</span></button>`).join("")}</div>`:""}
     <div class="linked"><h3>Entraînement</h3>${trainedHTML("etape-"+e.id)}</div>
     ${S.sample?`<div class="toolrow" style="justify-content:flex-start"><button class="btn sm" id="ai-step">${SPARK}Modifier toute l'étape avec Claude</button></div>`:""}
     <div class="stepnav">
       <button class="btn sm" data-goto="${prev?esc(prev.id):""}" ${prev?"":"disabled"}>← ${prev?esc(prev.titre):"Début"}</button>
       <button class="btn sm" data-goto="${next?esc(next.id):""}" ${next?"":"disabled"}>${next?esc(next.titre):"Fin"} →</button>
     </div>
   </div>
   <div class="card">
     <div class="scen-head"><h3>Scénarios</h3><button class="btn sm ghost" id="add-scen">+ Nouveau scénario</button></div>
     <div class="scsel">
       <label for="sel-prof">Profil<select id="sel-prof">${Object.entries(SPROF).map(([k,v])=>`<option value="${k}" ${sel.profil===k?"selected":""}>${v}</option>`).join("")}</select></label>
       <label for="sel-ton">Disposition<select id="sel-ton">${Object.entries(TONS).map(([k,v])=>`<option value="${k}" ${sel.ton===k?"selected":""}>${v}</option>`).join("")}</select></label>
       <label for="sel-pro">Profondeur<select id="sel-pro">${Object.entries(PROFS).map(([k,v])=>`<option value="${k}" ${sel.prof===k?"selected":""}>${v}</option>`).join("")}</select></label>
     </div>
     ${ov?`<div class="scnote"><span>Scénario choisi à la main.</span><button class="btn sm" id="sc-back">Revenir aux menus</button></div>`:note?`<div class="scnote"><span>${esc(note)}</span></div>`:""}
     ${sc?scenHTML(e,sc):`<div class="empty">Aucun scénario pour cette étape.</div>`}
     ${olds.length?`<details class="oldsc" ${S.oldOpen?"open":""}><summary>Anciens scénarios et scénarios ajoutés (${olds.length})</summary><div class="others" style="margin-top:8px">${olds.map(s=>`<button class="prof t-${esc(TONS[s.ton]?s.ton:"autre")}" data-scen="${esc(s.id)}" aria-pressed="${s.id===sid}">${esc(s.profil)}</button>`).join("")}</div></details>`:""}
   </div>
  </div>`;
  box.querySelectorAll("[data-scen]").forEach(b=>b.onclick=()=>{S.scen[e.id]=b.dataset.scen;S.revealed.clear();renderParcours()});
  ["sel-prof","sel-ton","sel-pro"].forEach(id=>$("#"+id).onchange=()=>{S.sel={profil:$("#sel-prof").value,ton:$("#sel-ton").value,prof:$("#sel-pro").value};store.set("sel",S.sel);S.scen={};S.revealed.clear();renderParcours()});
  const scb=$("#sc-back"); if(scb) scb.onclick=()=>{delete S.scen[e.id];S.revealed.clear();renderParcours()};
  const od=box.querySelector("details.oldsc"); if(od) od.ontoggle=()=>{S.oldOpen=od.open};
  box.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{if(b.dataset.goto){selectStep(b.dataset.goto);$("#map").scrollIntoView({behavior:"smooth"})}});
  box.querySelectorAll("[data-obj]").forEach(b=>b.onclick=()=>go("objections",{objId:b.dataset.obj}));
  $("#add-scen").onclick=()=>{S.edit={kind:"scen",etapeId:e.id,draft:{profil:S.sel.profil,ton:S.sel.ton,profondeur:S.sel.prof,citations:[]}};renderParcours()};
  const aist=$("#ai-step"); if(aist) aist.onclick=()=>aiReviseStep(e);
  if(sc) bindScen(e,sc);
}
function selectStep(id){S.stepId=id;store.set("step",id);S.edit=null;S.revealed.clear();try{history.replaceState(null,"","#etape-"+id)}catch{};renderParcours()}
function scenHTML(e,sc){
  const nx=S.etapes[S.etapes.indexOf(e)+1], ctx="scen:"+e.id+":"+sc.id;
  return `<p class="scen-title">${esc(scenLabel(sc))}</p>
   <p class="scen-desc">${rich(sc.description)}</p>
   <p class="scen-goal">But : ${rich(sc.objectif)}</p>
   <div class="trainbar">
     <label class="switch"><input type="checkbox" id="train" ${S.train?"checked":""}> Mode entraînement</label>
     <span class="muted">${S.train?"Dis ta phrase, puis touche la bulle pour vérifier.":"Masque tes phrases et tes questions pour t'exercer."}</span>
     ${S.train?`<button class="btn sm" id="reveal-all">Tout révéler</button>`:""}
   </div>
   ${dialogHTML(sc.script,S.train,sc.id)}
   <div class="extras">
     ${(sc.citations||[]).length?`<div class="extra"><h4>Citations à montrer</h4><div class="cits">${sc.citations.map((c,i)=>citBtn(c,i)).join("")}</div></div>`:""}
     ${sc.analogie?`<div class="extra"><h4>Analogie</h4><p>${rich(sc.analogie)}</p></div>`:""}
     <div class="extra"><h4>Versets à avoir en tête</h4><div class="refs">${refLinks(sc.versets,ctx)}${addRefBtn(ctx)}</div></div>
     ${sc.esquive?`<div class="extra"><h4>Si la personne esquive</h4><p>${rich(sc.esquive)}</p></div>`:""}
     ${sc.pieges?`<div class="extra warn"><h4>À éviter</h4><p>${rich(sc.pieges)}</p></div>`:""}
     ${sc.transition?`<div class="extra next"><div><h4>Transition</h4><p>${rich(sc.transition)}</p></div>${nx?`<button class="btn sm primary" data-goto="${esc(nx.id)}">Étape ${nx.ordre} →</button>`:""}</div>`:""}
   </div>
   <div class="toolrow">
     ${S.sample?`<button class="btn sm" id="sim-scen">${SPARK}Simuler avec Claude</button><button class="btn sm" id="ai-scen">${SPARK}Corriger avec l'IA</button>`:""}
     <button class="btn sm" id="edit-scen">Modifier</button>
   </div>`;
}
function bindScen(e,sc){
  const t=$("#train"); if(t) t.onchange=()=>{S.train=t.checked;S.revealed.clear();renderParcours()};
  const ra=$("#reveal-all"); if(ra) ra.onclick=()=>{parseScript(sc.script).forEach((l,i)=>S.revealed.add(sc.id+":"+i));renderParcours()};
  $("#edit-scen").onclick=()=>{S.edit={kind:"scen",etapeId:e.id,id:sc.id,draft:sc};renderParcours()};
  const ai=$("#ai-scen"); if(ai) ai.onclick=()=>aiRevise("scenario",sc,e);
  const sim=$("#sim-scen"); if(sim) sim.onclick=()=>openSim({kind:"etape",e,sc});
  const items=citItems(sc.citations); document.querySelectorAll("#step [data-cit]").forEach(b=>b.onclick=()=>openShow(items,+b.dataset.cit));
}

/* ---------- formulaire scénario (parcours et propositions) ---------- */
function scenFormHTML(ed){
  const d={ton:"ouvert",type:"paien",profil:"",description:"",objectif:"",script:"POINT: \nQ: \nLUI: \nMOI: \nNOTE: Si elle esquive : ",analogie:"",versets:[],pieges:"",esquive:"",transition:"",...(ed.draft||{})};
  const e=etape(ed.etapeId)||S.etapes[0], v5=isV5(d);
  const occupied=(e?.scenarios||[]).find(s=>s.id!==ed.id&&(v5?isV5(s)&&s.profil===d.profil&&s.ton===d.ton&&s.profondeur===d.profondeur:!isV5(s)&&s.ton===d.ton&&s.type===d.type));
  return `<div class="eyebrow">${ed.propId?"Proposition de l'IA":"Étape "+e.ordre+" · "+esc(e.titre)}</div>
    <h2 style="font-size:26px;margin:6px 0 16px">${ed.id?"Modifier le scénario":ed.propId?"Vérifier le scénario proposé":"Nouveau scénario"}</h2>
    <form class="form" id="scen-form">
      ${ed.propId?`<label>Étape du parcours<select id="f-etape">${S.etapes.map(x=>`<option value="${esc(x.id)}" ${x.id===e.id?"selected":""}>${x.ordre}. ${esc(x.titre)}</option>`).join("")}</select></label>`:""}
      ${v5?`<div class="scsel" style="margin:0">
        <label>Profil<select id="f-p5">${Object.entries(SPROF).map(([k,v])=>`<option value="${k}" ${d.profil===k?"selected":""}>${v}</option>`).join("")}</select></label>
        <label>Disposition<select id="f-ton">${Object.entries(TONS).map(([k,v])=>`<option value="${k}" ${d.ton===k?"selected":""}>${v}</option>`).join("")}</select></label>
        <label>Profondeur<select id="f-pro">${Object.entries(PROFS).map(([k,v])=>`<option value="${k}" ${d.profondeur===k?"selected":""}>${v}</option>`).join("")}</select></label></div>`:`
      <div class="row2">
        <label>Disposition<select id="f-ton">${Object.entries(TONS).map(([k,v])=>`<option value="${k}" ${d.ton===k?"selected":""}>${v}</option>`).join("")}<option value="autre" ${!TONS[d.ton]?"selected":""}>Autre</option></select></label>
        <label>Profil<select id="f-type">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${d.type===k?"selected":""}>${v}</option>`).join("")}<option value="autre" ${!TYPES[d.type]?"selected":""}>Autre</option></select></label>
      </div>
      <label>Nom du profil<input id="f-profil" required value="${esc(d.profil)}" placeholder="Ex. Cœur ouvert · païen"></label>`}
      ${occupied?`<label class="check"><input type="checkbox" id="f-replace"> Remplacer le scénario actuel de ce profil (sinon il s'ajoute à côté)</label>`:""}
      <label>Qui est cette personne ?<textarea id="f-desc">${esc(d.description)}</textarea></label>
      <label>Ce qu'elle doit conclure elle-même<input id="f-obj" value="${esc(d.objectif)}"></label>
      <label>Script <small>Une ligne par réplique : POINT: le point à établir · Q: ta question · LUI: sa réponse · MOI: ton explication · NOTE: un conseil</small><textarea id="f-script" class="tall">${esc(d.script)}</textarea></label>
      <label>Analogie<textarea id="f-ana">${esc(d.analogie)}</textarea></label>
      <label>Versets <small>Un par ligne</small><textarea id="f-vers">${esc((d.versets||[]).join("\n"))}</textarea></label>
      ${v5?`<label>Citations à montrer <small>Une par ligne : texte | source | référence | lien</small><textarea id="f-cit">${esc((d.citations||[]).map(c=>[c.texte,c.source,c.ref,c.url].map(x=>String(x||"").replace(/\|/g,"/")).join(" | ")).join("\n"))}</textarea></label>`:""}
      <label>Si la personne esquive<textarea id="f-esq">${esc(d.esquive)}</textarea></label>
      <label>À éviter<textarea id="f-pieg">${esc(d.pieges)}</textarea></label>
      <label>Transition vers l'étape suivante<textarea id="f-trans">${esc(d.transition)}</textarea></label>
      <div class="actions">
        <div>${ed.id?`<button type="button" class="btn danger" id="del-scen">Supprimer</button>`:""}${ed.propId?`<button type="button" class="btn danger" id="rej">Rejeter</button>`:""}</div>
        <div style="display:flex;gap:8px"><button type="button" class="btn" id="cancel">Annuler</button><button class="btn primary">${ed.propId?"Valider et ajouter":"Enregistrer"}</button></div>
      </div>
    </form>`;
}
function bindScenForm(ed){
  const back=()=>{S.edit=null;render()};
  $("#cancel").onclick=back;
  const del=$("#del-scen");
  if(del) del.onclick=async()=>{
    if(del.dataset.armed!=="1"){del.dataset.armed="1";del.textContent="Confirmer la suppression";return}
    const e=etape(ed.etapeId); if(await writeScens(e,(e.scenarios||[]).filter(s=>s.id!==ed.id))){toast("Scénario supprimé");back()}
  };
  const rej=$("#rej"); if(rej) rej.onclick=()=>rejectProp(ed.propId).then(back);
  if($("#f-type"))["f-ton","f-type"].forEach(id=>$("#"+id).onchange=()=>{const t=$("#f-ton").value,y=$("#f-type").value;if(TONS[t]&&TYPES[y])$("#f-profil").value=TONS[t]+" · "+TYPES[y].toLowerCase()});
  $("#scen-form").onsubmit=async ev=>{
    ev.preventDefault();
    const e=etape($("#f-etape")?.value||ed.etapeId);
    const v5=!!$("#f-p5"), base=v5?{profil:$("#f-p5").value,ton:$("#f-ton").value,profondeur:$("#f-pro").value,
      citations:lines($("#f-cit").value).map(l=>{const [texte,source,ref,url]=l.split("|").map(x=>x.trim());return {texte,source:source||"",ref:ref||"",...(url?{url}:{})}}).filter(c=>c.texte)}
      :{profil:$("#f-profil").value.trim(),ton:$("#f-ton").value,type:$("#f-type").value};
    const slotId=v5?`${e.id}-${base.profil}-${base.ton}-${base.profondeur}`:null;
    const sc={id:ed.id||(slotId&&(!(e.scenarios||[]).some(s=>s.id===slotId)||$("#f-replace")?.checked)?slotId:uid(e.id)),...base,
      description:$("#f-desc").value.trim(),objectif:$("#f-obj").value.trim(),script:$("#f-script").value.trim(),
      analogie:$("#f-ana").value.trim(),versets:lines($("#f-vers").value),esquive:$("#f-esq").value.trim(),pieges:$("#f-pieg").value.trim(),transition:$("#f-trans").value.trim()};
    let list=[...(e.scenarios||[])];
    if($("#f-replace")?.checked) list=list.filter(s=>s.id===sc.id||!(v5?isV5(s)&&s.profil===sc.profil&&s.ton===sc.ton&&s.profondeur===sc.profondeur:!isV5(s)&&s.ton===sc.ton&&s.type===sc.type));
    const i=list.findIndex(s=>s.id===sc.id); if(i>=0) list[i]=sc; else list.push(sc);
    if(!await writeScens(e,list)) return;
    if(ed.propId) await markProp(ed.propId,"validee");
    S.scen[e.id]=sc.id; toast(ed.propId?"Scénario ajouté au parcours":"Scénario enregistré");
    if(ed.propId){S.edit=null;render()} else {S.edit=null;renderParcours()}
  };
}
async function writeScens(e,list){
  if(!S.db){toast("La base n'est pas disponible ici.");return false}
  try{
    const old=list.filter(s=>!isV5(s));
    if(JSON.stringify(old)!==JSON.stringify(e._old||[])) await S.db.doc("etapes/"+e.id).update({scenarios:old});
    const cur=(e.scenarios||[]).filter(isV5), profs=new Set([...cur,...list.filter(isV5)].map(s=>s.profil));
    for(const p of profs){
      const nl=list.filter(s=>isV5(s)&&s.profil===p), ol=cur.filter(s=>s.profil===p);
      if(JSON.stringify(nl)!==JSON.stringify(ol)) await S.db.doc(`scenarios/${e.id}-${p}`).set({id:`${e.id}-${p}`,etape:e.id,profil:p,liste:nl,maj:new Date().toISOString()});
    }
    return true;
  }catch(err){writeErr(err);return false}
}

/* ================= Objections ================= */
function filteredObjections(){
  const words=fold(S.q.trim()).split(/\s+/).filter(Boolean);
  return S.objections.filter(o=>(S.cat==="tout"||o.categorie===S.cat)&&(!S.onlyRev||o.statut!=="valide")&&
    (!words.length||(t=>words.every(w=>t.includes(w)))(fold(objText(o)))))
    .sort((a,b)=>(a.statut==="valide")-(b.statut==="valide")||String(a.titre).localeCompare(String(b.titre),"fr"));
}
function renderObjections(){
  const v=$("#v-objections");
  if(S.edit?.kind==="obj"){v.innerHTML=`<button class="btn ghost back" id="cancel-top">← Retour</button><div class="card">${objFormHTML(S.edit)}</div>`;bindObjForm(S.edit);return}
  if(S.edit?.kind==="arg"&&objOf(S.edit.objId)){v.innerHTML=`<button class="btn ghost back" id="cancel-top">← Retour</button><div class="card">${argFormHTML(S.edit)}</div>`;bindArgForm(S.edit);return}
  if(S.objId&&objOf(S.objId)){const o=objOf(S.objId), L=argList(o), k=S.argId?L.findIndex(a=>a.id===S.argId):-1;
    if(k>=0){v.innerHTML=argHTML(o,L,k);bindArg(o,L,k);return}
    S.argId=null; v.innerHTML=ficheHTML(o);bindFiche(o);return}
  if(!S.loaded.objections){v.innerHTML=`<div class="loading">${unavailable()}</div>`;return}
  const count=c=>S.objections.filter(o=>c==="tout"||o.categorie===c).length;
  const nrev=S.objections.filter(o=>o.statut!=="valide").length, list=filteredObjections();
  v.innerHTML=`<div class="head"><div><h1>Banque d'objections</h1><p>Chaque fiche : réponse courte, arguments, questions à poser, script et pont vers l'Évangile.</p></div>
    <button class="btn primary" id="new-obj">+ Nouvelle objection</button></div>
    <div class="filters">
      ${["tout",...Object.keys(CATS)].map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${S.cat===c}">${c==="tout"?"Toutes":CATS[c]}<span class="n">${count(c)}</span></button>`).join("")}
      <button class="chip" id="only-rev" aria-pressed="${S.onlyRev}">À réviser<span class="n">${nrev}</span></button>
      <input class="search" id="obj-q" type="search" placeholder="Chercher partout : Coran 4:157, Tacite, purgatoire…" value="${esc(S.q)}">
    </div>
    ${list.length?`<div class="grid">${list.map(o=>`<button class="ocard" data-obj="${esc(o.id)}">
      <div class="meta"><span class="cat c-${esc(o.categorie)}">${esc(CATS[o.categorie]||o.categorie)}</span>${o.statut!=="valide"?`<span class="pill rev">À réviser</span>`:""}${o.origine?`<span class="pill">ajoutée</span>`:""}</div>
      <h3>${esc(o.titre)}</h3>${S.q.trim()&&snippet(o,S.q.trim())?`<p class="snip">${snippet(o,S.q.trim())}</p>`:`<p>${esc(o.resume)}</p>`}</button>`).join("")}</div>`:`<div class="empty">Aucune objection ne correspond.</div>`}`;
  v.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{S.cat=b.dataset.cat;renderObjections()});
  $("#only-rev").onclick=()=>{S.onlyRev=!S.onlyRev;renderObjections()};
  const q=$("#obj-q"); q.oninput=()=>{S.q=q.value;const pos=q.selectionStart;renderObjections();const n=$("#obj-q");n.focus();n.setSelectionRange(pos,pos)};
  v.querySelectorAll("[data-obj]").forEach(b=>b.onclick=()=>go("objections",{objId:b.dataset.obj}));
  $("#new-obj").onclick=()=>{S.edit={kind:"obj",draft:{}};renderObjections()};
}
function ficheHTML(o){
  const src=o.origine&&S.sources.find(x=>x.id===o.origine.sourceId);
  const ctx="obj:"+o.id;
  return `<button class="btn ghost back" id="back">← Toutes les objections</button>
  <div class="fiche"><article>
    <div class="meta"><span class="cat c-${esc(o.categorie)}">${esc(CATS[o.categorie]||o.categorie)}</span>
      <span class="pill ${o.statut==="valide"?"ok":"rev"}">${o.statut==="valide"?"Validée":"À réviser"}</span></div>
    <h2>${esc(o.titre)}</h2>
    <p class="lead">${esc(o.resume)}</p>
    <div class="short"><h4>Réponse en 30 secondes</h4><p>${rich(o.reponseCourte)}</p></div>
    ${argListHTML(o)}
    ${(()=>{const full=argList(o).some(isFullArg), body=`
    ${(o.methode||[]).length?`<div class="sec"><h3>Les questions à poser</h3><ol class="qs">${o.methode.map(q=>`<li>${esc(q)}</li>`).join("")}</ol></div>`:""}
    ${full&&(o.arguments||[]).length?`<div class="sec"><h3>Arguments de la fiche d'origine</h3><ol class="args">${o.arguments.map(a=>`<li><div><b>${esc(a.titre)}</b>${rich(a.texte)}</div></li>`).join("")}</ol></div>`:""}
    ${o.script?scriptSecHTML(o):""}
    ${o.analogie?`<div class="sec"><h3>Analogie</h3><p style="margin:0;font-family:var(--f-display);font-size:18px">${esc(o.analogie)}</p></div>`:""}
    ${(o.citations||[]).length?`<div class="sec"><h3>Citations</h3>${o.citations.map(c=>`<blockquote class="quote"><q>${esc(c.texte)}</q><cite>${esc(c.auteur)}${c.source?`, ${esc(c.source)}`:""}${c.url?`<a href="${esc(c.url)}" target="_blank" rel="noopener">Source ↗</a>`:""}</cite></blockquote>`).join("")}</div>`:""}
    ${o.pont?`<div class="sec"><h3>Pont vers l'Évangile</h3><div class="bridge"><p>${esc(o.pont)}</p></div></div>`:""}
    ${srcSecHTML(o)}`;
      return full?`<details class="gen"${S.train?" open":""}><summary>Réponse générale de la fiche : questions, script, analogie, citations, sources</summary>${body}</details>`:body})()}
  </article>
  <aside class="side">
    <button class="btn primary" id="conv" style="justify-content:center;padding:12px">Mode conversation</button>
    ${S.sample?`<button class="btn" id="sim-o" style="justify-content:center;padding:10px">${SPARK}Simuler avec Claude</button>`:""}
    ${trainedHTML("obj-"+o.id)}
    ${(o.rebonds||[]).length?`<div class="card" style="padding:14px"><div class="linked" style="margin:0"><h3>Rebondir sur le parcours</h3>${o.rebonds.map(r=>{const e=etape(r.etape);return e?`<button class="jump" data-step="${esc(e.id)}"><span class="dot" style="--c:${phaseColor(e)}">${e.ordre}</span><div><b>${esc(e.titre)}</b><span>${esc(r.point)}</span></div></button>`:""}).join("")}</div></div>`:""}
    <div class="card" style="padding:14px"><div class="linked" style="margin:0"><h3>Versets</h3><div class="refs">${refLinks(o.versets,ctx)}${addRefBtn(ctx)}</div></div></div>
    ${src?`<div class="card" style="padding:14px"><div class="linked" style="margin:0"><h3>Tirée de</h3>${src.url?`<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.titre)}</a>`:esc(src.titre)}</div></div>`:""}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn sm" id="toggle-status">${o.statut==="valide"?"Remettre à réviser":"Valider la fiche"}</button>
      <button class="btn sm" id="edit-obj">Modifier</button>
      ${S.sample?`<button class="btn sm" id="ai-obj">${SPARK}Corriger avec l'IA</button>`:""}
    </div>
  </aside></div>`;
}
function bindFiche(o){
  $("#back").onclick=()=>go("objections",{objId:null});
  $("#edit-obj").onclick=()=>{S.edit={kind:"obj",id:o.id,draft:o};renderObjections();document.getElementById("defile").scrollTo({top:0})};
  const ai=$("#ai-obj"); if(ai) ai.onclick=()=>aiRevise("objection",o);
  $("#toggle-status").onclick=async()=>{
    if(!S.db) return toast("La base n'est pas disponible ici.");
    try{await S.db.doc("objections/"+o.id).update({statut:o.statut==="valide"?"a_reviser":"valide"});toast(o.statut==="valide"?"Remise à réviser":"Fiche validée")}catch(err){writeErr(err)}
  };
  document.querySelectorAll("#v-objections [data-step]").forEach(b=>b.onclick=()=>go("parcours",{stepId:b.dataset.step}));
  document.querySelectorAll("#v-objections [data-arg]").forEach(b=>b.onclick=()=>go("objections",{objId:o.id,argId:b.dataset.arg}));
  const na=$("#arg-new"); if(na) na.onclick=()=>{S.edit={kind:"arg",objId:o.id,argId:null,draft:{}};renderObjections();document.getElementById("defile").scrollTo({top:0})};
  $("#conv").onclick=()=>openConv(o);
  const sim=$("#sim-o"); if(sim) sim.onclick=()=>openSim({kind:"obj",o});
  bindScriptSec(o,()=>genScripts(o));
}
function openConv(o){
  const ov=$("#overlay"), inn=$("#overlay-inner"); let showScript=false;
  const draw=()=>{inn.innerHTML=`<div class="ov-top"><span class="cat c-${esc(o.categorie)}">${esc(CATS[o.categorie]||"")}</span>
    <div style="display:flex;gap:8px"><button class="btn sm" id="ov-script">${showScript?"Réponse":"Script"}</button><button class="btn sm" id="ov-close">Fermer</button></div></div>
    <div class="conv"><h2>${esc(o.titre)}</h2>
    ${showScript?`<div style="margin-top:18px">${dialogHTML(o.script,false,"c-"+o.id)}</div>`:`
      <p class="big">${esc(o.reponseCourte)}</p>
      ${(o.methode||[]).length?`<h4>Questions à poser</h4><ol>${o.methode.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`:""}
      ${o.analogie?`<h4>Analogie</h4><p style="font-size:18px;margin:0">${esc(o.analogie)}</p>`:""}
      ${o.pont?`<h4>Vers l'Évangile</h4><p style="font-size:18px;margin:0">${esc(o.pont)}</p>`:""}
      ${(o.versets||[]).length?`<h4>Versets</h4><div class="refs">${refLinks(o.versets)}</div>`:""}`}</div>`;
    $("#ov-close").onclick=closeOv; $("#ov-script").onclick=()=>{showScript=!showScript;draw()};};
  draw(); ov.hidden=false; document.body.style.overflow="hidden";
}
function closeOv(){$("#overlay").hidden=true;document.body.style.overflow="";S.simRedraw=null;if(!S.edit)render()}

/* ---------- formulaire objection ---------- */
function objFormHTML(ed){
  const o={titre:"",categorie:"questions",statut:"valide",resume:"",reponseCourte:"",arguments:[],methode:[],script:"LUI: \nPOINT: \nQ: \nLUI: \n",analogie:"",versets:[],citations:[],sources:[],pont:"",rebonds:[],tags:[],...(ed.draft||{})};
  const reb=(o.rebonds||[]).length?o.rebonds:[{etape:"",point:""}];
  return `<h2 style="font-size:28px;margin-bottom:16px">${ed.propId&&ed.id?"Version approfondie proposée":ed.id?"Modifier la fiche":ed.propId?"Vérifier l'objection proposée":"Nouvelle objection"}</h2>
  ${ed.propId&&ed.id?`<p class="muted" style="margin:-8px 0 16px">En validant, cette version remplace la fiche actuelle « ${esc(objOf(ed.id)?.titre||"")} ».</p>`:""}
  <form class="form" id="obj-form">
    <label>L'objection, comme la personne la dit<input id="o-titre" required value="${esc(o.titre)}" placeholder="« Jésus n'est qu'un prophète »"></label>
    <div class="row2">
      <label>Catégorie<select id="o-cat">${Object.entries(CATS).map(([k,v])=>`<option value="${k}" ${o.categorie===k?"selected":""}>${v}</option>`).join("")}</select></label>
      <label>Statut<select id="o-stat"><option value="valide" ${o.statut==="valide"?"selected":""}>Validée</option><option value="a_reviser" ${o.statut!=="valide"?"selected":""}>À réviser</option></select></label>
    </div>
    <label>Ce que la personne pense vraiment<textarea id="o-res">${esc(o.resume)}</textarea></label>
    <label>Réponse en 30 secondes<textarea id="o-short">${esc(o.reponseCourte)}</textarea></label>
    <label>Questions à poser <small>Une par ligne, dans l'ordre : elles amènent la personne à conclure elle-même</small><textarea id="o-meth">${esc((o.methode||[]).join("\n"))}</textarea></label>
    <label>Arguments <small>Un bloc par argument, séparés par une ligne vide. Première ligne : le titre.</small><textarea id="o-args" class="tall">${esc((o.arguments||[]).map(a=>a.titre+"\n"+a.texte).join("\n\n"))}</textarea></label>
    <label>Script <small>POINT: · Q: · LUI: · MOI: · NOTE: en début de ligne</small><textarea id="o-script" class="tall">${esc(o.script)}</textarea></label>
    <label>Analogie<textarea id="o-ana">${esc(o.analogie)}</textarea></label>
    <label>Pont vers l'Évangile<textarea id="o-pont">${esc(o.pont)}</textarea></label>
    <div><div style="font-size:13px;font-weight:600;margin-bottom:6px">Rebonds vers le parcours <small style="font-weight:400;color:var(--muted)">Quel point de la réponse ouvre sur quelle étape</small></div>
      <div id="rebs" style="display:grid;gap:6px">${reb.map(rebRow).join("")}</div>
      <button type="button" class="btn sm ghost" id="add-reb" style="margin-top:6px">+ Ajouter un rebond</button></div>
    <label>Versets <small>Un par ligne</small><textarea id="o-vers">${esc((o.versets||[]).join("\n"))}</textarea></label>
    <label>Autres versions du script <small>Chaque version commence par une ligne « ## Nom | quand l'utiliser »</small><textarea id="o-scripts" class="tall">${esc((o.scripts||[]).map(x=>"## "+x.nom+(x.quand?" | "+x.quand:"")+"\n"+x.script).join("\n\n"))}</textarea></label>
    <label>Citations <small>Une par ligne : texte | auteur | source | lien (facultatif)</small><textarea id="o-cit">${esc((o.citations||[]).map(c=>[c.texte,c.auteur,c.source,c.url].filter((x,i)=>i<3||x).map(x=>x||"").join(" | ")).join("\n"))}</textarea></label>
    <label>Sources <small>Une par ligne : titre | détail | lien | extrait exact (lien et extrait facultatifs)</small><textarea id="o-src" class="tall">${esc((o.sources||[]).map(s=>[s.titre,s.detail||"",s.url||"",s.extrait||""].join(" | ").replace(/( \| )+$/,"")).join("\n"))}</textarea></label>
    <label>Mots-clés <small>Séparés par des virgules</small><input id="o-tags" value="${esc((o.tags||[]).join(", "))}"></label>
    <div class="actions">
      <div>${ed.id&&!ed.propId?`<button type="button" class="btn danger" id="del-obj">Supprimer</button>`:""}${ed.propId?`<button type="button" class="btn danger" id="rej">Rejeter</button>`:""}</div>
      <div style="display:flex;gap:8px"><button type="button" class="btn" id="cancel">Annuler</button><button class="btn primary">${ed.propId?"Valider et ajouter":"Enregistrer"}</button></div>
    </div>
  </form>`;
}
function rebRow(r){return `<div class="reb"><select class="rb-e"><option value="">Étape…</option>${S.etapes.map(e=>`<option value="${esc(e.id)}" ${r.etape===e.id?"selected":""}>${e.ordre}. ${esc(e.titre)}</option>`).join("")}</select>
  <input class="rb-p" value="${esc(r.point)}" placeholder="Le point qui fait rebondir"><button type="button" class="btn sm ghost rb-x" aria-label="Retirer">✕</button></div>`}
function bindObjForm(ed){
  const back=()=>{S.edit=null;render()};
  $("#cancel").onclick=back; const ct=$("#cancel-top"); if(ct) ct.onclick=back;
  const wireX=()=>document.querySelectorAll(".rb-x").forEach(b=>b.onclick=()=>b.parentElement.remove());
  wireX(); $("#add-reb").onclick=()=>{$("#rebs").insertAdjacentHTML("beforeend",rebRow({etape:"",point:""}));wireX()};
  const rej=$("#rej"); if(rej) rej.onclick=()=>rejectProp(ed.propId).then(back);
  const del=$("#del-obj");
  if(del) del.onclick=async()=>{
    if(del.dataset.armed!=="1"){del.dataset.armed="1";del.textContent="Confirmer la suppression";return}
    try{await S.db.doc("objections/"+ed.id).delete();toast("Fiche supprimée");go("objections",{objId:null})}catch(err){writeErr(err)}
  };
  $("#obj-form").onsubmit=async ev=>{
    ev.preventDefault();
    if(!S.db) return toast("La base n'est pas disponible ici.");
    const pipes=v=>lines(v).map(l=>l.split("|").map(x=>x.trim()));
    const prev=ed.id?objOf(ed.id):null, titre=$("#o-titre").value.trim();
    const id=ed.id||slug(titre)+"-"+Date.now().toString(36).slice(-4);
    const doc={id,titre,categorie:$("#o-cat").value,statut:$("#o-stat").value,resume:$("#o-res").value.trim(),reponseCourte:$("#o-short").value.trim(),
      arguments:$("#o-args").value.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean).map(b=>{const [t,...r]=b.split("\n");return {titre:t.trim(),texte:r.join("\n").trim()}}),
      methode:lines($("#o-meth").value),script:$("#o-script").value.trim(),analogie:$("#o-ana").value.trim(),pont:$("#o-pont").value.trim(),
      rebonds:[...document.querySelectorAll(".reb")].map(r=>({etape:r.querySelector(".rb-e").value,point:r.querySelector(".rb-p").value.trim()})).filter(r=>r.etape),
      versets:lines($("#o-vers").value),
      citations:pipes($("#o-cit").value).map(([texte,auteur="",source="",url=""])=>url?{texte,auteur,source,url}:{texte,auteur,source}),
      sources:pipes($("#o-src").value).map(p=>{const u=p.findIndex((x,i)=>i>0&&/^https?:\/\//.test(x));const url=u>0?p[u]:"";const rest=p.filter((x,i)=>i!==u);const [titre,detail="",...ex]=rest;const extrait=ex.join(" | ").trim();return {titre,detail,...(url?{url}:{}),...(extrait?{extrait}:{})}}),
      scripts:$("#o-scripts").value.split(/^## /m).map(b=>b.trim()).filter(Boolean).map(b=>{const [h,...r]=b.split("\n");const [nom,quand=""]=h.split("|").map(x=>x.trim());return {nom,quand,script:r.join("\n").trim()}}).filter(x=>x.nom&&x.script),
      tags:$("#o-tags").value.split(",").map(x=>x.trim()).filter(Boolean),
      origine:prev?.origine||(ed.sourceId?{sourceId:ed.sourceId}:null)};
    try{await S.db.doc("objections/"+id).set({...(prev||{}),...doc})}catch(err){return writeErr(err)}
    if(ed.propId) await markProp(ed.propId,"validee");
    toast(ed.propId?(prev?"Fiche mise à jour":"Objection ajoutée à la banque"):"Fiche enregistrée");
    if(ed.propId){S.edit=null;render()} else go("objections",{objId:id});
  };
}

/* ================= IA : correction d'un scénario ou d'une fiche ================= */
const RULES = `Tu aides un chrétien évangélique francophone à préparer l'évangélisation. Doctrine : salut par la grâce, par la foi seule en Jésus-Christ seul ; Jésus est Dieu fait homme, mort à notre place et ressuscité ; baptême des croyants par immersion après la foi ; la Bible est la parole de Dieu. Style : français simple, tutoiement, respectueux envers la personne et sa religion, jamais moqueur.
Méthode des scripts : ne pas faire de monologue. Pour chaque point, écrire une ligne « POINT: » (le point à établir), puis 1 à 3 questions « Q: » qui amènent la personne à trouver la réponse elle-même, avec ses réponses probables « LUI: », jusqu'à ce que ce soit elle qui formule la conclusion. « MOI: » sert à une courte explication ou à confirmer ; « NOTE: » à un conseil pour l'évangéliste. Une réplique par ligne.
Versets : références françaises de la Louis Segond (ex. « Romains 5:8 »), uniquement des références qui existent vraiment. N'invente jamais une citation, un auteur, un livre ou une source : si tu n'es pas sûr, n'en mets pas.`;
function scenSchemaTxt(){return `{"profil":"","ton":"ouvert|indifferent|ferme","type":"religieux|paien","description":"","objectif":"","script":"POINT: …\\nQ: …\\nLUI: …","analogie":"","versets":[""],"esquive":"","pieges":"","transition":""}`}
function objSchemaTxt(){return `{"titre":"« … »","categorie":"islam|catholicisme|idees|questions","resume":"","reponseCourte":"","methode":["question 1"],"arguments":[{"titre":"","texte":""}],"script":"LUI: …\\nPOINT: …\\nQ: …","analogie":"","pont":"","rebonds":[{"point":"","etape":"id d'étape"}],"versets":[""],"citations":[{"texte":"","auteur":"","source":""}],"sources":[{"titre":"","detail":""}],"tags":[""]}`}
function aiRevise(kind,item,e){
  const ov=$("#overlay"), inn=$("#overlay-inner"); let ctrl=null, result=null;
  const title=kind==="scenario"?`Corriger le scénario « ${item.profil} »`:kind==="argument"?`Corriger l'argument « ${item.titre} »`:`Corriger la fiche ${item.titre}`;
  const draw=(state,extra="")=>{
    inn.innerHTML=`<div class="ov-top"><b style="font-family:var(--f-display);font-size:22px">${esc(title)}</b><button class="btn sm" id="ov-close">Fermer</button></div>
    <form class="form" id="ai-form">
      <label>Qu'est-ce qu'il faut changer ?<textarea id="ai-ins" rows="5" placeholder="Ex. : la deuxième question est trop directe, fais-le arriver à la conclusion par une question sur sa propre conscience. Ajoute une analogie avec le travail.">${esc(S.aiDraft||"")}</textarea></label>
      <div class="dict">${MIC}<span>Pour parler au lieu d'écrire, touche le micro du clavier de ton téléphone, puis dicte.</span></div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn primary" id="ai-go" ${state==="busy"?"disabled":""}>${state==="busy"?`<span class="spin"></span>Claude réécrit…`:`${SPARK}Corriger`}</button></div>
    </form><div id="ai-out" style="margin-top:18px">${extra}</div>`;
    $("#ov-close").onclick=()=>{ctrl?.abort();closeOv()};
    const ins=$("#ai-ins"); ins.oninput=()=>S.aiDraft=ins.value;
    $("#ai-form").onsubmit=ev=>{ev.preventDefault();run()};
  };
  const run=async()=>{
    const ins=$("#ai-ins").value.trim(); if(!ins) return toast("Écris ou dicte ce qu'il faut corriger.");
    draw("busy",`<div class="progress"><span class="spin"></span>Réécriture en cours…<pre id="ai-stream"></pre></div>`);
    ctrl=new AbortController();
    const ctx=kind==="argument"
      ?`Objection : ${e.titre} (${CATS[e.categorie]||e.categorie}). Ce que la personne pense : ${e.resume}\nArgument actuel (JSON) :\n${JSON.stringify(stripArg(item))}\n\n${ARG_RULES}\nRéponds uniquement avec l'argument corrigé complet, au format JSON : ${argSchemaTxt()}`
      :kind==="scenario"
      ?`Étape du parcours : ${e.ordre}. ${e.titre} — ${e.verite}\nScénario actuel (JSON) :\n${JSON.stringify(stripScen(item))}\n\nRéponds uniquement avec le scénario corrigé complet, au format JSON : ${scenSchemaTxt()}`
      :`Étapes du parcours (id : titre) : ${S.etapes.map(x=>x.id+" : "+x.titre).join(" ; ")}\nFiche actuelle (JSON) :\n${JSON.stringify(stripObj(item))}\n\nRéponds uniquement avec la fiche corrigée complète, au format JSON : ${objSchemaTxt()}`;
    try{
      result=await S.sample.json(`${RULES}\n\n${ctx}\n\nConsigne de l'évangéliste (peut venir d'une dictée vocale, avec des hésitations) : « ${ins} »\nApplique la consigne, garde ce qui est bon, ne change pas ce qui n'est pas demandé.`,
        {signal:ctrl.signal,onText:({text})=>{const s=$("#ai-stream");if(s)s.textContent=text.slice(-600)}});
      if(!result||typeof result!=="object") throw {code:"invalid_json"};
      const preview=kind==="argument"?argPreviewHTML(result):kind==="scenario"
        ?`<div class="card"><div class="eyebrow">Proposition</div><p class="scen-title">${esc(result.profil||item.profil)}</p><p class="scen-desc">${esc(result.description||"")}</p><p class="scen-goal">But : ${esc(result.objectif||"")}</p>${dialogHTML(result.script,false,"prev")}
           ${result.analogie?`<div class="extra" style="margin-top:12px"><h4>Analogie</h4><p>${esc(result.analogie)}</p></div>`:""}
           ${result.esquive?`<div class="extra" style="margin-top:12px"><h4>Si la personne esquive</h4><p>${esc(result.esquive)}</p></div>`:""}</div>`
        :`<div class="card"><div class="eyebrow">Proposition</div><h2 style="font-size:24px;margin:6px 0">${esc(result.titre)}</h2><div class="short" style="margin:10px 0"><p>${esc(result.reponseCourte)}</p></div>${(result.methode||[]).length?`<ol class="qs">${result.methode.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`:""}${result.script?`<div style="margin-top:12px">${dialogHTML(result.script,false,"prev")}</div>`:""}</div>`;
      draw("done",`${preview}<div class="toolrow"><button class="btn" id="ai-again">Recommencer</button><button class="btn" id="ai-edit">Ajuster à la main</button><button class="btn primary" id="ai-apply">Appliquer</button></div>`);
      $("#ai-again").onclick=run;
      $("#ai-edit").onclick=()=>{closeOv();if(kind==="argument"){S.edit={kind:"arg",objId:e.id,argId:item.id,draft:{...item,...cleanArg(result),id:item.id}};renderObjections()}else if(kind==="scenario"){S.edit={kind:"scen",etapeId:e.id,id:item.id,draft:{...item,...cleanScen(result)}};renderParcours()}else{S.edit={kind:"obj",id:item.id,draft:{...item,...cleanObj(result)}};renderObjections()}};
      $("#ai-apply").onclick=async()=>{
        if(kind==="argument"){if(await writeArgs(e,argList(e).map(x=>x.id===item.id?{...item,...cleanArg(result),id:item.id}:x))){S.aiDraft="";closeOv();toast("Argument corrigé")}}
        else if(kind==="scenario"){const sc={...item,...cleanScen(result),id:item.id};if(await writeScens(e,(e.scenarios||[]).map(s=>s.id===item.id?sc:s))){S.aiDraft="";closeOv();toast("Scénario corrigé")}}
        else{try{await S.db.doc("objections/"+item.id).set({...item,...cleanObj(result),id:item.id});S.aiDraft="";closeOv();toast("Fiche corrigée")}catch(err){writeErr(err)}}
      };
    }catch(err){
      if(err?.code==="cancelled") return;
      draw("idle",`<div class="extra warn"><h4>La correction n'a pas abouti</h4><p>${esc(aiErr(err))}</p></div>`);
    }
  };
  draw("idle"); ov.hidden=false; document.body.style.overflow="hidden";
}
function aiErr(err){return {not_granted:"Tu n'as pas autorisé l'application à utiliser Claude.",rate_limited:"Trop de demandes d'un coup. Attends une minute et réessaie.",prompt_too_large:"Le contenu est trop long. Raccourcis le texte ou envoie moins de fichiers.",invalid_json:"Claude a répondu dans un format inattendu. Réessaie, éventuellement avec une consigne plus courte.",images_unavailable:"Les images ne peuvent pas être envoyées depuis cette vue.",image_rejected:"Une image n'a pas été acceptée (format ou taille).",refused:"Claude a refusé cette demande."}[err?.code]||"Une erreur est survenue. Réessaie dans un instant."}
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
const SCK=["profil","ton","type","profondeur","description","objectif","script","citations","analogie","versets","esquive","pieges","transition"];
const OBK=["titre","categorie","resume","reponseCourte","methode","arguments","script","scripts","analogie","pont","rebonds","versets","citations","sources","tags"];
const stripScen=s=>pick(s,SCK), stripObj=o=>pick(o,OBK);
function cleanList(v){return Array.isArray(v)?v.filter(x=>x!=null&&x!==""):[]}
function cleanScen(r){const s=pick(r||{},SCK);s.versets=cleanList(s.versets).map(String);["profil","description","objectif","script","analogie","esquive","pieges","transition"].forEach(k=>{if(s[k]!=null)s[k]=String(s[k])});if(!TONS[s.ton])delete s.ton;if(!TYPES[s.type])delete s.type;if(!PROFS[s.profondeur])delete s.profondeur;
  if(s.citations!==undefined)s.citations=cleanList(s.citations).filter(c=>c&&c.texte).map(c=>({texte:String(c.texte),source:String(c.source||""),ref:String(c.ref||""),...(c.url?{url:String(c.url)}:{})}));return s}
function cleanObj(r){const o=pick(r||{},OBK);["methode","versets","tags"].forEach(k=>o[k]=cleanList(o[k]).map(String));
  o.arguments=cleanList(o.arguments).filter(a=>a&&a.titre).map(a=>({titre:String(a.titre),texte:String(a.texte||"")}));
  o.citations=cleanList(o.citations).filter(c=>c&&c.texte).map(c=>({texte:String(c.texte),auteur:String(c.auteur||""),source:String(c.source||""),...(c.url?{url:String(c.url)}:{})}));
  o.sources=cleanList(o.sources).filter(s=>s&&s.titre).map(s=>({titre:String(s.titre),detail:String(s.detail||""),...(s.url?{url:String(s.url)}:{}),...(s.extrait?{extrait:String(s.extrait)}:{})}));
  o.scripts=cleanList(o.scripts).filter(x=>x&&x.nom&&x.script).map(x=>({nom:String(x.nom),quand:String(x.quand||""),script:String(x.script)}));
  o.rebonds=cleanList(o.rebonds).filter(b=>b&&etape(b.etape)).map(b=>({etape:b.etape,point:String(b.point||"")}));
  if(!CATS[o.categorie])o.categorie="questions"; return o}

/* ================= Ajouter : sources et propositions ================= */
const TYPES_PROP={objection:"Nouvelle objection",scenario:"Scénario du parcours",argument:"Argument pour une fiche",verset:"Verset",citation:"Citation"};
function renderAjouter(){
  const v=$("#v-ajouter");
  if(S.edit?.kind==="obj"&&S.edit.propId){v.innerHTML=`<button class="btn ghost back" id="cancel-top">← Retour aux propositions</button><div class="card">${objFormHTML(S.edit)}</div>`;bindObjForm(S.edit);return}
  if(S.edit?.kind==="scen"&&S.edit.propId){v.innerHTML=`<button class="btn ghost back" id="cancel-top">← Retour aux propositions</button><div class="card">${scenFormHTML(S.edit)}</div>`;$("#cancel-top").onclick=()=>{S.edit=null;render()};bindScenForm(S.edit);return}
  if(S.edit?.kind==="small"){v.innerHTML=`<button class="btn ghost back" id="cancel-top">← Retour aux propositions</button><div class="card">${smallFormHTML(S.edit)}</div>`;bindSmallForm(S.edit);return}
  const pending=S.props.filter(p=>p.etat==="en_attente");
  const bySrc={}; pending.forEach(p=>(bySrc[p.sourceId]=bySrc[p.sourceId]||[]).push(p));
  const waiting=S.sources.filter(s=>s.statut==="en_attente"&&!s.archive);
  const arch=S.sources.filter(s=>s.archive).length;
  const histAll=[...S.sources].filter(s=>S.showArch?s.archive:(!s.archive&&s.statut!=="en_attente")).sort((a,b)=>String(b.cree).localeCompare(String(a.cree)));
  const hist=histAll.slice(0,S.histMore?200:12);
  const sg=S.metaDoc("suggestions"), nIdeas=(sg?.idees||[]).filter(i=>!(sg.faits||[]).includes(i.id)).length+(S.db?zones().length:0);
  const d=S.draft, wide=matchMedia("(min-width:900px)").matches;
  let tab=S.addTab||(pending.length?"valider":"nouveau"); if(wide&&tab==="nouveau") tab="valider";
  const segs=[...(wide?[]:[["nouveau","Nouveau",0]]),["valider","À valider",pending.length],["idees","Idées",nIdeas],["sources","Sources",waiting.length+histAll.length]];
  const compose=`<div class="card compose">
     <textarea id="c-texte" class="search" placeholder="Colle un texte, une transcription, ou dicte ton idée. Ex. : un catholique m'a dit que sans les œuvres la foi est morte (Jacques 2)…">${esc(d.texte)}</textarea>
     <div class="crow2"><input id="c-lien" class="search" type="url" placeholder="Lien YouTube ou site (facultatif)" value="${esc(d.lien)}"><button class="btn" id="drop" type="button">${CLIP}Fichiers</button><input type="file" id="c-files" multiple accept="image/*,application/pdf,video/*,.docx,.txt,.md,.srt,.vtt,text/plain" hidden></div>
     ${d.files.length?`<div class="files">${d.files.map((f,i)=>`<span class="fchip"><span>${esc(f.name)}</span><button data-rmf="${i}" aria-label="Retirer">✕</button></span>`).join("")}</div>`:""}
     <button class="btn primary" id="analyze">${S.sample?SPARK+"Analyser avec Claude":"Enregistrer la source"}</button>
     <p class="muted hint">${S.sample?"Images, PDF, Word, liens YouTube. Tu peux lancer plusieurs analyses à la suite ; rien n'est ajouté sans ta validation.":"Ta source est gardée ici. L'analyse automatique se fait dans claude.ai, pas encore dans cette application."}</p>
   </div>`;
  const grp=(sid,items,i)=>{const src=S.sources.find(s=>s.id===sid);const open=S.openGrp?S.openGrp.has(sid):i===0;return `<details class="srcgroup" data-grp="${esc(sid)}" ${open?"open":""}>
      <summary><span class="gt"><b>${esc(src?.titre||"Source")}</b><span class="muted">${items.length} proposition${items.length>1?"s":""}</span></span><span class="chev" aria-hidden="true">›</span></summary>
      <div class="gb">${src?.resume?`<p class="muted" style="margin:0;font-size:13.5px">${esc(src.resume)}</p>`:""}
      ${items.length>1?`<div class="gacts"><button class="btn sm ghost" data-rejall="${esc(sid)}">Tout rejeter</button><button class="btn sm" data-accall="${esc(sid)}">Tout valider</button></div>`:""}
      ${items.map(p=>`<div class="pcard"><span class="tp">${esc(p.type==="objection"&&objOf(p.cible)?"Fiche approfondie":TYPES_PROP[p.type]||p.type)}${p.cible?` · ${esc(cibleLabel(p))}`:""}</span><b>${esc(propTitle(p))}</b>${p.raison?`<p>${esc(p.raison)}</p>`:""}
        <div class="pacts"><button class="btn sm ghost" data-rej="${esc(p.id)}">Rejeter</button><button class="btn sm primary" data-rev="${esc(p.id)}">Vérifier et valider</button></div></div>`).join("")}</div></details>`};
  let panel="";
  if(tab==="nouveau") panel=compose;
  else if(tab==="valider") panel=pending.length?Object.entries(bySrc).map(([sid,items],i)=>grp(sid,items,i)).join(""):`<div class="empty">Rien à valider pour l'instant.${wide?"":` Touche « Nouveau » pour ajouter un contenu.`}</div>`;
  else if(tab==="idees") panel=S.db?ideasHTML():"";
  else panel=`${waiting.length?`<h4 class="sub">Sources gardées, en attente d'analyse</h4><div class="hist">${waiting.map(s=>swipeRow(`<div class="hrow"><div>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.titre)}</a>`:esc(s.titre)}<div class="bar sm"><i style="width:${Math.max(0,Math.min(100,+(s.progression?.pct)||0))}%"></i></div><div class="muted" style="font-size:12px">${esc(s.progression?.etape||(isYouTube(s.url)?"Vidéo YouTube : Claude la prend dans l'heure":"En attente : Claude la prend dans l'heure"))} · ${Math.max(0,Math.min(100,+(s.progression?.pct)||0))} %</div></div><div class="acts"><button class="tcheck" data-arch="${esc(s.id)}" aria-label="Retirer" title="Retirer">✕</button></div></div>`,s.id)).join("")}</div>`:""}
     <h4 class="sub" style="display:flex;justify-content:space-between;align-items:center;gap:8px">${S.showArch?"Archivées":"Analysées"}${arch?`<button class="btn sm ghost" id="tog-arch">${S.showArch?"Retour":`Archivées (${arch})`}</button>`:""}</h4>
     ${!S.showArch&&hist.length?`<p class="muted hint">Glisse une ligne sur le côté, ou touche ✓, pour l'archiver.</p>`:""}
     ${hist.length?`<div class="hist">${hist.map(s=>{const n=S.props.filter(p=>p.sourceId===s.id&&p.etat==="validee").length;const row=`<div class="hrow"><div>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.titre)}</a>`:esc(s.titre)}<div class="muted" style="font-size:12px">${esc(new Date(s.cree).toLocaleDateString("fr-FR"))} · ${n} ajouté${n>1?"s":""}</div></div><div class="acts">${S.showArch?`<button class="btn sm ghost" data-unarch="${esc(s.id)}">Restaurer</button>`:`<button class="tcheck" data-arch="${esc(s.id)}" aria-label="Archiver" title="OK, archiver">${CHECK}</button>`}</div></div>`;return S.showArch?row:swipeRow(row,s.id)}).join("")}</div>`:`<div class="empty" style="padding:16px">Aucune source ${S.showArch?"archivée":"pour l'instant"}.</div>`}
     ${histAll.length>hist.length?`<button class="btn sm ghost" id="hist-more" style="margin-top:8px">Voir les ${histAll.length-hist.length} autres</button>`:""}`;
  v.innerHTML=`<div class="head"><div><h1>Ajouter</h1><p>Garde tes sources ici, et valide les propositions déjà préparées : fiches et scénarios.</p></div></div>
  <div class="${wide?"two":""}">
   ${wide?`<div class="addl">${compose}</div>`:""}
   <div id="props-col">
     <div class="jobs" id="jobs">${jobsHTML()}</div>
     <div class="segs" role="tablist">${segs.map(([k,l,n])=>`<button role="tab" data-atab="${k}" aria-selected="${tab===k}">${l}${n?`<span class="n${k==="valider"?" hot":""}">${n}</span>`:""}</button>`).join("")}</div>
     <div class="apanel">${panel}</div>
   </div>
  </div>`;
  v.querySelectorAll("[data-atab]").forEach(b=>b.onclick=()=>{S.addTab=b.dataset.atab;renderAjouter()});
  v.querySelectorAll("details[data-grp]").forEach(x=>x.ontoggle=()=>{S.openGrp=S.openGrp||new Set([...v.querySelectorAll("details[data-grp][open]")].map(y=>y.dataset.grp));x.open?S.openGrp.add(x.dataset.grp):S.openGrp.delete(x.dataset.grp)});
  const hm=$("#hist-more"); if(hm) hm.onclick=()=>{S.histMore=true;renderAjouter()};
  const t=$("#c-texte"), l=$("#c-lien"), fi=$("#c-files"), drop=$("#drop");
  if(t){
  t.oninput=()=>d.texte=t.value; l.oninput=()=>d.lien=l.value;
  drop.onclick=()=>fi.click();
  fi.onchange=()=>{d.files.push(...fi.files);renderAjouter()};
  const card=t.closest(".compose");
  card.ondragover=e=>{e.preventDefault();card.classList.add("over")}; card.ondragleave=()=>card.classList.remove("over");
  card.ondrop=e=>{e.preventDefault();card.classList.remove("over");d.files.push(...e.dataTransfer.files);renderAjouter()};
  v.querySelectorAll("[data-rmf]").forEach(b=>b.onclick=()=>{d.files.splice(+b.dataset.rmf,1);renderAjouter()});
  t.onpaste=e=>{const imgs=[...(e.clipboardData?.files||[])].filter(f=>f.type.startsWith("image/"));if(imgs.length){e.preventDefault();d.files.push(...imgs);renderAjouter()}};
  $("#analyze").onclick=()=>analyze();
  }
  if(S.db&&$("#ideas")) bindIdeas(v);
  v.querySelectorAll("[data-accall]").forEach(b=>b.onclick=()=>{
    if(b.dataset.armed!=="1"){b.dataset.armed="1";b.textContent="Confirmer : tout valider";return}
    acceptAll(b.dataset.accall)});
  v.querySelectorAll("[data-rej]").forEach(b=>b.onclick=()=>rejectProp(b.dataset.rej));
  v.querySelectorAll("[data-rejall]").forEach(b=>b.onclick=async()=>{for(const p of S.props.filter(p=>p.sourceId===b.dataset.rejall&&p.etat==="en_attente"))await rejectProp(p.id,true);toast("Propositions rejetées")});
  v.querySelectorAll("[data-rev]").forEach(b=>b.onclick=()=>reviewProp(S.props.find(p=>p.id===b.dataset.rev)));
  v.querySelectorAll("[data-arch]").forEach(b=>b.onclick=()=>archiveSource(b.dataset.arch));
  v.querySelectorAll("[data-unarch]").forEach(b=>b.onclick=()=>archiveSource(b.dataset.unarch,false));
  const ta=$("#tog-arch"); if(ta) ta.onclick=()=>{S.showArch=!S.showArch;renderAjouter()};
  bindSwipes(v,id=>archiveSource(id));
}
function propTitle(p){const d=p.data||{};return p.type==="objection"?d.titre:p.type==="scenario"?(d.profil||"Scénario")+" : "+(d.description||""):p.type==="argument"?d.titre:p.type==="verset"?d.ref+(d.pourquoi?" · "+d.pourquoi:""):p.type==="citation"?"« "+(d.texte||"")+" » "+(d.auteur||""):""}
function cibleLabel(p){const e=etape(p.cible),o=objOf(p.cible);return e?`Étape ${e.ordre} · ${e.titre}`:o?o.titre:""}
async function markProp(id,etat){try{await S.db.doc("propositions/"+id).update({etat})}catch(err){writeErr(err)}}
async function rejectProp(id,quiet){await markProp(id,"rejetee");if(!quiet)toast("Proposition rejetée")}
function reviewProp(p){
  if(!p) return;
  const d=p.data||{};
  if(p.type==="objection"){const prev=objOf(p.cible);S.edit={kind:"obj",propId:p.id,sourceId:p.sourceId,id:prev?prev.id:undefined,draft:{...(prev||{}),...cleanObj(d),statut:"valide"}}}
  else if(p.type==="scenario") S.edit={kind:"scen",propId:p.id,etapeId:etape(p.cible)?p.cible:S.etapes[0]?.id,draft:cleanScen(d)};
  else S.edit={kind:"small",propId:p.id,type:p.type,cible:p.cible,draft:d};
  renderAjouter(); document.getElementById("defile").scrollTo({top:0});
}
function smallFormHTML(ed){
  const d=ed.draft||{}, t=ed.type;
  const objSel=`<label>Fiche concernée<select id="s-cible">${S.objections.map(o=>`<option value="${esc(o.id)}" ${o.id===ed.cible?"selected":""}>${esc(o.titre)}</option>`).join("")}</select></label>`;
  const anySel=`<label>Où l'ajouter ?<select id="s-cible"><optgroup label="Étapes du parcours">${S.etapes.map(e=>`<option value="${esc(e.id)}" ${e.id===ed.cible?"selected":""}>${e.ordre}. ${esc(e.titre)}</option>`).join("")}</optgroup><optgroup label="Objections">${S.objections.map(o=>`<option value="${esc(o.id)}" ${o.id===ed.cible?"selected":""}>${esc(o.titre)}</option>`).join("")}</optgroup></select></label>`;
  return `<div class="eyebrow">Proposition de l'IA</div><h2 style="font-size:26px;margin:6px 0 16px">${esc(TYPES_PROP[t])}</h2>
   <form class="form" id="small-form">
    ${t==="argument"?`${objSel}<label>Titre<input id="s-a" value="${esc(d.titre)}" required></label><label>Texte<textarea id="s-b" rows="6">${esc(d.texte)}</textarea></label>`:""}
    ${t==="verset"?`${anySel}<label>Référence<input id="s-a" value="${esc(d.ref)}" required></label><p class="muted" style="margin:0;font-size:13.5px">${esc(d.pourquoi||"")}</p><div class="refs">${refBtn(d.ref||"")}</div>`:""}
    ${t==="citation"?`${objSel}<label>Citation<textarea id="s-a" rows="4">${esc(d.texte)}</textarea></label><div class="row2"><label>Auteur<input id="s-b" value="${esc(d.auteur)}"></label><label>Source<input id="s-c" value="${esc(d.source)}"></label></div>`:""}
    <div class="actions"><button type="button" class="btn danger" id="rej">Rejeter</button><div style="display:flex;gap:8px"><button type="button" class="btn" id="cancel">Annuler</button><button class="btn primary">Valider et ajouter</button></div></div>
   </form>`;
}
function bindSmallForm(ed){
  const back=()=>{S.edit=null;render()};
  $("#cancel").onclick=back; $("#cancel-top").onclick=back; $("#rej").onclick=()=>rejectProp(ed.propId).then(back);
  $("#small-form").onsubmit=async ev=>{
    ev.preventDefault();
    const cible=$("#s-cible").value, a=$("#s-a").value.trim(), b=$("#s-b")?.value.trim()||"", c=$("#s-c")?.value.trim()||"";
    const e=etape(cible), o=objOf(cible);
    try{
      if(ed.type==="argument"&&o) await S.db.doc("objections/"+o.id).update({arguments:[...(o.arguments||[]),{titre:a,texte:b}]});
      else if(ed.type==="citation"&&o) await S.db.doc("objections/"+o.id).update({citations:[...(o.citations||[]),{texte:a,auteur:b,source:c}]});
      else if(ed.type==="verset"){const p=parseRef(a),ref=p?p.label:a;
        if(e) await S.db.doc("etapes/"+e.id).update({versets:[...new Set([...(e.versets||[]),ref])]});
        else if(o) await S.db.doc("objections/"+o.id).update({versets:[...new Set([...(o.versets||[]),ref])]});}
      else return toast("Choisis où l'ajouter.");
    }catch(err){return writeErr(err)}
    await markProp(ed.propId,"validee"); toast("Ajouté"); back();
  };
}

/* ---------- lecture des fichiers ---------- */
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("script"));document.head.appendChild(s)})}
async function pdfLib(){
  if(window.pdfjsLib) return window.pdfjsLib;
  const base="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  await loadScript(base+"pdf.min.js"); await loadScript(base+"pdf.worker.min.js");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.js";
  return window.pdfjsLib;
}
async function videoFrames(file,count){
  const url=URL.createObjectURL(file); const v=document.createElement("video"); v.muted=true; v.preload="auto"; v.src=url;
  try{
    await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error("video"));setTimeout(()=>rej(new Error("timeout")),15000)});
    const out=[]; const dur=v.duration||0;
    for(let i=0;i<count;i++){
      v.currentTime=dur*(i+.5)/count; await new Promise(r=>{v.onseeked=r;setTimeout(r,4000)});
      const cv=document.createElement("canvas"); const sc=Math.min(1,1280/(v.videoWidth||1280)); cv.width=(v.videoWidth||1280)*sc; cv.height=(v.videoHeight||720)*sc;
      cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height); out.push(await new Promise(r=>cv.toBlob(r,"image/jpeg",.8)));
    }
    return out;
  }finally{URL.revokeObjectURL(url)}
}
function isYouTube(u){return /(^|\.)youtube\.com|youtu\.be/i.test(u||"")}

async function readPdf(file,maxImgs){
  const lib=await pdfLib();
  const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  let text=""; const n=Math.min(doc.numPages,60);
  for(let i=1;i<=n;i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();text+=`\n[page ${i}]\n`+tc.items.map(x=>x.str).join(" ")}
  const imgs=[], scanned=text.replace(/\[page \d+\]|\s/g,"").length<200;
  if(scanned){ const k=Math.min(doc.numPages,maxImgs>0?maxImgs:8);
    for(let i=1;i<=k;i++){const pg=await doc.getPage(i);const vp=pg.getViewport({scale:1.6});
      const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
      imgs.push(await new Promise(r=>cv.toBlob(r,"image/jpeg",.85)))}
  }
  return {text:text.trim(),imgs,pages:doc.numPages,scanned};
}
/* Images : conversion en JPEG réduit (formats de téléphone, poids) */
async function toJpeg(file,max=1800){
  let src=null;
  try{src=await createImageBitmap(file)}catch{
    src=await new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{res(im)};im.onerror=()=>rej(new Error("image"));im.src=u});
  }
  const w=src.width||src.naturalWidth, h=src.height||src.naturalHeight, sc=Math.min(1,max/Math.max(w,h));
  const cv=document.createElement("canvas"); cv.width=Math.round(w*sc); cv.height=Math.round(h*sc);
  const cx=cv.getContext("2d"); cx.fillStyle="#fff"; cx.fillRect(0,0,cv.width,cv.height); cx.drawImage(src,0,0,cv.width,cv.height);
  return await new Promise(r=>cv.toBlob(r,"image/jpeg",.86));
}
/* Lecture du texte d'une image dans le navigateur (OCR), quand Claude ne peut pas recevoir d'images ici */
const TESS="https://cdn.jsdelivr.net/npm/";
async function ocr(blobs,onMsg){
  if(!window.Tesseract) await loadScript(TESS+"tesseract.js@5.1.1/dist/tesseract.min.js");
  const w=await window.Tesseract.createWorker("fra",1,{workerPath:TESS+"tesseract.js@5.1.1/dist/worker.min.js",corePath:TESS+"tesseract.js-core@5.1.1",langPath:TESS+"@tesseract.js-data/fra@1.0.0/4.0.0_best_int",
    logger:m=>{if(m.status&&onMsg)onMsg(m.status==="recognizing text"?"Lecture du texte de l'image…":"Préparation de la lecture du texte…",m.status==="recognizing text"?10+(m.progress||0)*20:8)}});
  const out=[]; try{for(const b of blobs){const r=await w.recognize(b);out.push((r.data.text||"").trim())}}finally{await w.terminate().catch(()=>{})}
  return out;
}
async function readDocx(file){
  if(!window.mammoth) await loadScript("https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js");
  const r=await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()}); return r.value||"";
}
const isText = f => /^text\//.test(f.type)||/\.(txt|md|csv|srt|vtt|json)$/i.test(f.name);
const isDocx = f => /\.docx$/i.test(f.name)||f.type==="application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/* ---------- tâches de Claude en parallèle ---------- */
/* Progression : lecture des fichiers 3-30 %, rédaction de Claude 30-95 % (estimée sur la longueur de sa réponse), enregistrement 97 %. */
const streamPct = (text,exp=6000) => 30+Math.min(1,(text||"").length/exp)*65;
function jobStart(titre){const j={id:uid("job"),titre,msg:"Claude travaille…",stream:"",pct:3};S.jobs.push(j);drawJobs();return j}
function jobUpd(j,msg,stream,pct){if(msg!=null)j.msg=msg;if(stream!=null)j.stream=stream;if(pct!=null)j.pct=Math.max(j.pct||0,Math.min(99,pct));
  const el=document.getElementById(j.id);if(el){el.querySelector("span.m").textContent=j.msg;el.querySelector("pre").textContent=j.stream||"";el.querySelector(".bar i").style.width=Math.round(j.pct)+"%";el.querySelector(".pct").textContent=Math.round(j.pct)+" %"}else drawJobs()}
function jobEnd(j,err){if(err){j.err=err;drawJobs();setTimeout(()=>{S.jobs=S.jobs.filter(x=>x!==j);drawJobs()},9000)}
  else{j.pct=100;j.msg="Terminé";const el=document.getElementById(j.id);if(el){el.querySelector(".bar i").style.width="100%";el.querySelector(".pct").textContent="100 %";el.querySelector("span.m").textContent="Terminé"}
    setTimeout(()=>{S.jobs=S.jobs.filter(x=>x!==j);drawJobs()},el?700:0)}}
function projetHTML(){
  return S.sources.filter(s=>s.statut==="en_attente"&&!s.archive).map(s=>{const pr=s.progression||{}, pct=Math.max(0,Math.min(100,+pr.pct||0));
    const vieux=pr.maj&&pct<100&&Date.now()-Date.parse(pr.maj)>20*60e3;
    const msg=pr.etape||"Gardée";
    return `<div class="job proj"><div class="row"><b>${esc(s.titre)}</b><span class="pct">${pct} %</span></div><div class="bar"><i style="width:${pct}%"></i></div><span class="m">${esc(msg)}</span></div>`}).join("")}
function jobsHTML(){return S.jobs.map(j=>`<div class="job ${j.err?"err":""}" id="${j.id}"><div class="row"><b>${esc(j.titre)}</b><span class="pct">${j.err?"":Math.round(j.pct||0)+" %"}</span></div>${j.err?"":`<div class="bar"><i style="width:${Math.round(j.pct||0)}%"></i></div>`}<span class="m">${esc(j.err||j.msg)}</span><pre>${esc(j.err?"":j.stream||"")}</pre></div>`).join("")+projetHTML()}
function drawJobs(){const b=$("#jobs");if(b)b.innerHTML=jobsHTML();const n=S.jobs.filter(j=>!j.err).length;document.querySelector('.tab[data-view="ajouter"]')?.classList.toggle("working",n>0)}

async function analyze(opt){
  const d=opt?{texte:opt.texte,lien:"",files:[]}:S.draft, texte=d.texte.trim(), lien=d.lien.trim(), files=[...d.files];
  if(!texte&&!files.length&&!lien) return toast("Ajoute un texte, un lien ou un fichier.");
  if(!S.db) return toast("La base n'est pas disponible ici.");
  const titre=opt?.titre||(files[0]?.name)||(lien?(isYouTube(lien)?"Vidéo YouTube":lien.replace(/^https?:\/\//,"").slice(0,60)):texte.slice(0,70)+(texte.length>70?"…":""));
  const sourceId=uid("src");
  if(!opt){S.draft={texte:"",lien:"",files:[]};renderAjouter()}
  // Sans IA dans cette vue, ou avec un lien seul : on garde la source pour Claude dans le projet.
  if(!S.sample||(!texte&&!files.length)){
    try{await S.db.doc("sources/"+sourceId).set({id:sourceId,titre,url:lien||null,texte:texte.slice(0,40000),fichiers:files.map(f=>f.name),cree:new Date().toISOString(),statut:"en_attente",par:"app"})}catch(err){return writeErr(err)}
    return toast("Source gardée.");
  }
  const job=jobStart(titre);
  try{
    const caps=S.caps?.images, maxImgs=caps?.maxCount||0, okType=t=>!caps||(caps.mediaTypes||[]).includes(t);
    const imgs=[], parts=[], skipped=[], toOcr=[];
    for(const f of files){
      if(f.type.startsWith("image/")||/\.(heic|heif|jpe?g|png|webp|gif)$/i.test(f.name)){
        let b=f; try{ if(!okType(f.type)||f.size>3.5e6) b=await toJpeg(f) }catch{}
        if(imgs.length<maxImgs) imgs.push(b); else toOcr.push({name:f.name,blob:b});
      }
      else if(f.type==="application/pdf"||/\.pdf$/i.test(f.name)){jobUpd(job,"Lecture du PDF "+f.name+"…",null,8);
        const r=await readPdf(f,Math.max(0,maxImgs-imgs.length));
        if(!r.scanned) parts.push(`--- PDF « ${f.name} » (${r.pages} pages) ---\n${r.text.slice(0,60000)}`);
        else if(maxImgs>imgs.length){imgs.push(...r.imgs.slice(0,maxImgs-imgs.length));parts.push(`--- PDF scanné « ${f.name} » : ${r.pages} pages, pages jointes en images ---`)}
        else r.imgs.forEach((b,i)=>toOcr.push({name:`${f.name}, page ${i+1}`,blob:b}))}
      else if(isDocx(f)){jobUpd(job,"Lecture du document "+f.name+"…",null,8);parts.push(`--- Document « ${f.name} » ---\n${(await readDocx(f)).slice(0,60000)}`)}
      else if(isText(f)){parts.push(`--- Fichier « ${f.name} » ---\n${(await f.text()).slice(0,60000)}`)}
      else if(f.type.startsWith("video/")){jobUpd(job,"Extraction d'images de la vidéo "+f.name+"…",null,8);
        try{const fr=await videoFrames(f,6);
          if(maxImgs>imgs.length){const k=Math.min(fr.length,maxImgs-imgs.length);imgs.push(...fr.slice(0,k));parts.push(`--- Vidéo « ${f.name} » : ${k} images extraites (le son n'est pas disponible) ---`)}
          else fr.forEach((b,i)=>toOcr.push({name:`${f.name}, image ${i+1}`,blob:b}))}
        catch{skipped.push(f.name)}}
      else skipped.push(f.name);
    }
    if(toOcr.length){
      try{const txts=await ocr(toOcr.map(x=>x.blob),(m,pc)=>jobUpd(job,m,null,pc));
        toOcr.forEach((x,i)=>{const t=txts[i]||"";if(t.replace(/\s/g,"").length>8)parts.push(`--- Texte lu dans l'image « ${x.name} » (lecture automatique, peut contenir des erreurs) ---\n${t}`);else skipped.push(x.name+" (aucun texte lisible)")})}
      catch{toOcr.forEach(x=>skipped.push(x.name))}
      if(!parts.length&&!texte&&!imgs.length){jobEnd(job,"Je n'ai pas pu lire le texte de l'image ici. Colle le texte ou envoie une capture plus nette.");return}
    }
    jobUpd(job,"Claude lit et rédige ses propositions…",null,30);
    const catalogue=`Étapes du parcours (id : titre — vérité) :\n${S.etapes.map(e=>`${e.id} : ${e.titre} — ${e.verite}`).join("\n")}\n\nObjections déjà dans la banque (id : titre) :\n${S.objections.map(o=>`${o.id} : ${o.titre}`).join("\n")}\n\nProfils de scénarios : ton = ouvert | indifferent | ferme ; type = religieux | paien.`;
    const prompt=`${RULES}

Ta tâche : l'évangéliste t'envoie un contenu (texte libre, dictée, transcription de vidéo, capture d'écran, photo, PDF, document…). Repère tout ce qui peut enrichir son application, et propose des éléments structurés qu'il validera.
Types possibles :
- "objection" : une nouvelle objection absente de la banque (data au format ${objSchemaTxt()}). Si l'objection existe déjà, propose plutôt des "argument", "verset" ou "citation" ciblant sa fiche.
- "scenario" : un scénario pour une étape du parcours (cible = id de l'étape ; data au format ${scenSchemaTxt()}).
- "argument" : un argument à ajouter à une fiche existante (cible = id de l'objection ; data = {"titre","texte"}).
- "verset" : un verset utile (cible = id d'étape ou d'objection ; data = {"ref","pourquoi"}).
- "citation" : une citation vraiment présente dans le contenu (cible = id de l'objection ; data = {"texte","auteur","source","url"}), avec le minutage si c'est une vidéo.
Chaque source que tu mentionnes doit être accompagnée de sa citation exacte (champ "extrait" dans sources). Ne propose que ce que le contenu apporte réellement ; 1 à 8 propositions, sans doublon avec l'existant. Si le contenu est une idée brève de l'évangéliste, structure-la complètement.

${catalogue}

Contenu envoyé :
${lien?`Lien : ${lien}\n`:""}${texte?`Texte :\n${texte.slice(0,60000)}\n`:""}${parts.join("\n\n")}${imgs.length?`\n${imgs.length} image(s) jointe(s) : lis-les attentivement (texte, versets, arguments).`:""}

Réponds uniquement en JSON : {"titre":"titre court de la source","resume":"en une ou deux phrases, ce que tu as compris","propositions":[{"type":"…","cible":"… ou null","raison":"pourquoi c'est utile, en une phrase","data":{…}}]}`;
    const out=await S.sample.json(prompt,{images:imgs.length?imgs:undefined,modelTier:"default",onText:({text})=>jobUpd(job,null,text.slice(-300),streamPct(text))});
    const props=(Array.isArray(out?.propositions)?out.propositions:[]).filter(p=>p&&TYPES_PROP[p.type]&&p.data&&typeof p.data==="object").slice(0,12);
    jobUpd(job,"Enregistrement des propositions…",null,97);
    await S.db.doc("sources/"+sourceId).set({id:sourceId,titre:String(opt?.titre||out?.titre||titre).slice(0,140),url:lien||null,resume:String(out?.resume||""),texte:texte.slice(0,40000),fichiers:files.map(f=>f.name),cree:new Date().toISOString(),statut:"analysee",par:"app"});
    for(const p of props){const id=uid("prop");await S.db.doc("propositions/"+id).set({id,sourceId,type:p.type,cible:p.cible||null,raison:String(p.raison||""),data:p.data,etat:"en_attente",cree:new Date().toISOString()})}
    if(opt?.after) await opt.after();
    jobEnd(job);
    toast(props.length?`« ${titre.slice(0,40)} » : ${props.length} proposition${props.length>1?"s":""} à valider`:`« ${titre.slice(0,40)} » : rien d'utile trouvé.`);
    if(skipped.length) setTimeout(()=>toast("Non analysé : "+skipped.join(", ")),3000);
  }catch(err){
    jobEnd(job,err?.message==="script"?"Un lecteur de fichier n'a pas pu se charger. Réessaie.":aiErr(err));
  }
}

/* ================= Entraînement ================= */
const REVIEW_DAYS = 21, DAY = 864e5;
const CHECK = `<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const trainOf = key => S.trains.find(t=>t.id===key);
function trainState(key){
  const t=trainOf(key); if(!t?.dernier) return {st:"new"};
  const days=Math.floor((Date.now()-Date.parse(t.dernier))/DAY), left=REVIEW_DAYS-days;
  return left<=0?{st:"due",t,days}:{st:"ok",t,days,left};
}
function trainItems(){
  const steps=S.etapes.map(e=>({key:"etape-"+e.id,kind:"etape",id:e.id,group:"parcours",c:phaseColor(e),
    titre:`${e.ordre}. ${e.titre}`,sub:`${(e.scenarios||[]).length} scénarios · ${objectionsForStep(e.id).length} objections liées`}));
  const cats=Object.keys(CATS);
  const objs=[...S.objections].sort((a,b)=>cats.indexOf(a.categorie)-cats.indexOf(b.categorie)||String(a.titre).localeCompare(String(b.titre),"fr"))
    .map(o=>({key:"obj-"+o.id,kind:"obj",id:o.id,group:o.categorie,c:({islam:"var(--p5)",catholicisme:"var(--p1)",idees:"var(--p2)",questions:"var(--p4)"})[o.categorie]||"var(--accent)",titre:o.titre,sub:o.resume}));
  return [...steps,...objs];
}
const dueCount = () => trainItems().filter(i=>trainState(i.key).st==="due").length;
const ago = d => d<=0?"aujourd'hui":d===1?"hier":`il y a ${d} jours`;
function stateLabel(s){return s.st==="new"?"Pas encore entraîné":s.st==="due"?`À revoir : dernier entraînement ${ago(s.days)}`:`Entraîné ${ago(s.days)} · à revoir dans ${s.left} jour${s.left>1?"s":""}`}
async function markTrained(key){
  if(!S.db) return toast("La base n'est pas disponible ici.");
  const t=trainOf(key), now=new Date().toISOString();
  try{await S.db.doc("entrainement/"+key).set({id:key,dernier:now,fois:(t?.fois||0)+1,historique:[...(t?.historique||[]),now].slice(-30)})}catch(err){return writeErr(err)}
  toast("Bravo ! Je te le reproposerai dans 3 semaines.");
}
async function undoTrained(key){
  const t=trainOf(key); if(!t) return;
  const h=(t.historique||[]).slice(0,-1);
  try{ if(h.length) await S.db.doc("entrainement/"+key).set({...t,dernier:h[h.length-1],fois:Math.max(0,(t.fois||1)-1),historique:h});
       else await S.db.doc("entrainement/"+key).delete(); toast("Annulé") }catch(err){writeErr(err)}
}
function trainedHTML(key){
  const s=trainState(key), today=s.st==="ok"&&s.days===0;
  return `<div class="trained st-${s.st}"><span>${esc(stateLabel(s))}</span><div class="acts">
    ${today?`<button class="btn sm ghost" data-untrain="${esc(key)}">Annuler</button>`
           :`<button class="btn sm ${s.st==="ok"?"":"primary"}" data-trained="${esc(key)}">${CHECK}Je me sens entraîné</button>`}</div></div>`;
}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-trained]"); if(a){e.preventDefault();markTrained(a.dataset.trained);return}
  const u=e.target.closest("[data-untrain]"); if(u){e.preventDefault();undoTrained(u.dataset.untrain)}
});
function openTrainItem(it){
  if(it.kind==="etape") go("parcours",{stepId:it.id,train:true,objId:null});
  else go("objections",{objId:it.id,train:true});
}
function renderEntrainement(){
  const v=$("#v-entrainement");
  if(!S.loaded.etapes){v.innerHTML=`<div class="loading">${unavailable()}</div>`;return}
  const items=trainItems().map(i=>({...i,s:trainState(i.key)}));
  const n={ok:0,due:0,new:0}; items.forEach(i=>n[i.s.st]++);
  const tot=items.length||1, f=S.tfilter||"tout";
  const order=[...items.filter(i=>i.s.st==="due").sort((a,b)=>b.s.days-a.s.days),...items.filter(i=>i.s.st==="new")];
  const today=order.slice(0,3);
  const nextUp=items.filter(i=>i.s.st==="ok").sort((a,b)=>a.s.left-b.s.left)[0];
  const groups=[["parcours","Le parcours de l'Évangile"],...Object.entries(CATS)];
  const shown=i=>f==="tout"||i.s.st===f;
  const row=i=>`<div class="trow st-${i.s.st}"><span class="sd"></span><div style="min-width:0"><b>${esc(i.titre)}</b><small>${esc(stateLabel(i.s))}</small></div>
     <div class="acts"><button class="btn sm" data-topen="${esc(i.key)}">S'entraîner</button>${i.s.st==="ok"&&i.s.days===0
       ?`<button class="tcheck on" data-untrain="${esc(i.key)}" aria-label="Annuler : entraîné aujourd'hui" title="Entraîné aujourd'hui">${CHECK}</button>`
       :`<button class="tcheck" data-trained="${esc(i.key)}" aria-label="Je me sens entraîné" title="Je me sens entraîné">${CHECK}</button>`}</div></div>`;
  v.innerHTML=`<div class="head"><div><h1>Mode entraînement</h1><p>Entraîne-toi étape par étape et fiche par fiche. Quand tu te sens prêt, coche « Je me sens entraîné » : je te le reproposerai dans 3 semaines.</p></div></div>
   <div class="tstats">
     <div class="tstat tprog"><span>Ta progression</span><b>${Math.round(n.ok/tot*100)} %</b><div class="bar"><i class="b-ok" style="width:${n.ok/tot*100}%"></i><i class="b-due" style="width:${n.due/tot*100}%"></i></div></div>
     <button class="tstat ok" data-tf="ok" aria-pressed="${f==="ok"}"><b>${n.ok}</b><span>À jour</span></button>
     <button class="tstat due" data-tf="due" aria-pressed="${f==="due"}"><b>${n.due}</b><span>À revoir</span></button>
     <button class="tstat" data-tf="new" aria-pressed="${f==="new"}"><b>${n.new}</b><span>Pas commencés</span></button>
   </div>
   ${goalHTML()}
   <h3 style="font-size:23px;margin-bottom:10px">Aujourd'hui</h3>
   ${today.length?`<div class="today">${today.map(i=>`<div class="tcard" style="--c:${i.c}"><span class="pill ${i.s.st==="due"?"rev":""}" style="justify-self:start">${i.s.st==="due"?"À revoir":"Nouveau"}</span><h3>${esc(i.titre)}</h3><p>${esc(i.sub||"")}</p>
      <div class="acts"><button class="btn sm primary" data-topen="${esc(i.key)}">S'entraîner</button>${S.sample?`<button class="btn sm" data-tsim="${esc(i.key)}">${SPARK}Simuler avec Claude</button>`:""}</div></div>`).join("")}</div>`
     :`<div class="empty" style="margin-bottom:26px">Tout est à jour. ${nextUp?`Prochaine révision : ${esc(nextUp.titre)}, dans ${nextUp.s.left} jour${nextUp.s.left>1?"s":""}.`:""}</div>`}
   ${f!=="tout"?`<div style="margin-bottom:12px"><button class="chip" data-tf="tout">Tout afficher</button></div>`:""}
   ${groups.map(([g,lbl])=>{const all=items.filter(i=>i.group===g), list=all.filter(shown); if(!list.length) return "";
     return `<div class="tgroup"><h3>${esc(lbl)}<span>${all.filter(i=>i.s.st==="ok").length}/${all.length}</span></h3>${list.map(row).join("")}</div>`}).join("")}`;
  const byKey=k=>items.find(i=>i.key===k);
  v.querySelectorAll("[data-topen]").forEach(b=>b.onclick=()=>openTrainItem(byKey(b.dataset.topen)));
  v.querySelectorAll("[data-tsim]").forEach(b=>b.onclick=()=>{const i=byKey(b.dataset.tsim);if(i.kind==="obj")openSim({kind:"obj",o:objOf(i.id)});else{const e=etape(i.id);openSim({kind:"etape",e,sc:pickScen(e).sc})}});
  v.querySelectorAll("[data-tf]").forEach(b=>b.onclick=()=>{S.tfilter=(S.tfilter===b.dataset.tf?"tout":b.dataset.tf);renderEntrainement()});
  const gn=$("#goal-n"); if(gn) gn.onchange=()=>setGoal(+gn.value);
}

/* ---------- simulation avec Claude ---------- */
function firstLui(script){const l=parseScript(script||"").find(x=>x.r==="lui");return l?l.t:""}
function openSim(ctx){
  if(!S.sample) return toast("La simulation avec Claude n'est pas disponible ici.");
  const ov=$("#overlay"), inn=$("#overlay-inner"), o=ctx.o, e=ctx.e, sc=ctx.sc;
  if(ctx.kind==="etape"&&!sc) return toast("Cette étape n'a pas encore de scénario.");
  const key=ctx.kind==="obj"?"obj-"+o.id:"etape-"+e.id;
  const label=ctx.kind==="obj"?o.titre:`Étape ${e.ordre} · ${e.titre} · ${scenLabel(sc)}`;
  const persona=ctx.kind==="obj"
    ?`Tu joues une personne qui avance cette objection : ${o.titre}. Ce qu'elle pense vraiment : ${o.resume} Catégorie : ${CATS[o.categorie]||o.categorie}. Elle connaît les arguments habituels de son camp et les utilise.`
    :`Tu joues cette personne : ${scenLabel(sc)}. ${sc.description} L'évangéliste travaille l'étape « ${e.titre} » (${e.verite}). Il veut t'amener à conclure toi-même : ${sc.objectif}`;
  const ref=ctx.kind==="obj"
    ?`Réponse de référence : ${o.reponseCourte}\nQuestions conseillées : ${(o.methode||[]).join(" / ")}\nPont vers l'Évangile : ${o.pont||""}`
    :`Objectif : ${sc.objectif}\nScript de référence :\n${sc.script}\nSi la personne esquive : ${sc.esquive||""}`;
  const msgs=ctx.kind==="obj"?[{r:"lui",t:String(o.titre||"").replace(/[«»]/g,"").trim()}]:[{r:"note",t:`${scenLabel(sc)} : ${sc.description} À toi de commencer : pose ta première question.`}];
  let coach=store.get("coach",true), busy=false, ctrl=null, evalRes=null, draft="";
  let lvl=store.get("simLvl","reel"), lang=store.get("simLang","fr"), voice=store.get("simVoice",true);
  const L=()=>SIM_LANGS[lang]||SIM_LANGS.fr;
  const speak=t=>{try{if(!voice||!window.speechSynthesis||!t)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=L()[1];
    const vs=speechSynthesis.getVoices(),v=vs.find(x=>x.lang===u.lang)||vs.find(x=>x.lang.slice(0,2)===u.lang.slice(0,2));if(v)u.voice=v;speechSynthesis.speak(u)}catch{}};
  const stopVoice=()=>{try{window.speechSynthesis?.cancel()}catch{}};
  const convo=()=>msgs.filter(m=>m.r!=="note").map(m=>(m.r==="lui"?"Personne : ":"Évangéliste : ")+m.t).join("\n");
  const draw=()=>{
    inn.innerHTML=`<div class="sim"><div class="ov-top"><div style="min-width:0"><div class="eyebrow">Simulation avec Claude</div><b style="font-family:var(--f-display);font-size:21px;display:block">${esc(label)}</b></div>
      <div style="display:flex;gap:8px;flex:none"><button class="btn sm" id="sim-eval" ${busy||msgs.filter(m=>m.r==="moi").length<1?"disabled":""}>Évaluer</button><button class="btn sm" id="ov-close">Fermer</button></div></div>
      <div class="simset">
        <label>Niveau<select id="sim-lvl">${Object.entries(SIM_LVL).map(([k,v])=>`<option value="${k}" ${lvl===k?"selected":""}>${v[0]}</option>`).join("")}</select></label>
        <label>Langue<select id="sim-lang">${Object.entries(SIM_LANGS).map(([k,v])=>`<option value="${k}" ${lang===k?"selected":""}>${v[0]}</option>`).join("")}</select></label>
        <label>Voix<select id="sim-voice"><option value="1" ${voice?"selected":""}>À voix haute</option><option value="0" ${voice?"":"selected"}>Muette</option></select></label>
      </div>
      <p class="muted" style="margin:0 0 10px;font-size:13.5px">Claude joue la personne. Réponds comme dans la vraie vie, avec des questions plutôt qu'un discours. Quand tu as fini, touche « Évaluer ».</p>
      <div class="dialog">${msgs.map((m,i)=>`<div class="line ${m.r}"><span class="who">${m.r==="lui"?`La personne${window.speechSynthesis?`<button class="say" data-say="${i}" aria-label="Écouter">▶ Écouter</button>`:""}`:m.r==="moi"?"Toi":"Coach"}</span><span class="tx">${esc(m.t)}${m.tr?`<span class="trad">${esc(m.tr)}</span>`:""}</span></div>`).join("")}
        ${busy&&!evalRes?`<div class="line lui"><span class="who">La personne</span><span class="tx"><span class="spin"></span></span></div>`:""}</div>
      ${evalRes?evalHTML(evalRes):""}
      ${evalRes?"":`<form class="simbox" id="sim-form"><textarea id="sim-in" placeholder="${lang==="fr"?"Ta réponse ou ta question… (micro du clavier pour dicter)":`Réponds en ${esc(L()[0])}… (micro du clavier, dans cette langue)`}">${esc(draft)}</textarea>
        <div class="row"><label class="switch"><input type="checkbox" id="sim-coach" ${coach?"checked":""}> Conseils du coach</label><button class="btn primary" ${busy?"disabled":""}>Envoyer</button></div></form>`}</div>`;
    $("#ov-close").onclick=()=>{ctrl?.abort();stopVoice();closeOv()};
    $("#sim-lvl").onchange=ev3=>{lvl=ev3.target.value;store.set("simLvl",lvl);draw()};
    $("#sim-lang").onchange=ev3=>{lang=ev3.target.value;store.set("simLang",lang);draw()};
    $("#sim-voice").onchange=ev3=>{voice=ev3.target.value==="1";store.set("simVoice",voice);if(!voice)stopVoice();draw()};
    inn.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{const was=voice;voice=true;speak(msgs[+b.dataset.say]?.t);voice=was});
    const ev=$("#sim-eval"); if(ev) ev.onclick=evaluate;
    const inp=$("#sim-in"); if(inp){inp.oninput=()=>draft=inp.value;inp.onkeydown=k=>{if(k.key==="Enter"&&(k.metaKey||k.ctrlKey)){k.preventDefault();send()}}}
    const cc=$("#sim-coach"); if(cc) cc.onchange=()=>{coach=cc.checked;store.set("coach",coach)};
    const f=$("#sim-form"); if(f) f.onsubmit=ev2=>{ev2.preventDefault();send()};
    const again=$("#sim-again"); if(again) again.onclick=()=>{msgs.splice(1);evalRes=null;draw()};
    inn.querySelector(".dialog").lastElementChild?.scrollIntoView({block:"nearest"});
  };
  const send=async()=>{
    const t=draft.trim(); if(!t||busy) return;
    msgs.push({r:"moi",t}); draft=""; busy=true; draw();
    ctrl=new AbortController();
    try{
      const out=await S.sample.json(`Tu es le partenaire d'entraînement d'un évangéliste chrétien évangélique francophone. ${persona}
${SIM_LVL[lvl]?.[1]||""}
${lang==="fr"?"":`LANGUE : l'évangéliste s'entraîne à évangéliser en ${L()[0]}. Ta réplique est UNIQUEMENT en ${L()[0]}, naturelle, niveau courant ; ajoute sa traduction française dans "traduction". Le conseil reste en français et, si l'évangéliste a fait une faute de langue, corrige-la d'abord.`}
Règles de ton rôle : reste dans ton personnage du début à la fin, ne joue jamais l'évangéliste. Parle ${lang==="fr"?"en français courant":"dans la langue demandée"}, 1 à 3 phrases. Réagis de façon réaliste selon ton ouverture. Utilise les vraies objections que ce profil ferait. Si l'évangéliste pose de bonnes questions et donne des raisons solides, reconnais-le progressivement, sans céder trop vite. S'il fait un long discours ou devient agressif, décroche ou esquive. Ne cite jamais un verset ou une source inexistante.

Conversation jusqu'ici :
${convo()}

Réponds uniquement en JSON : {"reponse":"ta prochaine réplique, dans ton rôle"${lang==="fr"?"":',"traduction":"la même réplique en français"'},"conseil":"un conseil d'une phrase pour l'évangéliste sur sa dernière réplique : ce qui est bien, ou la question qu'il aurait pu poser"}`,{signal:ctrl.signal});
      msgs.push({r:"lui",t:String(out?.reponse||"…"),...(lang!=="fr"&&out?.traduction?{tr:String(out.traduction)}:{})}); speak(String(out?.reponse||""));
      if(coach&&out?.conseil) msgs.push({r:"note",t:String(out.conseil)});
    }catch(err){ if(err?.code==="cancelled") return; msgs.pop(); draft=t; toast(aiErr(err)) }
    busy=false; draw(); $("#sim-in")?.focus();
  };
  const evaluate=async()=>{
    if(busy) return; busy=true; draw();
    ctrl=new AbortController();
    try{
      const out=await S.sample.json(`Tu es un formateur en évangélisation (théologie évangélique : salut par grâce par la foi seule, Jésus mort et ressuscité). Évalue la conversation d'entraînement ci-dessous. Critères : l'évangéliste pose-t-il des questions qui amènent la personne à conclure elle-même, plutôt que des monologues ? Ses arguments et versets sont-ils justes ? Est-il doux et respectueux (1 Pierre 3:15) ? Amène-t-il vers l'Évangile ?
Contexte : ${persona}
Niveau de difficulté joué : ${SIM_LVL[lvl]?.[0]||"Réaliste"}.${lang==="fr"?"":` La conversation était en ${L()[0]} : évalue aussi la langue de l'évangéliste (1 ou 2 fautes corrigées dans « À travailler »).`}
${ref}

Conversation :
${convo()}

Réponds uniquement en JSON : {"note":1 à 5,"bilan":"deux phrases, en tutoyant","pointsForts":["…"],"aAmeliorer":["… (concret)"],"questionCle":"la meilleure question à poser la prochaine fois"}`,{signal:ctrl.signal});
      evalRes=out&&typeof out==="object"?out:null; if(!evalRes) throw {code:"invalid_json"};
    }catch(err){ if(err?.code==="cancelled") return; toast(aiErr(err)) }
    busy=false; draw();
  };
  const evalHTML=r=>`<div class="card evalc" style="margin-top:6px"><div class="eyebrow">Bilan du coach</div>
    <div style="display:flex;gap:14px;align-items:center"><span class="score">${Math.max(1,Math.min(5,+r.note||0))}/5</span><p style="margin:0">${esc(r.bilan||"")}</p></div>
    ${(r.pointsForts||[]).length?`<div><h4 style="margin:0 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--ok)">Points forts</h4><ul>${r.pointsForts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
    ${(r.aAmeliorer||[]).length?`<div><h4 style="margin:0 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--warn)">À travailler</h4><ul>${r.aAmeliorer.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
    ${r.questionCle?`<div class="extra"><h4>La question à retenir</h4><p>${esc(r.questionCle)}</p></div>`:""}
    ${trainedHTML(key)}
    <div class="toolrow" style="margin-top:0"><button class="btn" id="sim-again">Recommencer</button></div></div>`;
  S.simRedraw=()=>{if(evalRes)draw()};
  draw(); ov.hidden=false; document.body.style.overflow="hidden";
}

/* ================= Idées et zones à revoir ================= */
function zones(){
  const out=[], done=S.metaDoc("revues")?.faits||{}, fresh=k=>!done[k]||(Date.now()-Date.parse(done[k]))>30*DAY;
  S.objections.filter(o=>o.statut!=="valide").forEach(o=>out.push({k:"rev-"+o.id,t:`Relire et valider la fiche ${o.titre}`,p:"Elle est marquée « à réviser ».",open:{obj:o.id}}));
  S.objections.filter(o=>!(o.sources||[]).length).forEach(o=>out.push({k:"src-"+o.id,t:`Ajouter des sources à ${o.titre}`,p:"Cette fiche n'a encore aucune source.",open:{obj:o.id},idea:`Approfondis la fiche « ${o.titre} » (id ${o.id}) : ajoute des arguments et des sources vérifiables.`}));
  S.etapes.forEach(e=>{const miss=missingScens(e);
    if(miss.length) out.push({k:"scen-"+e.id+"-"+miss.length,t:`Étape ${e.ordre} : il manque ${miss.length} profil${miss.length>1?"s":""}`,p:miss.slice(0,6).join(", ")+(miss.length>6?"…":""),open:{step:e.id},idea:`Écris les scénarios manquants de l'étape « ${e.titre} » (id ${e.id}) pour les profils : ${miss.join(", ")}.`})});
  const d=dueCount(); if(d) out.push({k:"train-"+new Date().toISOString().slice(0,10),t:`${d} élément${d>1?"s":""} à réviser en entraînement`,p:"Trois semaines sont passées depuis ton dernier entraînement.",open:{train:1}});
  const old=S.props.filter(p=>p.etat==="en_attente"&&p.cree&&Date.now()-Date.parse(p.cree)>7*DAY).length;
  if(old) out.push({k:"old-"+old,t:`${old} proposition${old>1?"s":""} attend${old>1?"ent":""} depuis plus d'une semaine`,p:"Valide-les ou rejette-les pour garder la liste propre.",open:{props:1}});
  const an=S.metaDoc("analyse"); (an?.points||[]).filter(p=>!(an.faits||[]).includes(p.id)).forEach(p=>out.unshift({k:"an-"+p.id,t:p.titre,p:p.pourquoi,open:objOf(p.cible)?{obj:p.cible}:etape(p.cible)?{step:p.cible}:{props:1},idea:p.consigne||p.titre,pt:p.id}));
  return out.filter(z=>fresh(z.k));
}
async function markZone(k){
  if(k.startsWith("an-")){const an=S.metaDoc("analyse");try{await S.db.doc("meta/analyse").update({faits:[...(an.faits||[]),k.slice(3)]});toast("C'est noté")}catch(err){writeErr(err)}return}
  const r=S.metaDoc("revues")||{};
  try{await S.db.doc("meta/revues").set({id:"revues",faits:{...(r.faits||{}),[k]:new Date().toISOString()}});toast("C'est noté")}catch(err){writeErr(err)}
}
function openZone(z){
  if(z.open.obj) go("objections",{objId:z.open.obj});
  else if(z.open.step) go("parcours",{stepId:z.open.step});
  else if(z.open.train) go("entrainement",{});
  else if(z.open.props){S.addTab="valider";go("ajouter",{})}
}
const IDEA_T={nouvelle:"Nouvelle fiche",enrichir:"À approfondir",scenario:"Scénario",reviser:"À réviser"};
function ideasHTML(){
  const sg=S.metaDoc("suggestions"), items=(sg?.idees||[]).filter(i=>!(sg.faits||[]).includes(i.id));
  const stale=!sg?.date||Date.now()-Date.parse(sg.date)>7*DAY, z=zones();
  return `<section class="ideas" id="ideas"><header><div><div class="eyebrow">Claude te propose</div><h3>Idées pour enrichir ta banque</h3>
      <p class="muted" style="margin:4px 0 0;font-size:13.5px">${sg?.date?`Dernières idées : ${esc(new Date(sg.date).toLocaleDateString("fr-FR"))}${sg.auteur==="routine"?" (recherche hebdomadaire)":""}.`:"Les idées de Claude apparaîtront ici."}${stale?" Il est temps d'en demander de nouvelles.":""}</p></div>
      ${S.sample?`<button class="btn sm ${stale?"primary":""}" id="ask-ideas" ${""}>${SPARK}${sg?"Nouvelles idées":"Demander des idées"}</button>`:""}</header>
    <div class="cols"><div><h4>Idées de Claude</h4>${items.length?items.map(i=>`<div class="idea"><div><span class="tp">${esc(IDEA_T[i.type]||"Idée")}</span><b>${esc(i.titre)}</b><p>${esc(i.pourquoi||"")}</p></div>
        <div class="acts"><button class="btn sm ghost" data-idea-no="${esc(i.id)}">Ignorer</button>${i.type==="reviser"?`<button class="btn sm primary" data-idea-open="${esc(i.id)}">Ouvrir</button>`:S.sample?`<button class="btn sm primary" data-idea-go="${esc(i.id)}" ${""}>Préparer</button>`:""}</div></div>`).join("")
        :`<div class="empty" style="padding:16px">${sg?"Toutes les idées ont été traitées.":"Pas encore d'idées."}${S.sample?" Touche « "+(sg?"Nouvelles idées":"Demander des idées")+" ».":""}</div>`}</div>
      <div><h4 style="display:flex;justify-content:space-between;align-items:center;gap:8px">Zones à revoir et améliorations${S.sample?`<button class="btn sm ghost" id="run-an">${SPARK}Analyser l'app</button>`:""}</h4>${S.metaDoc("analyse")?.date?`<p class="muted" style="font-size:12px;margin:-4px 0 8px">Dernière analyse de Claude : ${esc(new Date(S.metaDoc("analyse").date).toLocaleDateString("fr-FR"))}. Une nouvelle toutes les 2 semaines.</p>`:""}${z.length?z.slice(0,8).map(x=>`<div class="idea"><div><b>${esc(x.t)}</b><p>${esc(x.p)}</p></div><div class="acts">
        <button class="btn sm" data-zone-open="${esc(x.k)}">Ouvrir</button>${x.idea&&S.sample?`<button class="btn sm" data-zone-ai="${esc(x.k)}" ${""}>${SPARK}Claude</button>`:""}<button class="tcheck" data-zone-ok="${esc(x.k)}" aria-label="C'est revu" title="C'est revu">${CHECK}</button></div></div>`).join("")
        +(z.length>8?`<p class="muted" style="font-size:12.5px;margin:4px 0 0">Et ${z.length-8} autre${z.length-8>1?"s":""}.</p>`:"")
        :`<div class="empty" style="padding:16px">Rien à revoir. Tout est propre.</div>`}</div></div></section>`;
}
function bindIdeas(v){
  const sg=S.metaDoc("suggestions"), z=zones();
  const ask=$("#ask-ideas"); if(ask) ask.onclick=askIdeas;
  const idea=id=>(sg?.idees||[]).find(i=>i.id===id);
  const doneIdea=async id=>{try{await S.db.doc("meta/suggestions").update({faits:[...(sg.faits||[]),id]})}catch(err){writeErr(err)}};
  v.querySelectorAll("[data-idea-no]").forEach(b=>b.onclick=()=>doneIdea(b.dataset.ideaNo));
  v.querySelectorAll("[data-idea-open]").forEach(b=>b.onclick=()=>{const i=idea(b.dataset.ideaOpen);doneIdea(i.id);if(objOf(i.cible))go("objections",{objId:i.cible});else if(etape(i.cible))go("parcours",{stepId:i.cible});});
  v.querySelectorAll("[data-idea-go]").forEach(b=>b.onclick=async()=>{const i=idea(b.dataset.ideaGo);
    await analyze({texte:`Demande de l'évangéliste : ${i.consigne||i.titre}${i.cible?` (cible : ${i.cible})`:""}. Prépare un contenu complet, profond et sourcé.`,titre:"Idée de Claude : "+i.titre,after:()=>doneIdea(i.id)})});
  v.querySelectorAll("[data-zone-ok]").forEach(b=>b.onclick=()=>markZone(b.dataset.zoneOk));
  const ra=$("#run-an"); if(ra) ra.onclick=runAnalyse;
  v.querySelectorAll("[data-zone-open]").forEach(b=>b.onclick=()=>openZone(z.find(x=>x.k===b.dataset.zoneOpen)));
  v.querySelectorAll("[data-zone-ai]").forEach(b=>b.onclick=()=>{const x=z.find(y=>y.k===b.dataset.zoneAi);analyze({texte:"Demande de l'évangéliste : "+x.idea,titre:"Claude : "+x.t})});
}
async function askIdeas(){
  if(!S.sample||!S.db) return;
  const job=jobStart("Idées pour ta banque");
  const sg=S.metaDoc("suggestions");
  const etat=`Étapes (id · titre · profils présents) :\n${S.etapes.map(e=>`${e.id} · ${e.titre} · ${scenSummary(e)||"aucun"}`).join("\n")}\n\nObjections (id · catégorie · titre · arguments · sources · statut) :\n${S.objections.map(o=>`${o.id} · ${o.categorie} · ${o.titre} · ${(o.arguments||[]).length} arg. · ${(o.sources||[]).length} src. · ${o.statut}`).join("\n")}`;
  try{
    const out=await S.sample.json(`${RULES}

Tu es le coéquipier de l'évangéliste et tu veux rendre son application d'évangélisation vraiment puissante. Voici l'état de sa banque :
${etat}

Idées déjà proposées récemment (ne les répète pas) : ${((sg?.idees)||[]).map(i=>i.titre).join(" ; ")||"aucune"}

Propose 5 idées concrètes et variées : des objections fréquentes qui manquent (islam, catholicisme, idées fausses, questions courantes, en pensant à ce qu'on entend vraiment dans la rue en France), des fiches à approfondir (arguments, sources historiques ou textuelles), des scénarios à compléter, une zone à réviser.
Réponds uniquement en JSON : {"idees":[{"type":"nouvelle|enrichir|scenario|reviser","titre":"court","pourquoi":"une phrase","cible":"id existant ou null","consigne":"ce que Claude devra préparer, en une ou deux phrases précises"}]}`,{onText:({text})=>jobUpd(job,null,text.slice(-300),streamPct(text))});
    const idees=(Array.isArray(out?.idees)?out.idees:[]).filter(i=>i&&i.titre).slice(0,8).map(i=>({id:uid("idee"),type:IDEA_T[i.type]?i.type:"nouvelle",titre:String(i.titre),pourquoi:String(i.pourquoi||""),cible:i.cible||null,consigne:String(i.consigne||"")}));
    await S.db.doc("meta/suggestions").set({id:"suggestions",date:new Date().toISOString(),auteur:"app",idees,faits:[]});
    jobEnd(job); toast(idees.length?`${idees.length} idées de Claude`:"Claude n'a pas trouvé d'idée cette fois.");
  }catch(err){jobEnd(job,aiErr(err))}
}

/* ---------- valider une proposition sans formulaire ---------- */
async function applyProp(p,cache){
  const d=p.data||{}, O=id=>cache.o[id]||objOf(id), E=id=>cache.e[id]||etape(id);
  if(p.type==="objection"){
    const clean=cleanObj(d), prev=O(p.cible);
    if(!clean.titre) return false;
    const id=prev?prev.id:slug(clean.titre)+"-"+Date.now().toString(36).slice(-4);
    const doc={...(prev||{}),...clean,id,statut:"valide",origine:prev?.origine||{sourceId:p.sourceId}};
    await S.db.doc("objections/"+id).set(doc); cache.o[id]=doc;
  }else if(p.type==="scenario"){
    const e=E(p.cible); if(!e) return false;
    const sc={...cleanScen(d),id:uid(e.id)}; if(!sc.script) return false;
    if(!sc.profil) sc.profil=TONS[sc.ton]&&TYPES[sc.type]?TONS[sc.ton]+" · "+TYPES[sc.type].toLowerCase():"Autre profil";
    const list=[...(e.scenarios||[]),sc]; if(!await writeScens(e,list)) return false; cache.e[e.id]={...e,scenarios:list,_old:list.filter(x=>!isV5(x))};
  }else{
    const o=O(p.cible), e=E(p.cible);
    if(p.type==="argument"&&o&&d.titre){const n={...o,arguments:[...(o.arguments||[]),{titre:String(d.titre),texte:String(d.texte||"")}]};await S.db.doc("objections/"+o.id).update({arguments:n.arguments});cache.o[o.id]=n}
    else if(p.type==="citation"&&o&&d.texte){const n={...o,citations:[...(o.citations||[]),{texte:String(d.texte),auteur:String(d.auteur||""),source:String(d.source||"")}]};await S.db.doc("objections/"+o.id).update({citations:n.citations});cache.o[o.id]=n}
    else if(p.type==="verset"&&d.ref){const pr=parseRef(d.ref), ref=pr?pr.label:String(d.ref);
      if(e){const n={...e,versets:[...new Set([...(e.versets||[]),ref])]};await S.db.doc("etapes/"+e.id).update({versets:n.versets});cache.e[e.id]=n}
      else if(o){const n={...o,versets:[...new Set([...(o.versets||[]),ref])]};await S.db.doc("objections/"+o.id).update({versets:n.versets});cache.o[o.id]=n}
      else return false}
    else return false;
  }
  await S.db.doc("propositions/"+p.id).update({etat:"validee"});
  return true;
}
async function acceptAll(sid){
  const list=S.props.filter(p=>p.sourceId===sid&&p.etat==="en_attente"), cache={o:{},e:{}};
  const job=jobStart(`Validation de ${list.length} propositions`);
  let ok=0, ko=0;
  for(const p of list){try{(await applyProp(p,cache))?ok++:ko++}catch{ko++}jobUpd(job,`${ok+ko}/${list.length}`,null,(ok+ko)/list.length*100)}
  jobEnd(job);
  toast(`${ok} ajouté${ok>1?"s":""}${ko?` · ${ko} à vérifier à la main`:""}`);
}

/* ---------- bandeau de notification ---------- */
function notifState(){
  const pend=S.props.filter(p=>p.etat==="en_attente"), seenP=store.get("seenProps",""), fresh=pend.filter(p=>String(p.cree||"")>seenP);
  const sg=S.metaDoc("suggestions"), open=(sg?.idees||[]).filter(i=>!(sg.faits||[]).includes(i.id)).length;
  const due=dueCount(), dayKey=new Date().toISOString().slice(0,10);
  if(S.view!=="ajouter"&&fresh.length&&S.loaded.props) return {k:"props",t:`Claude a préparé ${fresh.length} nouvelle${fresh.length>1?"s":""} proposition${fresh.length>1?"s":""} à valider.`,b:"Voir",go:()=>{S.addTab="valider";go("ajouter",{})},seen:()=>store.set("seenProps",pend.map(p=>String(p.cree||"")).sort().pop()||"")};
  if(S.view!=="ajouter"&&sg?.date&&open&&sg.date>store.get("seenIdeas","")) return {k:"ideas",t:`Claude te propose ${open} idée${open>1?"s":""} pour enrichir ta banque.`,b:"Voir",go:()=>{S.addTab="idees";go("ajouter",{})},seen:()=>store.set("seenIdeas",sg.date)};
  const dc=S.loaded.contacts?dueContacts().length:0;
  if(S.view!=="contacts"&&dc&&store.get("seenCt","")!==dayKey+":"+dc) return {k:"ct",t:`${dc} personne${dc>1?"s":""} à rappeler maintenant.`,b:"Voir",go:()=>go("contacts",{}),seen:()=>store.set("seenCt",dayKey+":"+dc)};
  if(S.view!=="entrainement"&&due&&store.get("seenDue","")!==dayKey) return {k:"due",t:`${due} élément${due>1?"s":""} à réviser : trois semaines sont passées.`,b:"S'entraîner",go:()=>go("entrainement",{}),seen:()=>store.set("seenDue",dayKey)};
  if(S.view!=="ajouter"&&S.sample&&S.loaded.meta&&(!sg?.date||Date.now()-Date.parse(sg.date)>7*DAY)&&store.get("seenStale","")!==dayKey) return {k:"stale",t:"Ça fait une semaine : demande à Claude de nouvelles idées pour ta banque.",b:"Voir les idées",go:()=>{S.addTab="idees";go("ajouter",{})},seen:()=>store.set("seenStale",dayKey)};
  const an=S.metaDoc("analyse");
  if(S.view!=="ajouter"&&S.sample&&S.loaded.meta&&(!an?.date||Date.now()-Date.parse(an.date)>14*DAY)&&store.get("seenAn","")!==dayKey) return {k:"an",t:"Deux semaines : Claude peut relire toute l'application et te proposer des améliorations.",b:"Voir",go:()=>{S.addTab="idees";go("ajouter",{})},seen:()=>store.set("seenAn",dayKey)};
  return null;
}
function renderNotif(){
  const el=$("#notif"), n=S.db?notifState():null;
  if(!n){el.hidden=true;el.innerHTML="";return}
  el.innerHTML=`<span>${esc(n.t)}</span><div class="acts"><button class="btn sm" id="nf-go">${esc(n.b)}</button><button class="x" id="nf-x" aria-label="Masquer">✕</button></div>`;
  el.hidden=false;
  $("#nf-go").onclick=()=>{n.seen();n.go()}; $("#nf-x").onclick=()=>{n.seen();renderNotif()};
}

/* ================= v4 : sources lisibles, versions de script, recherche ================= */
const BOOK_RE = new RegExp("\\b((?:[1-3] )?(?:"+BOOKDATA.books.slice().sort((a,b)=>b.length-a.length).map(b=>b.replace(/^[1-3] /,"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).filter((v,i,a)=>a.indexOf(v)===i).join("|")+"))\\s+(\\d{1,3}):(\\d{1,3})(?:-(\\d{1,3}))?","g");
function rich(txt){
  let h=esc(txt||"");
  h=h.replace(BOOK_RE,(m)=>{const p=parseRef(m);return p?`<button class="xref" data-ref="${esc(p.label)}">${m}</button>`:m});
  h=h.replace(/\b(Coran|sourate|Sourate)\s+(\d{1,3})\s*[:.,]\s*(?:verset\s*)?(\d{1,3})(?:\s*-\s*(\d{1,3}))?/g,(m,a,s,v,w)=>`<button class="xref" data-coran="${s}:${v}${w?"-"+w:""}">${m}</button>`);
  h=h.replace(/\b(CEC|Catéchisme(?: de l&#39;Église catholique)?)\s*,?\s*(?:§|n°|no|paragraphe)?\s*(\d{2,4})/g,(m,a,n)=>`<button class="xref" data-cec="${n}">${m}</button>`);
  h=h.replace(/\b(Bukhari|Boukhari|al-Bukhari|Muslim)\s*,?\s*(?:n°|no|hadith)?\s*(\d{1,5})\b/g,(m,a,n)=>`<button class="xref" data-hadith="${/muslim/i.test(a)?"muslim":"bukhari"}:${n}">${m}</button>`);
  const hs=histSet(); if(hs.size) h=h.replace(HIST_RE,(m,pre,name)=>hs.has(name)?`${pre}<button class="xref" data-hist="${esc(HIST.find(n=>esc(n)===name)||name)}">${name}</button>`:m);
  return h.replace(/\n/g,"<br>");
}
const HIST=["Flavius Josèphe","Josèphe","Tacite","Pline le Jeune","Suétone","Lucien de Samosate","Thallus","Mara bar-Sérapion","Talmud","Lüdemann","Ehrman","Justin Martyr","Ignace d'Antioche","Clément de Rome","Irénée","Polycarpe","Eusèbe","Tertullien","Origène","Augustin"];
const HIST_RE=new RegExp("(^|[^\\wÀ-ÿ;&])("+HIST.map(n=>esc(n).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\wÀ-ÿ])","g");
let SRCM={};
function srcAll(){
  if(SRCM.a===S.objections&&SRCM.b===S.scdocs&&SRCM.c===S.objId&&SRCM.d===S.argdocs) return SRCM.v;
  const v=[],seen=new Set(),add=it=>{if(!it.x)return;const k=fold(it.x).slice(0,90);if(seen.has(k))return;seen.add(k);v.push(it)};
  const cur=objOf(S.objId), objs=cur?[cur,...S.objections.filter(o=>o!==cur)]:S.objections;
  objs.forEach(o=>{(o.sources||[]).forEach(s=>add({t:s.titre,d:s.detail,x:s.extrait,u:s.url}));(o.citations||[]).forEach(c=>add({t:[c.auteur,c.source].filter(Boolean).join(", "),d:"",x:c.texte,u:c.url}))});
  (S.scdocs||[]).forEach(d=>(d.liste||[]).forEach(s=>(s.citations||[]).forEach(c=>{if(!parseRef(c.ref)||/^(Coran|CEC)/i.test(c.ref||""))add({t:c.source||c.ref,d:c.ref,x:c.texte,u:c.url})})));
  (S.argdocs||[]).forEach(d=>(d.liste||[]).forEach(a=>(a.citations||[]).forEach(c=>{if(!parseRef(c.ref)||/^(Coran|CEC)/i.test(c.ref||""))add({t:c.source||c.ref,d:c.ref,x:c.texte,u:c.url})})));
  SRCM={a:S.objections,b:S.scdocs,c:S.objId,d:S.argdocs,v,h:null}; return v;
}
function histSet(){srcAll(); if(!SRCM.h){const all=srcAll().map(s=>fold(s.t+" "+s.d));SRCM.h=new Set(HIST.filter(n=>all.some(t=>t.includes(fold(n)))).map(esc))} return SRCM.h}
function srcMatch(kind,key){
  const all=srcAll(), hay=s=>[s.t,s.d,s.u].join(" ");
  if(kind==="hist"){const f=fold(key);return all.filter(s=>fold(s.t+" "+s.d).includes(f))}
  const [a,b]=String(key).split(":"), v=String(b||"").split("-")[0];
  const num=kind==="coran"?[`${a}:${v}`,`${a}/${v}`,`${a}, verset ${v}`,`${a}.${v}`]:[b||a];
  const dom={coran:/coran|quran|sourate/i,cec:/cec|catéchisme|catechisme|vatican/i,hadith:/bukhari|boukhari|muslim|hadith|sunnah/i}[kind];
  const rx=num.map(n=>new RegExp("(^|[^0-9])"+n.replace(/[.*+?^${}()|[\]\\/]/g,"\\$&")+"(?![0-9])"));
  return all.filter(s=>dom.test(hay(s))&&rx.some(r=>r.test(hay(s))));
}
function openSrcRef(kind,key){
  const hits=srcMatch(kind,key);
  const [a,b]=key.split(":");
  const fallback=kind==="coran"?`https://quran.com/${a}/${b.split("-")[0]}`:kind==="hadith"?`https://sunnah.com/${a}:${b}`:"https://www.vatican.va/archive/FRA0013/_INDEX.HTM";
  const label=kind==="hist"?key:kind==="coran"?`Coran ${key}`:kind==="hadith"?`${a==="muslim"?"Muslim":"Bukhari"} ${b}`:`Catéchisme § ${key}`;
  openModal(`<div class="sheet-h"><b>${esc(label)}</b><button class="btn sm ghost" data-close>Fermer</button></div>
    <div class="sheet-b">${hits.length?hits.map((s,i)=>`<div class="srcitem"><b>${esc(s.t||label)}</b>${s.d&&s.d!==s.t?`<span class="d">${esc(s.d)}</span>`:""}<blockquote>${esc(s.x)}</blockquote><div class="relbtns"><button class="btn sm primary" data-showi="${i}">Montrer en grand</button>${s.u?`<a class="btn sm" href="${esc(s.u)}" target="_blank" rel="noopener">Ouvrir la source ↗</a>`:""}</div></div>`).join("")
      :`<p class="muted" style="margin-top:0">Le texte exact n'est pas encore enregistré dans cette fiche.</p>`}
      ${hits.some(s=>s.u)||kind==="hist"?"":`<a class="btn sm" href="${esc(fallback)}" target="_blank" rel="noopener">Lire sur ${kind==="coran"?"quran.com":kind==="hadith"?"sunnah.com":"vatican.va"} ↗</a>`}</div>`);
  const items=hits.map(s=>({titre:s.t||label,texte:s.x,source:s.d&&s.d!==s.t?s.d:"",url:s.u}));
  document.querySelectorAll("#modal [data-showi]").forEach(b=>b.onclick=()=>openShow(items,+b.dataset.showi));
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-coran],[data-cec],[data-hadith],[data-hist]");if(!b)return;e.preventDefault();
  if(b.dataset.coran)openSrcRef("coran",b.dataset.coran);else if(b.dataset.cec)openSrcRef("cec",b.dataset.cec);else if(b.dataset.hist)openSrcRef("hist",b.dataset.hist);else openSrcRef("hadith",b.dataset.hadith)});

function scriptList(o){const main=String(o.script||"").trim();
  return [{nom:"Conversation",quand:"La version complète",script:o.script},...(o.scripts||[]).filter(s=>s&&s.script&&String(s.script).trim()!==main)]}
function bindScriptSec(o,gen){
  const L=scriptList(o), si=Math.min(S.scriptSel[o.id]||0,L.length-1);
  const t=$("#train-o"); if(t) t.onchange=()=>{S.train=t.checked;S.revealed.clear();renderObjections()};
  const ra=$("#reveal-o"); if(ra) ra.onclick=()=>{parseScript(L[si].script).forEach((l,i)=>S.revealed.add("o-"+o.id+"-"+si+":"+i));renderObjections()};
  const sel=$("#sc-sel"); if(sel) sel.onchange=()=>{S.scriptSel[o.id]=+sel.value;S.revealed.clear();renderObjections()};
  const g=$("#sc-gen"); if(g) g.onclick=gen;
}
function scriptSecHTML(o){
  const L=scriptList(o); let i=Math.min(S.scriptSel[o.id]||0,L.length-1); const cur=L[i];
  return `<div class="sec"><h3>Script</h3>
    <div class="scriptsel">${L.length>1?`<select id="sc-sel" aria-label="Version du script">${L.map((s,k)=>`<option value="${k}" ${k===i?"selected":""}>${esc(s.nom)}</option>`).join("")}</select><span class="quand">${esc(cur.quand||"")}</span>`:""}
      ${S.sample?`<button class="btn sm ghost" id="sc-gen" ${S.genScripts===o.id?"disabled":""}>${S.genScripts===o.id?`<span class="spin"></span>Claude écrit…`:`${SPARK}${L.length>1?"Refaire les versions":"Créer des versions (express, aiguisée…)"}`}</button>`:""}</div>
    <div class="trainbar"><label class="switch"><input type="checkbox" id="train-o" ${S.train?"checked":""}> Mode entraînement</label><span class="muted">${S.train?"Dis ta phrase, puis touche la bulle pour vérifier.":"Masque tes phrases et tes questions pour t'exercer."}</span>${S.train?`<button class="btn sm" id="reveal-o">Tout révéler</button>`:""}</div>
    ${dialogHTML(cur.script,S.train,"o-"+o.id+"-"+i)}</div>`;
}
async function genScripts(o){
  S.genScripts=o.id; renderObjections();
  try{
    const out=await S.sample.json(`${RULES}

Voici une fiche d'objection (JSON) :
${JSON.stringify(stripObj(o)).slice(0,24000)}

Écris 3 versions différentes du script, choisies pour ce qui servira le mieux l'évangéliste face à CETTE objection. Par exemple « Express · 30 secondes » (dans la rue, peu de temps), « Aiguisée » (face à quelqu'un de préparé : questions serrées, contre-arguments anticipés, sources précises), « Douce » (personne blessée ou sensible), « Pour un jeune »… Chaque version suit la méthode socratique (POINT/Q/LUI/MOI/NOTE) et finit par une NOTE « Si elle esquive ».
Réponds uniquement en JSON : {"scripts":[{"nom":"…","quand":"dans quelle situation l'utiliser, en une phrase","script":"POINT: …\\nQ: …\\nLUI: …"}]}`);
    const sc=(Array.isArray(out?.scripts)?out.scripts:[]).filter(s=>s&&s.nom&&s.script).map(s=>({nom:String(s.nom),quand:String(s.quand||""),script:String(s.script)}));
    if(!sc.length) throw {code:"invalid_json"};
    await S.db.doc("objections/"+o.id).update({scripts:sc}); S.scriptSel[o.id]=1; toast(`${sc.length} versions ajoutées`);
  }catch(err){toast(aiErr(err))}
  S.genScripts=null; if(S.view==="objections")renderObjections();
}
function srcSecHTML(o){
  const src=o.sources||[]; if(!src.length) return "";
  return `<div class="sec"><h3>Sources <span class="muted" style="font-weight:400;text-transform:none;letter-spacing:0">· à lire ou à montrer</span></h3>${src.map(s=>`<div class="srcitem"><b>${esc(s.titre)}</b>${s.detail?`<span class="d">${esc(s.detail)}</span>`:""}${s.extrait?`<blockquote>${esc(s.extrait)}</blockquote>`:""}${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">Ouvrir la source ↗</a>`:""}</div>`).join("")}</div>`;
}
/* recherche profonde dans la banque */
const fold = s => String(s||"").toLowerCase().split("").map(c=>c.normalize("NFD")[0]).join("");
function objText(o){return [o.titre,o.resume,o.reponseCourte,(o.methode||[]).join(" "),(o.arguments||[]).map(a=>a.titre+" : "+a.texte).join(" "),o.script,(o.scripts||[]).map(s=>s.nom+" "+s.script).join(" "),o.analogie,o.pont,
  (o.citations||[]).map(c=>c.texte+" "+c.auteur+" "+c.source).join(" "),(o.sources||[]).map(s=>s.titre+" "+s.detail+" "+(s.extrait||"")).join(" "),(o.versets||[]).join(" "),(o.tags||[]).join(" "),argsOf(o).map(argText).join(" ")].join(" \n ")}
function snippet(o,q){const t=objText(o).replace(/\s+/g," "), f=fold(t), words=fold(q).split(/\s+/).filter(Boolean); let i=-1;
  for(const w of words){i=f.indexOf(w);if(i>=0){const a=Math.max(0,i-60),b=Math.min(t.length,i+w.length+80);return (a?"…":"")+esc(t.slice(a,i))+"<mark>"+esc(t.slice(i,i+w.length))+"</mark>"+esc(t.slice(i+w.length,b))+(b<t.length?"…":"")}}
  return ""}

/* ================= v4 : objectif de la semaine ================= */
function weekStart(){return periodStart("semaine",0).getTime()}
function goalHTML(){
  const goal=+(S.metaDoc("reglages")?.objectifHebdo||5), ws=weekStart();
  const first=t=>Date.parse((t.historique&&t.historique[0])||t.dernier);
  const nouveaux=S.trains.filter(t=>t.dernier&&first(t)>=ws).length;
  const revus=S.trains.filter(t=>t.dernier&&Date.parse(t.dernier)>=ws&&first(t)<ws).length;
  const pct=Math.min(1,nouveaux/goal), R=22, C=2*Math.PI*R;
  return `<div class="goal"><svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="${R}" fill="none" stroke="var(--sunk)" stroke-width="6"/><circle cx="27" cy="27" r="${R}" fill="none" stroke="${pct>=1?"var(--ok)":"var(--accent)"}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" transform="rotate(-90 27 27)"/><text x="27" y="31" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${nouveaux}/${goal}</text></svg>
    <div><b>${pct>=1?"Objectif de la semaine atteint !":"Objectif de la semaine"}</b><p>${nouveaux} nouvel${nouveaux>1?"s":""} élément${nouveaux>1?"s":""} entraîné${nouveaux>1?"s":""} sur ${goal}${revus?` · ${revus} révision${revus>1?"s":""}`:""}. La semaine repart lundi.</p></div>
    <label style="font-size:12px;color:var(--muted);display:grid;gap:2px;text-align:center">Par semaine<select id="goal-n">${[1,2,3,4,5,6,7,8,10,12,15].map(n=>`<option ${n===goal?"selected":""}>${n}</option>`).join("")}</select></label></div>`;
}
async function setGoal(n){try{await S.db.doc("meta/reglages").set({...(S.metaDoc("reglages")||{}),id:"reglages",objectifHebdo:n})}catch(err){writeErr(err)}}

/* ================= v4 : analyse de l'app (toutes les 2 semaines) ================= */
async function runAnalyse(){
  if(!S.sample) return;
  const job=jobStart("Analyse de l'application");
  const etat=`ÉTAPES :\n${S.etapes.map(e=>`${e.id} · ${e.ordre}. ${e.titre} — ${e.verite}\n  profils : ${scenSummary(e)}`).join("\n")}\n\nOBJECTIONS :\n${S.objections.map(o=>`${o.id} · ${o.categorie} · ${o.titre} — réponse : ${String(o.reponseCourte||"").slice(0,160)} — ${(o.arguments||[]).length} arguments : ${(o.arguments||[]).map(a=>a.titre).join(" / ")} — ${(o.sources||[]).length} sources (${(o.sources||[]).filter(s=>s.extrait).length} avec extrait) — ${(o.scripts||[]).length} versions de script — statut ${o.statut}`).join("\n")}`;
  try{
    const out=await S.sample.json(`${RULES}

Tu relis toute l'application d'évangélisation de l'évangéliste pour la rendre plus solide. Voici son contenu :
${etat.slice(0,90000)}

Repère les 6 améliorations de contenu les plus utiles : arguments faibles ou manquants, sources sans extrait, scénario trop long ou pas assez socratique, doublons, fiches mal classées, étapes où il manque un point clé, incohérences doctrinales (doctrine évangélique : salut par grâce par la foi seule, enfer réel et éternel, baptême du croyant).
Réponds uniquement en JSON : {"points":[{"titre":"court, commence par un verbe","pourquoi":"une phrase précise","cible":"id d'étape ou d'objection, ou null","consigne":"ce que Claude devra préparer pour corriger, en une ou deux phrases"}]}`,{onText:({text})=>jobUpd(job,null,text.slice(-300),streamPct(text))});
    const points=(Array.isArray(out?.points)?out.points:[]).filter(p=>p&&p.titre).slice(0,8).map(p=>({id:uid("pt"),titre:String(p.titre),pourquoi:String(p.pourquoi||""),cible:p.cible||null,consigne:String(p.consigne||"")}));
    await S.db.doc("meta/analyse").set({id:"analyse",date:new Date().toISOString(),auteur:"app",points,faits:[]});
    jobEnd(job); toast(`${points.length} améliorations proposées`);
  }catch(err){jobEnd(job,aiErr(err))}
}

/* ================= v4 : glisser pour archiver ================= */
function swipeRow(inner,id){return `<div class="swipe" data-swipe="${esc(id)}"><div class="bg"><span>Archiver</span><span>Archiver</span></div>${inner}</div>`}
function bindSwipes(root,onArchive){
  root.querySelectorAll("[data-swipe]").forEach(w=>{
    const row=w.querySelector(".hrow"); let x0=0,y0=0,dx=0,t0=0,on=false,locked=null;
    row.addEventListener("pointerdown",e=>{if(e.target.closest("a,button"))return;on=true;locked=null;x0=e.clientX;y0=e.clientY;dx=0;t0=performance.now();row.classList.add("drag")});
    row.addEventListener("pointermove",e=>{if(!on)return;const mx=e.clientX-x0,my=e.clientY-y0;
      if(locked===null&&(Math.abs(mx)>8||Math.abs(my)>8)){locked=Math.abs(mx)>Math.abs(my);if(locked)row.setPointerCapture?.(e.pointerId)}
      if(locked){dx=mx;row.style.transform=`translateX(${dx}px)`;row.style.opacity=String(1-Math.min(.6,Math.abs(dx)/w.clientWidth))}});
    const end=()=>{if(!on)return;on=false;row.classList.remove("drag");const v=Math.abs(dx)/Math.max(1,performance.now()-t0);
      if(locked&&(Math.abs(dx)>w.clientWidth*.35||v>.7)){row.style.transform=`translateX(${dx>0?"":"-"}110%)`;row.style.opacity="0";setTimeout(()=>onArchive(w.dataset.swipe),180)}
      else{row.style.transform="";row.style.opacity=""}};
    row.addEventListener("pointerup",end);row.addEventListener("pointercancel",end);
  });
}
async function archiveSource(id,val=true){
  try{await S.db.doc("sources/"+id).update({archive:val})}catch(err){return writeErr(err)}
  if(val) toast("Source archivée",{label:"Annuler",fn:()=>archiveSource(id,false)});
}

/* ================= v4 : modifier toute une étape avec l'IA ================= */
function aiReviseStep(e){
  const ov=$("#overlay"), inn=$("#overlay-inner"); let ctrl=null, result=null;
  const STK=["verite","objectif","signes","versets","versetCle"];
  const draw=(state,extra="")=>{
    inn.innerHTML=`<div class="ov-top"><b style="font-family:var(--f-display);font-size:22px">Modifier l'étape ${e.ordre} · ${esc(e.titre)}</b><button class="btn sm" id="ov-close">Fermer</button></div>
    <p class="muted" style="margin-top:-8px">Claude voit toute l'étape : la vérité, l'objectif, les versets et les scénarios du profil « ${esc(SPROF[S.sel.profil])} ». Dis ce qu'il faut changer, même plusieurs choses à la fois.</p>
    <form class="form" id="ai-form">
      <label>Qu'est-ce qu'il faut changer ?<textarea id="ai-ins" rows="5" placeholder="Ex. : dans tous les scénarios, ajoute une question sur la conscience ; le profil fermé païen est trop long ; ajoute Romains 2:15 aux versets.">${esc(S.aiDraftStep||"")}</textarea></label>
      <div class="dict">${MIC}<span>Pour parler, touche le micro du clavier de ton téléphone, puis dicte.</span></div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn primary" id="ai-go" ${state==="busy"?"disabled":""}>${state==="busy"?`<span class="spin"></span>Claude réécrit l'étape…`:`${SPARK}Modifier l'étape`}</button></div>
    </form><div id="ai-out" style="margin-top:18px">${extra}</div>`;
    $("#ov-close").onclick=()=>{ctrl?.abort();closeOv()};
    const ins=$("#ai-ins"); ins.oninput=()=>S.aiDraftStep=ins.value; if(state==="idle") ins.focus();
    $("#ai-form").onsubmit=ev=>{ev.preventDefault();run()};
  };
  const run=async()=>{
    const ins=$("#ai-ins").value.trim(); if(!ins) return toast("Écris ou dicte ce qu'il faut changer.");
    draw("busy",`<div class="progress"><span class="spin"></span>Réécriture en cours…<pre id="ai-stream"></pre></div>`);
    ctrl=new AbortController();
    const cur={...pick(e,STK),scenarios:(e.scenarios||[]).filter(s=>!isV5(s)||s.profil===S.sel.profil).map(s=>({id:s.id,...stripScen(s)}))};
    try{
      result=await S.sample.json(`${RULES}

Étape ${e.ordre} du parcours : « ${e.titre} ». Contenu actuel (JSON) :
${JSON.stringify(cur)}

Consigne de l'évangéliste (peut venir d'une dictée vocale, avec des hésitations) : « ${ins} »
Applique la consigne à tout ce qui est concerné dans l'étape, garde ce qui est bon, ne change pas ce qui n'est pas demandé. Garde l'id de chaque scénario existant ; pour un nouveau scénario, mets "id": null ; pour en supprimer un, mets "supprimer": true.
Réponds uniquement en JSON : {"resume":"ce que tu as changé, en une ou deux phrases","verite":"","objectif":"","signes":"","versets":[""],"versetCle":{"ref":""},"scenarios":[{"id":"…", ${scenSchemaTxt().slice(1)}]}`,
        {signal:ctrl.signal,onText:({text})=>{const s=$("#ai-stream");if(s)s.textContent=text.slice(-600)}});
      if(!result||typeof result!=="object") throw {code:"invalid_json"};
      const byId=Object.fromEntries((e.scenarios||[]).map(s=>[s.id,s]));
      const outSc=Array.isArray(result.scenarios)?result.scenarios:[];
      const seen=new Set(), next=[];
      for(const r of outSc){ if(r&&r.id&&byId[r.id]){seen.add(r.id); if(!r.supprimer) next.push({...byId[r.id],...cleanScen(r),id:r.id})} else if(r&&!r.supprimer&&r.script) next.push({...cleanScen(r),id:uid(e.id)}) }
      (e.scenarios||[]).forEach(s=>{if(!seen.has(s.id))next.push(s)});
      const changedSc=next.filter(s=>!byId[s.id]||JSON.stringify(stripScen(byId[s.id]))!==JSON.stringify(stripScen(s)));
      const removed=(e.scenarios||[]).filter(s=>!next.some(n=>n.id===s.id));
      const upd={scenarios:next};
      ["verite","objectif","signes"].forEach(k=>{if(typeof result[k]==="string"&&result[k].trim()&&result[k].trim()!==e[k])upd[k]=result[k].trim()});
      if(Array.isArray(result.versets)){const v=[...new Set(result.versets.map(String).map(r=>parseRef(r)?.label||r).filter(Boolean))];if(JSON.stringify(v)!==JSON.stringify(e.versets||[]))upd.versets=v}
      const vk=result.versetCle?.ref&&parseRef(result.versetCle.ref);
      if(vk&&vk.label!==e.versetCle?.ref){const bible=await loadBible().catch(()=>null);const t=bible&&lookup(bible,vk);if(t)upd.versetCle={ref:vk.label,texte:t}}
      const lbl={verite:"La vérité",objectif:"L'objectif",signes:"Le signe que c'est compris",versets:"Les versets",versetCle:"Le verset clé"};
      draw("done",`<div class="card"><div class="eyebrow">Ce que Claude propose</div><p style="margin:6px 0 10px">${esc(result.resume||"")}</p>
        <ul style="margin:0;padding-left:18px;display:grid;gap:4px">${Object.keys(upd).filter(k=>k!=="scenarios").map(k=>`<li><b>${lbl[k]}</b> : ${esc(k==="versets"?upd[k].join(", "):k==="versetCle"?upd[k].ref:upd[k])}</li>`).join("")}
        ${changedSc.map(s=>`<li><b>Scénario ${esc(s.profil||"")}</b> ${byId[s.id]?"modifié":"ajouté"}</li>`).join("")}${removed.map(s=>`<li><b>Scénario ${esc(s.profil||"")}</b> supprimé</li>`).join("")}</ul>
        ${changedSc.slice(0,3).map(s=>`<div style="margin-top:14px"><p class="scen-title">${esc(s.profil)}</p>${dialogHTML(s.script,false,"prev-"+s.id)}</div>`).join("")}</div>
        <div class="toolrow"><button class="btn" id="ai-again">Recommencer</button><button class="btn primary" id="ai-apply">Appliquer à l'étape</button></div>`);
      $("#ai-again").onclick=run;
      $("#ai-apply").onclick=async()=>{try{await S.db.doc("etapes/"+e.id).update(upd);S.aiDraftStep="";closeOv();toast("Étape mise à jour")}catch(err){writeErr(err)}};
    }catch(err){
      if(err?.code==="cancelled") return;
      draw("idle",`<div class="extra warn"><h4>La modification n'a pas abouti</h4><p>${esc(aiErr(err))}</p></div>`);
    }
  };
  draw("idle"); ov.hidden=false; document.body.style.overflow="hidden";
}
function renderFab(){
  const f=$("#fab"); if(!f) return;
  const onStep=S.view==="parcours"&&etape(S.stepId)&&!S.edit, onObj=S.view==="objections"&&S.objId&&objOf(S.objId)&&!S.edit;
  f.hidden=!(S.sample&&(onStep||onObj));
  const curArg=onObj&&S.argId?argList(objOf(S.objId)).find(a=>a.id===S.argId&&isFullArg(a)):null;
  f.onclick=()=>{ if(S.view==="parcours") aiReviseStep(etape(S.stepId)); else if(curArg) aiRevise("argument",curArg,objOf(S.objId)); else aiRevise("objection",objOf(S.objId)) };
  f.querySelector(".lbl").textContent=onStep?"Modifier l'étape avec Claude":curArg?"Modifier l'argument avec Claude":"Modifier la fiche avec Claude";
}

/* ================= Contacts d'évangélisation ================= */
const PROFILS = ["Musulman pratiquant","Musulman de culture","Catholique pratiquant","Catholique de tradition","Protestant ou évangélique","Orthodoxe","Témoin de Jéhovah","Juif","Bouddhiste ou hindou","Spirituel / new age","Agnostique","Athée","Sans religion, indifférent","Autre"];
const MOTIFS = ["Prendre des nouvelles","Lire la Bible ensemble","Répondre à une question","Inviter à l'église","Prier ensemble","Suivi après sa décision","Parler du baptême","Inviter à un groupe de maison","Donner un Nouveau Testament"];
const GOSPEL_STEP = 6; // « a entendu l'Évangile » = étape 6 (la croix) atteinte
const crmBase = () => `data/users/${S.uid}/crm`;
const today = () => new Date().toLocaleDateString("sv-SE");
const fmtDur = ms => {const m=Math.round(ms/6e4);return m<60?`${m} min`:`${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")}`};
const fmtDate = iso => iso?new Date(iso.length===10?iso+"T12:00":iso).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"}):"";
const telDigits = t => String(t||"").replace(/[^\d+]/g,"");
function waNumber(t){let d=telDigits(t);if(d.startsWith("+"))return d.slice(1);if(d.startsWith("00"))return d.slice(2);if(/^0[1-9]\d{8}$/.test(d))return "33"+d.slice(1);if(/^[2-9]\d{9}$/.test(d))return "1"+d;return d}
function motifsAll(){return [...new Set([...MOTIFS,...(S.crm?.motifs||[])])]}
function contactStep(c){const e=etape(c.etape);return e?e.ordre:0}
function periodStart(p,offset=0){const d=new Date();d.setHours(0,0,0,0);
  if(p==="semaine"){const k=(d.getDay()+6)%7;d.setDate(d.getDate()-k-7*offset)}
  else if(p==="mois"){d.setDate(1);d.setMonth(d.getMonth()-offset)}
  else {d.setMonth(0,1);d.setFullYear(d.getFullYear()-offset)}
  return d}
function statsFor(p,offset){
  const a=periodStart(p,offset).getTime(), b=offset?periodStart(p,offset-1).getTime():Infinity;
  const inP=iso=>{const t=Date.parse(iso);return t>=a&&t<b};
  const cs=S.contacts.filter(c=>inP(c.date)), ss=S.sorties.filter(s=>s.debut&&inP(s.debut));
  const temps=ss.reduce((n,s)=>n+((s.fin?Date.parse(s.fin):Date.now())-Date.parse(s.debut)),0);
  return {abordes:cs.length,contacts:cs.filter(c=>telDigits(c.tel)).length,evangile:cs.filter(c=>contactStep(c)>=GOSPEL_STEP).length,
    decisions:cs.filter(c=>c.decision).length,traites:cs.filter(c=>c.traite).length,sorties:ss.length,temps};
}
const nowHM = () => new Date().toTimeString().slice(0,5);
const rapKey = c => (c.rappel||"")+"T"+(c.rappelHeure||"00:00");
const isDue = c => !!c.rappel&&(c.rappel<today()||(c.rappel===today()&&(!c.rappelHeure||c.rappelHeure<=nowHM())));
const fmtHeure = h => h?h.replace(":"," h "):"";
const fmtRap = c => c.rappel?fmtDate(c.rappel)+(c.rappelHeure?" à "+fmtHeure(c.rappelHeure):""):"";
const dueContacts = () => S.contacts.filter(isDue).sort((x,y)=>rapKey(x).localeCompare(rapKey(y)));
function renderContacts(){
  const v=$("#v-contacts");
  if(S.uid===null){v.innerHTML=`<div class="head"><div><h1>Contacts</h1></div></div><div class="empty">Tes contacts sont privés : ouvre l'application depuis ton compte claude.ai pour les voir.</div>`;return}
  if(!S.loaded.contacts){v.innerHTML=`<div class="loading">${unavailable()}</div>`;return}
  const act=S.crm?.sortieActive, per=S.cper||"semaine", st=statsFor(per,0), prev=statsFor(per,1);
  const cmp=(k)=>{const d=st[k]-prev[k];return per&&prev[k]+st[k]?`<small class="${d>0?"up":""}">${d>0?"+":""}${d} vs ${per==="semaine"?"sem. dernière":per==="mois"?"mois dernier":"an dernier"}</small>`:""};
  const due=dueContacts(), soon=S.contacts.filter(c=>c.rappel&&!isDue(c)).sort((x,y)=>rapKey(x).localeCompare(rapKey(y))).slice(0,5);
  const q=fold(S.cq||"").trim(), f=S.cf||"tous";
  const list=[...S.contacts].filter(c=>(f==="tous"||(f==="tel"&&telDigits(c.tel))||(f==="decision"&&c.decision)||(f==="evangile"&&contactStep(c)>=GOSPEL_STEP))&&
    (!q||fold([c.nom,c.profil,c.notes,c.lieu,c.tel].join(" ")).includes(q))).sort((x,y)=>String(y.date).localeCompare(String(x.date)));
  const mine=act?S.contacts.filter(c=>c.sortieId===act.id):[];
  v.innerHTML=`<div class="head"><div><h1>Contacts d'évangélisation</h1><p>Lance le chrono quand tu sors, note chaque personne en quelques secondes, et retrouve qui rappeler.</p></div>
      <button class="btn primary" id="c-add">+ Personne</button></div>
    ${act?`<div class="sortie"><div class="row"><span style="font-weight:600">Sortie en cours${act.lieu?` · ${esc(act.lieu)}`:""}</span><span class="mini">Depuis ${new Date(act.debut).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</span></div>
        <div class="chrono" id="chrono">0:00:00</div>
        <div class="mini"><span>${mine.length} abordée${mine.length>1?"s":""}</span><span>${mine.filter(c=>contactStep(c)>=GOSPEL_STEP).length} ont entendu l'Évangile</span><span>${mine.filter(c=>c.decision).length} décision${mine.filter(c=>c.decision).length>1?"s":""}</span><span>${mine.filter(c=>c.traite).length} traité${mine.filter(c=>c.traite).length>1?"s":""}</span></div>
        <div class="row"><button class="btn primary" id="c-add2">+ Personne rencontrée</button><button class="btn" id="s-stop">Terminer la sortie</button></div></div>`
     :`<div class="sortie idle"><div class="row"><div><b style="font-size:17px">Tu sors évangéliser ?</b><div class="muted" style="font-size:13.5px">Le chrono compte ton temps sur le terrain.</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><input id="s-lieu" class="search" placeholder="Lieu (facultatif)" style="max-width:180px"><button class="btn primary" id="s-start">Démarrer une sortie</button></div></div></div>`}
    ${due.length?`<h3 style="font-size:22px;margin-bottom:8px">À rappeler <span class="pill rev">${due.length}</span></h3>${due.map(c=>crowHTML(c,true)).join("")}`:""}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:18px 0 10px"><h3 style="font-size:22px">Statistiques</h3>
      <div class="filters" style="margin:0">${["semaine","mois","annee"].map(p=>`<button class="chip" data-per="${p}" aria-pressed="${per===p}">${{semaine:"Semaine",mois:"Mois",annee:"Année"}[p]}</button>`).join("")}</div></div>
    <div class="kpis">
      <div class="kpi"><b>${st.abordes}</b><span>Personnes abordées</span>${cmp("abordes")}</div>
      <div class="kpi"><b>${st.evangile}</b><span>Ont entendu l'Évangile</span>${cmp("evangile")}</div>
      <div class="kpi hl"><b>${st.decisions}</b><span>Décisions pour Christ</span>${cmp("decisions")}</div>
      <div class="kpi"><b>${st.contacts}</b><span>Contacts gardés</span>${cmp("contacts")}</div>
      <div class="kpi"><b>${st.traites}</b><span>Traités donnés</span>${cmp("traites")}</div>
      <div class="kpi"><b>${fmtDur(st.temps)}</b><span>Sur le terrain · ${st.sorties} sortie${st.sorties>1?"s":""}</span></div>
    </div>
    <p class="muted" style="font-size:12.5px;margin:-12px 0 20px">« A entendu l'Évangile » = la conversation est allée au moins jusqu'à l'étape ${GOSPEL_STEP} (la croix).</p>
    ${soon.length?`<h3 style="font-size:20px;margin-bottom:8px">Prochains rappels</h3>${soon.map(c=>crowHTML(c)).join("")}`:""}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:20px 0 10px"><h3 style="font-size:22px">Toutes les personnes <span class="muted" style="font-family:var(--f-mono);font-size:13px">${S.contacts.length}</span></h3></div>
    <div class="filters">${[["tous","Toutes"],["tel","Avec numéro"],["evangile","Évangile entendu"],["decision","Décisions"]].map(([k,l])=>`<button class="chip" data-cf="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}
      <input class="search" id="c-q" type="search" placeholder="Nom, lieu, note…" value="${esc(S.cq||"")}"></div>
    ${list.length?list.map(c=>crowHTML(c)).join(""):`<div class="empty">${S.contacts.length?"Personne ne correspond.":"Aucune personne notée pour l'instant. Démarre une sortie ou touche « + Personne »."}</div>`}`;
  $("#c-add").onclick=()=>openContact(null); const a2=$("#c-add2"); if(a2) a2.onclick=()=>openContact(null);
  const ss=$("#s-start"); if(ss) ss.onclick=startSortie; const sp=$("#s-stop"); if(sp) sp.onclick=stopSortie;
  v.querySelectorAll("[data-per]").forEach(b=>b.onclick=()=>{S.cper=b.dataset.per;renderContacts()});
  v.querySelectorAll("[data-cf]").forEach(b=>b.onclick=()=>{S.cf=b.dataset.cf;renderContacts()});
  const cq=$("#c-q"); cq.oninput=()=>{S.cq=cq.value;const p=cq.selectionStart;renderContacts();const n=$("#c-q");n.focus();n.setSelectionRange(p,p)};
  v.querySelectorAll("[data-cedit]").forEach(b=>b.onclick=()=>openContact(S.contacts.find(c=>c.id===b.dataset.cedit)));
  v.querySelectorAll("[data-cdone]").forEach(b=>b.onclick=()=>openDone(S.contacts.find(c=>c.id===b.dataset.cdone)));
  tickChrono();
}
const PHONE=`<svg class="i" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>`;
const SMS=`<svg class="i" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
const WA=`<svg class="i" viewBox="0 0 24 24"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.8-.9-.8.8c-1-.4-1.9-1.3-2.3-2.3l.8-.8-.9-1.8L9.3 9z"/></svg>`;
function callBtns(c){const t=telDigits(c.tel);if(!t)return"";
  return `<a class="cbtn call" href="tel:${esc(t)}" target="_blank" rel="noopener" aria-label="Appeler ${esc(c.nom||"")}" title="Appeler">${PHONE}</a>
    <a class="cbtn" href="sms:${esc(t)}" target="_blank" rel="noopener" aria-label="Écrire un SMS" title="SMS">${SMS}</a>
    <a class="cbtn wa" href="https://wa.me/${esc(waNumber(t))}" target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp" title="WhatsApp">${WA}</a>`}
function crowHTML(c,due){
  const e=etape(c.etape), late=isDue(c);
  return `<div class="crow ${due?"due":""}"><div style="min-width:0;cursor:pointer" data-cedit="${esc(c.id)}"><b>${esc(c.nom||"Personne sans nom")}</b>
      <div class="meta">${[c.profil,e?`étape ${e.ordre} · ${e.titre}`:"abordée",fmtDate(c.date)].filter(Boolean).map(esc).join(" · ")}</div>
      <div style="margin-top:4px">${c.decision?`<span class="tagp ok">Décision pour Christ</span>`:""}${contactStep(c)>=GOSPEL_STEP?`<span class="tagp gs">Évangile entendu</span>`:""}${c.traite?`<span class="tagp">Traité</span>`:""}${c.rappel?`<span class="tagp ${due?"":""}" style="${late?"color:var(--warn)":""}">Rappel ${esc(fmtRap(c))}${c.motif?` · ${esc(c.motif)}`:""}</span>`:""}</div></div>
    <div class="acts">${callBtns(c)}${telDigits(c.tel)?`<button class="cbtn" data-cmsg="${esc(c.id)}" aria-label="Préparer un message de relance" title="Préparer un message">${SPARK}</button>`:""}${due?`<button class="btn sm" data-cdone="${esc(c.id)}">Fait</button>`:""}</div></div>`}
function tickChrono(){clearInterval(tickChrono.h);const act=S.crm?.sortieActive;if(!act)return;
  const f=()=>{const el=$("#chrono");if(!el){clearInterval(tickChrono.h);return}const s=Math.max(0,Math.floor((Date.now()-Date.parse(act.debut))/1000));
    el.textContent=`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`};
  f(); tickChrono.h=setInterval(f,1000)}
async function saveCrm(patch){S.crm={...(S.crm||{}),...patch};try{await S.db.doc(crmBase()).set(S.crm)}catch(err){writeErr(err)}}
async function startSortie(){const id=uid("sortie"),debut=new Date().toISOString(),lieu=($("#s-lieu")?.value||"").trim();
  try{await S.db.doc(`${crmBase()}/sorties/${id}`).set({id,debut,lieu})}catch(err){return writeErr(err)}
  await saveCrm({sortieActive:{id,debut,lieu}}); toast("C'est parti ! Que Dieu bénisse cette sortie."); renderContacts()}
async function stopSortie(){const a=S.crm?.sortieActive;if(!a)return;const fin=new Date().toISOString();
  try{await S.db.doc(`${crmBase()}/sorties/${a.id}`).set({id:a.id,debut:a.debut,lieu:a.lieu||"",fin})}catch(err){return writeErr(err)}
  const n=S.contacts.filter(c=>c.sortieId===a.id).length; await saveCrm({sortieActive:null});
  toast(`Sortie terminée : ${fmtDur(Date.parse(fin)-Date.parse(a.debut))}, ${n} personne${n>1?"s":""}.`); renderContacts()}
function openContact(c,preset){
  const d={nom:"",profil:"",ton:"",etape:"",traite:false,decision:false,tel:"",rappel:"",rappelHeure:"",motif:"",notes:"",...(preset||{}),...(c||{})}, isNew=!c;
  const m=openModal(`<div class="sheet-h"><b>${isNew?"Personne rencontrée":"Modifier"}</b><button class="btn sm ghost" data-close>Fermer</button></div>
   <form class="sheet-b form" id="ct-form">
     <label>Prénom ou nom <small>facultatif</small><input id="ct-nom" value="${esc(d.nom)}" autocomplete="off"></label>
     <div class="row2"><label>Profil<select id="ct-prof"><option value="">—</option>${PROFILS.map(p=>`<option ${d.profil===p?"selected":""}>${esc(p)}</option>`).join("")}</select></label>
       <label>Ouverture<select id="ct-ton"><option value="">—</option>${Object.entries(TONS).map(([k,l])=>`<option value="${k}" ${d.ton===k?"selected":""}>${l}</option>`).join("")}</select></label></div>
     <label>Jusqu'où est allée la conversation ?<select id="ct-et"><option value="">Juste abordée</option>${S.etapes.map(e=>`<option value="${esc(e.id)}" ${d.etape===e.id?"selected":""}>Étape ${e.ordre} · ${esc(e.titre)}</option>`).join("")}</select></label>
     <div class="toggles"><label><input type="checkbox" id="ct-tr" ${d.traite?"checked":""}> J'ai donné un traité</label>
       <label><input type="checkbox" id="ct-dec" ${d.decision?"checked":""}> A accepté Jésus-Christ</label>
       <label><input type="checkbox" id="ct-keep" ${d.tel?"checked":""}> J'ai son contact</label></div>
     <div id="ct-more" ${d.tel?"":"hidden"} style="display:grid;gap:14px">
       <label>Téléphone<input id="ct-tel" type="tel" inputmode="tel" value="${esc(d.tel)}" placeholder="06 12 34 56 78"></label>
       <div class="row2"><label>À rappeler le<input id="ct-rap" type="date" value="${esc(d.rappel)}"></label>
         <label>À quelle heure <small>facultatif</small><input id="ct-heure" type="time" value="${esc(d.rappelHeure)}"></label></div>
       <label>Motif<select id="ct-mot"><option value="">—</option>${motifsAll().map(x=>`<option ${d.motif===x?"selected":""}>${esc(x)}</option>`).join("")}<option value="__autre">Autre motif…</option></select></label>
       <label id="ct-autre-l" hidden>Nouveau motif<input id="ct-autre" placeholder="Ex. : Lui apporter une Bible"></label>
     </div>
     <label>Notes <small>ce qu'il a dit, ses questions, sa prière… (micro du clavier pour dicter)</small><textarea id="ct-notes">${esc(d.notes)}</textarea></label>
   </form>
   <div class="sheet-f"><div style="display:flex;gap:8px">${isNew?"":`<button class="btn sm danger" id="ct-del">Supprimer</button>`}${!isNew&&telDigits(d.tel)?`<button class="btn sm" data-cmsg="${esc(c.id)}">Préparer un message</button>`:""}</div><div style="display:flex;gap:8px"><button class="btn sm" data-close>Annuler</button><button class="btn sm primary" id="ct-ok">Enregistrer</button></div></div>`);
  const keep=$("#ct-keep"); keep.onchange=()=>{$("#ct-more").hidden=!keep.checked;if(keep.checked&&!$("#ct-rap").value){const t=new Date();t.setDate(t.getDate()+3);$("#ct-rap").value=t.toLocaleDateString("sv-SE")}};
  const mot=$("#ct-mot"); mot.onchange=()=>{$("#ct-autre-l").hidden=mot.value!=="__autre";if(mot.value==="__autre")$("#ct-autre").focus()};
  const del=$("#ct-del"); if(del) del.onclick=async()=>{if(del.dataset.armed!=="1"){del.dataset.armed="1";del.textContent="Confirmer";return}
    try{await S.db.doc(`${crmBase()}/contacts/${c.id}`).delete();closeModal();toast("Supprimé")}catch(err){writeErr(err)}};
  $("#ct-ok").onclick=async()=>{
    if(!S.db) return toast("Pas de connexion pour l'instant : réessaie dans un moment.");
    let motif=mot.value; if(motif==="__autre"){motif=($("#ct-autre").value||"").trim().replace(/^./,x=>x.toUpperCase());if(motif&&!motifsAll().includes(motif))await saveCrm({motifs:[...(S.crm?.motifs||[]),motif]})}
    const kept=keep.checked, id=c?.id||uid("ct");
    const doc={...(c||{}),id,nom:$("#ct-nom").value.trim(),profil:$("#ct-prof").value,ton:$("#ct-ton").value,etape:$("#ct-et").value,traite:$("#ct-tr").checked,decision:$("#ct-dec").checked,
      tel:kept?$("#ct-tel").value.trim():"",rappel:kept?$("#ct-rap").value:"",rappelHeure:kept&&$("#ct-rap").value?$("#ct-heure").value:"",motif:kept?motif:"",notes:$("#ct-notes").value.trim(),
      date:c?.date||new Date().toISOString(),sortieId:c?.sortieId||S.crm?.sortieActive?.id||null};
    if(rapKey(doc)!==rapKey(c||{})) doc.notifie="";
    try{await S.db.doc(`${crmBase()}/contacts/${id}`).set(doc)}catch(err){return writeErr(err)}
    closeModal(); toast(doc.decision&&!(c?.decision)?"Gloire à Dieu ! Décision notée.":"Enregistré");
  };
  m.querySelector("#ct-nom").focus();
}
function openDone(c){
  const t=new Date();t.setDate(t.getDate()+14);
  openModal(`<div class="sheet-h"><b>${esc(c.nom||"Rappel")} : c'est fait</b><button class="btn sm ghost" data-close>Fermer</button></div>
   <div class="sheet-b form"><label>Ce qui s'est dit <small>facultatif</small><textarea id="dn-note"></textarea></label>
     <div class="row2"><label>Prochain rappel<input id="dn-rap" type="date" value="${t.toLocaleDateString("sv-SE")}"></label>
     <label>Heure <small>facultatif</small><input id="dn-heure" type="time"></label></div>
     <label>Motif<select id="dn-mot"><option value="">—</option>${motifsAll().map(x=>`<option ${c.motif===x?"selected":""}>${esc(x)}</option>`).join("")}</select></label>
     <label class="check"><input type="checkbox" id="dn-none"> Pas de prochain rappel</label></div>
   <div class="sheet-f"><span></span><div style="display:flex;gap:8px"><button class="btn sm" data-close>Annuler</button><button class="btn sm primary" id="dn-ok">Enregistrer</button></div></div>`);
  $("#dn-ok").onclick=async()=>{const n=$("#dn-note").value.trim(),none=$("#dn-none").checked;
    const suivi=[...(c.suivi||[]),{date:new Date().toISOString(),motif:c.motif||"",note:n}];
    try{await S.db.doc(`${crmBase()}/contacts/${c.id}`).set({...c,suivi,notifie:"",rappel:none?"":$("#dn-rap").value,rappelHeure:none?"":$("#dn-heure").value,motif:none?"":$("#dn-mot").value,notes:n?[c.notes,`${new Date().toLocaleDateString("fr-FR")} : ${n}`].filter(Boolean).join("\n"):c.notes})}catch(err){return writeErr(err)}
    closeModal(); toast("Suivi noté")};
}

/* ================= v5 : notifications ================= */
/* Tout ce que Luther n'a pas lancé lui-même : rappels de contacts (avec l'heure), propositions préparées par Claude dans le projet,
   idées et analyse bimensuelle des routines, entraînement à revoir, messages des routines (collection notifs). */
const byClaude = s => s && s.par!=="app" && !/^src-[a-z0-9]{10,14}$/.test(s.id);
function notifEvents(){
  const ev=[];
  (S.notifs||[]).forEach(n=>ev.push({id:"n-"+n.id,date:n.date||"",t:n.titre||"Message de Claude",p:n.texte||"",go:{vue:n.vue||"ajouter",tab:n.onglet||null}}));
  const by={}; S.props.filter(p=>p.etat==="en_attente").forEach(p=>{const s=S.sources.find(x=>x.id===p.sourceId);if(byClaude(s))(by[p.sourceId]=by[p.sourceId]||[]).push(p)});
  Object.entries(by).forEach(([sid,ps])=>{const s=S.sources.find(x=>x.id===sid);ev.push({id:"p-"+sid+"-"+ps.length,date:ps.map(p=>p.cree||"").sort().pop()||s.cree||"",t:`Claude a préparé ${ps.length} proposition${ps.length>1?"s":""} à valider`,p:s.titre||"",go:{vue:"ajouter",tab:"valider"}})});
  const sg=S.metaDoc("suggestions"); if(sg?.date&&sg.auteur==="routine") ev.push({id:"sg-"+sg.date,date:sg.date,t:"Nouvelles idées de Claude",p:"Recherche de la semaine pour enrichir ta banque",go:{vue:"ajouter",tab:"idees"}});
  const an=S.metaDoc("analyse"); if(an?.date&&an.auteur==="routine") ev.push({id:"an-"+an.date,date:an.date,t:"Claude a relu toute l'application",p:`${(an.points||[]).length} améliorations proposées`,go:{vue:"ajouter",tab:"idees"}});
  if(S.loaded.trains){const d=dueCount(), day=today(); if(d) ev.push({id:"tr-"+day+"-"+d,date:day+"T08:00",t:`${d} élément${d>1?"s":""} à réviser`,p:"Trois semaines sont passées depuis ton dernier entraînement.",go:{vue:"entrainement"}})}
  if(S.loaded.contacts) dueContacts().forEach(c=>ev.push({id:"c-"+c.id+"-"+rapKey(c),date:rapKey(c),t:`Rappeler ${c.nom||"une personne"}${c.rappelHeure?" à "+fmtHeure(c.rappelHeure):""}`,p:c.motif||"Rappel prévu",go:{vue:"contacts"}}));
  return ev.filter(e=>e.date).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,40);
}
const seenIds = () => {try{return new Set(JSON.parse(store.get("nSeen","[]")))}catch{return new Set()}};
function markAllSeen(ev){const s=seenIds();ev.forEach(e=>s.add(e.id));store.set("nSeen",JSON.stringify([...s].slice(-400)))}
function drawBell(){const b=$("#n-notif");if(!b)return;const s=seenIds(),n=notifEvents().filter(e=>!s.has(e.id)).length;b.textContent=n>9?"9+":n||"";b.hidden=!n}
function openNotifs(){
  const ev=notifEvents(), s=seenIds(), canDev="Notification" in window;
  const perm=canDev?Notification.permission:"unsupported";
  openModal(`<div class="sheet-h"><b>Notifications</b><button class="btn sm ghost" data-close>Fermer</button></div>
   <div class="sheet-b">${ev.length?`<div class="nlist">${ev.map(e=>`<button class="nitem ${s.has(e.id)?"":"unread"}" data-nid="${esc(e.id)}"><span class="dot"></span><span class="nt"><b>${esc(e.t)}</b>${e.p?`<span>${esc(e.p)}</span>`:""}<small>${esc(fmtWhen(e.date))}</small></span></button>`).join("")}</div>`
      :`<div class="empty" style="padding:18px">Rien de nouveau. Les rappels et les révisions apparaîtront ici.</div>`}
     <div class="nhelp">${perm==="granted"?`<p>Les notifications de cet appareil sont activées tant que l'application est ouverte.</p>`
       :perm==="denied"||perm==="unsupported"?"":`<button class="btn sm" id="n-dev">Activer les notifications de cet appareil</button>`}
       <p>Quand l'application est fermée, aucune alerte ne part encore de cette application.</p></div></div>`);
  markAllSeen(ev); drawBell();
  document.querySelectorAll("[data-nid]").forEach(b=>b.onclick=()=>{const e=ev.find(x=>x.id===b.dataset.nid);closeModal();if(e.go.tab)S.addTab=e.go.tab;go(e.go.vue,{})});
  const dv=$("#n-dev"); if(dv) dv.onclick=async()=>{let r="denied";try{r=await Notification.requestPermission()}catch{}
    dv.outerHTML=r==="granted"?`<p>C'est activé.</p>`:`<p>Ton navigateur ne permet pas les notifications dans cette page.</p>`};
}
function fmtWhen(iso){if(!iso)return"";const d=new Date(iso.length===10?iso+"T08:00":iso), t=today();
  const day=d.toLocaleDateString("sv-SE"), h=iso.length>10&&!/T00:00/.test(iso)?" à "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}).replace(":"," h "):"";
  return (day===t?"Aujourd'hui":fmtDate(day))+h}
$("#open-notifs").onclick=openNotifs;
/* Pendant que l'app est ouverte : alerte au moment exact d'un rappel */
function liveCheck(){
  if(!S.loaded.contacts) return;
  const s=seenIds(), fresh=dueContacts().filter(c=>c.rappelHeure&&c.rappel===today()&&!s.has("live-"+c.id+"-"+rapKey(c)));
  fresh.forEach(c=>{const k="live-"+c.id+"-"+rapKey(c);s.add(k);
    const msg=`Rappeler ${c.nom||"une personne"} maintenant${c.motif?" : "+c.motif:""}`;
    toast(msg,{label:"Voir",fn:()=>go("contacts",{})}); try{navigator.vibrate?.([200,100,200])}catch{}
    try{if("Notification" in window&&Notification.permission==="granted") new Notification("Winning",{body:msg})}catch{}});
  if(fresh.length){store.set("nSeen",JSON.stringify([...s].slice(-400)));badges();if(S.view==="contacts"&&$("#modal").hidden)renderContacts()}
  else drawBell();
}
setInterval(liveCheck,30000);

/* ================= Recherche globale ================= */
function openSearch(){
  const ov=$("#overlay"), inn=$("#overlay-inner");
  inn.innerHTML=`<div class="ov-top"><b style="font-family:var(--f-display);font-size:22px">Rechercher</b><button class="btn sm" id="ov-close">Fermer</button></div>
    <div class="sbox"><input id="gq" type="search" placeholder="Une objection, un profil, un verset…" autocomplete="off"><div class="sres" id="gres"></div></div>`;
  ov.hidden=false; document.body.style.overflow="hidden"; $("#ov-close").onclick=closeOv;
  const q=$("#gq"); q.focus();
  const run=()=>{
    const t=fold(q.value.trim()), r=$("#gres");
    if(t.length<2){r.innerHTML=`<p class="muted">Tape au moins deux lettres. Tu peux aussi taper une référence, comme « Jean 3:16 ».</p>`;return}
    const p=parseRef(q.value);
    const obs=S.objections.filter(o=>fold(objText(o)).includes(t)).slice(0,12);
    const scs=[];S.etapes.forEach(e=>(e.scenarios||[]).forEach(s=>{if(fold(JSON.stringify(s)).includes(t))scs.push({e,s})}));
    const ets=S.etapes.filter(e=>fold(JSON.stringify([e.titre,e.verite,e.versets,e.versetCle,e.objectif])).includes(t));
    r.innerHTML=(p?`<h4>Bible</h4><button class="lk" data-ref="${esc(p.label)}"><b>${esc(p.label)}</b><span>Lire le passage</span></button>`:"")+
      (obs.length?`<h4>Objections</h4>${obs.map(o=>`<button class="lk" data-o="${esc(o.id)}"><b>${esc(o.titre)}</b><span>${esc(CATS[o.categorie]||"")}</span></button>`).join("")}`:"")+
      (ets.length?`<h4>Étapes</h4>${ets.map(e=>`<button class="lk" data-e="${esc(e.id)}"><b>${e.ordre}. ${esc(e.titre)}</b><span>${esc(e.phase)}</span></button>`).join("")}`:"")+
      (scs.length?`<h4>Scénarios</h4>${scs.slice(0,12).map(({e,s})=>`<button class="lk" data-e="${esc(e.id)}" data-s="${esc(s.id)}"><b>${esc(scenLabel(s))}</b><span>Étape ${e.ordre} · ${esc(e.titre)}</span></button>`).join("")}`:"")||
      `<p class="muted">Rien trouvé pour « ${esc(q.value)} ».</p>`;
    r.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{closeOv();go("objections",{objId:b.dataset.o})});
    r.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{closeOv();if(b.dataset.s)S.scen[b.dataset.e]=b.dataset.s;go("parcours",{stepId:b.dataset.e})});
  };
  q.oninput=run; run();
}
$("#open-search").onclick=openSearch;
document.addEventListener("keydown",e=>{if(e.key==="/"&&!/input|textarea|select/i.test(document.activeElement?.tagName||"")&&$("#modal").hidden){e.preventDefault();openSearch()}});

/* ================= v7 : grille des scénarios (profil · disposition · profondeur) ================= */
/* Les scénarios v5 vivent dans la collection « scenarios » (un document par étape et par profil, 9 scénarios chacun),
   pour rester sous la limite de taille d'un document. En mémoire, ils sont fusionnés dans e.scenarios ; e._old garde ceux de l'étape. */
function mergeScens(){
  const by={}; (S.scdocs||[]).forEach(d=>(d.liste||[]).forEach(s=>{(by[d.etape]=by[d.etape]||[]).push({...s,profil:s.profil||d.profil})}));
  const ord=s=>Object.keys(TONS).indexOf(s.ton)*3+Object.keys(PROFS).indexOf(s.profondeur);
  S.etapes.forEach(e=>{if(!("_old" in e))e._old=e.scenarios||[];e.scenarios=[...e._old,...(by[e.id]||[]).sort((a,b)=>ord(a)-ord(b))]});
}
function pickScen(e){
  const scens=e.scenarios||[], sel=S.sel, v5=scens.filter(isV5), olds=scens.filter(s=>!isV5(s));
  const ov=S.scen[e.id]&&scens.find(s=>s.id===S.scen[e.id]);
  if(ov) return {sc:ov,ov:true,olds,note:""};
  let sc=v5.find(s=>s.profil===sel.profil&&s.ton===sel.ton&&s.profondeur===sel.prof), note="";
  if(!sc){
    const alt=v5.find(s=>s.profil===sel.profil&&s.ton===sel.ton)||v5.find(s=>s.profil===sel.profil&&s.profondeur===sel.prof);
    const old=olds.find(s=>s.ton===sel.ton&&s.type===(RELIG[sel.profil]?"religieux":"paien"));
    if(alt){sc=alt;note=`Pas encore de version pour ce choix exact : voici « ${scenLabel(alt)} ».`}
    else if(old){sc=old;note="La nouvelle version de ce scénario est en préparation. Voici l'ancienne en attendant."}
    else{sc=olds[0]||v5[0]||null;if(sc)note="Pas encore de scénario pour ce profil : voici le plus proche."}
  }
  return {sc,ov:false,olds,note};
}
function scenSummary(e){
  const v=(e.scenarios||[]).filter(isV5), o=(e.scenarios||[]).filter(s=>!isV5(s));
  return [o.length?o.map(s=>s.ton+"/"+(s.type||"autre")).join(", "):"",
    v.length?`nouvelle grille ${v.length}/54 (${Object.keys(SPROF).map(p=>p+" "+v.filter(s=>s.profil===p).length).join(", ")})`:""].filter(Boolean).join(" ; ");
}
function missingScens(e){
  const v=(e.scenarios||[]).filter(isV5), m=[];
  if(v.length){Object.keys(SPROF).forEach(p=>Object.keys(TONS).forEach(t=>Object.keys(PROFS).forEach(q=>{if(!v.some(s=>s.profil===p&&s.ton===t&&s.profondeur===q))m.push(`${SPROF[p]} · ${TONS[t]} · ${PROF_SHORT[q]}`)})));return m}
  Object.keys(TONS).forEach(t=>Object.keys(TYPES).forEach(y=>{if(!(e.scenarios||[]).some(s=>s.ton===t&&s.type===y))m.push(TONS[t]+" · "+TYPES[y].toLowerCase())}));
  return m;
}
function citBtn(c,i){return `<button class="cit" data-cit="${i}"><q>${esc(c.texte)}</q><cite><b style="font-weight:600">${esc(c.source||c.ref||"")}</b><span>Montrer</span></cite></button>`}
function citItems(l){return (l||[]).map(c=>({titre:c.ref||c.source,texte:c.texte,source:c.source&&c.source!==c.ref?c.source:"",url:c.url,ref:parseRef(c.ref)?c.ref:null}))}

/* ================= v7 : montrer en grand ================= */
function openShow(items,i=0){
  if(!items||!items.length) return;
  $("#present")?.remove();
  const el=document.createElement("div"); el.id="present"; el.className="present"; el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); document.body.appendChild(el);
  let k=Math.max(0,Math.min(i,items.length-1)), fs=store.get("pfs",32), x0=null;
  const close=()=>{el.remove();document.removeEventListener("keydown",key,true)};
  const key=ev=>{if(!el.isConnected)return document.removeEventListener("keydown",key,true);
    if(ev.key==="Escape"){ev.stopPropagation();ev.preventDefault();close()}
    else if(ev.key==="ArrowRight"&&k<items.length-1){k++;draw()} else if(ev.key==="ArrowLeft"&&k>0){k--;draw()}};
  document.addEventListener("keydown",key,true);
  el.ontouchstart=ev=>{x0=ev.touches[0].clientX};
  el.ontouchend=ev=>{if(x0==null)return;const dx=ev.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70){if(dx<0&&k<items.length-1){k++;draw()}else if(dx>0&&k>0){k--;draw()}}};
  const draw=()=>{
    const it=items[k];
    el.innerHTML=`<div class="ph"><span class="muted" style="font-size:13px">${items.length>1?`${k+1} / ${items.length}`:""}</span>
       <div style="display:flex;gap:6px"><button class="btn sm" data-fs="-4" aria-label="Texte plus petit">A−</button><button class="btn sm" data-fs="4" aria-label="Texte plus grand">A+</button><button class="btn sm primary" id="p-x">Fermer</button></div></div>
     <div class="pb" style="--pfs:${fs}px"><div class="pref">${esc(it.titre||it.ref||"")}</div><p class="ptx">${it.texte?esc(it.texte):`<span class="spin"></span>`}</p>
       ${it.source?`<span class="psrc">${esc(it.source)}</span>`:""}${it.url?`<a class="psrc" href="${esc(it.url)}" target="_blank" rel="noopener">Ouvrir la source ↗</a>`:""}</div>
     ${items.length>1?`<div class="pf"><button class="btn" id="p-prev" ${k?"":"disabled"}>← Précédent</button><button class="btn" id="p-next" ${k<items.length-1?"":"disabled"}>Suivant →</button></div>`:""}`;
    el.querySelector("#p-x").onclick=close;
    el.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{fs=Math.max(18,Math.min(64,fs+(+b.dataset.fs)));store.set("pfs",fs);el.querySelector(".pb").style.setProperty("--pfs",fs+"px")});
    const pv=el.querySelector("#p-prev"), nx=el.querySelector("#p-next"); if(pv)pv.onclick=()=>{k--;draw()}; if(nx)nx.onclick=()=>{k++;draw()};
    if(!it.texte&&it.ref&&!it.loading){it.loading=true;
      loadBible().then(d=>{const p=parseRef(it.ref),r=p&&lookup(d,p);it.texte=r?r.sel.map(v=>(r.sel.length>1?v.n+" ":"")+v.t).join(" "):"Référence introuvable dans la Bible Segond.";it.source=it.source||"Louis Segond 1910"})
        .catch(()=>{it.texte="La Bible n'a pas pu être chargée. Vérifie ta connexion."}).finally(()=>{it.loading=false;if(items[k]===it&&el.isConnected)draw()})}
  };
  draw();
}

/* ================= v7 : popup d'une étape du parcours ================= */
const I_USER=`<svg class="i" viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/></svg>`;
const I_BOOK=`<svg class="i" viewBox="0 0 24 24"><path d="M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/></svg>`;
const I_QUOTE=`<svg class="i" viewBox="0 0 24 24"><path d="M6 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/></svg>`;
const I_ARROW=`<svg class="i" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
function stepVerses(e){const {sc}=pickScen(e);return [...new Set([e.versetCle?.ref,...(e.versets||[]),...(sc?.versets||[])].filter(Boolean))]}
function objItems(o){
  const it=[];
  (o.sources||[]).forEach(s=>{if(s.extrait)it.push({titre:s.titre,texte:s.extrait,source:s.detail||"",url:s.url})});
  (o.citations||[]).forEach(c=>{if(c.texte)it.push({titre:[c.auteur,c.source].filter(Boolean).join(", ")||"Citation",texte:c.texte,url:c.url})});
  argsOf(o).forEach(a=>(a.citations||[]).forEach(c=>{if(c.texte&&!it.some(x=>x.texte===c.texte))it.push({titre:c.ref||c.source,texte:c.texte,source:c.source&&c.source!==c.ref?c.source:"",url:c.url})}));
  (o.versets||[]).forEach(r=>it.push({titre:r,ref:r}));
  return it;
}
function openStepMenu(e,view="menu",arg){
  if(!e) return;
  let title=`Étape ${e.ordre} · ${esc(e.titre)}`, body="", items=[];
  if(view==="menu"){
    const nv=stepVerses(e).length;
    body=`<p class="muted" style="margin:0 0 12px;font-size:14px">${esc(e.verite)}</p><div class="smenu">
      <button data-sm="contact">${I_USER}<b>Ajouter un contact</b><span>Une personne rencontrée à cette étape</span></button>
      <button data-sm="verses">${I_BOOK}<b>Montrer un verset</b><span>${nv} verset${nv>1?"s":""}, en grand à l'écran</span></button>
      <button data-sm="refs">${I_QUOTE}<b>Références pour les objections</b><span>Coran, historiens, Catéchisme, à montrer</span></button>
      <button data-sm="open">${I_ARROW}<b>Ouvrir l'étape</b><span>Scénarios et questions</span></button></div>`;
  }else if(view==="verses"){
    title="Montrer un verset"; items=stepVerses(e).map(r=>({titre:r,ref:r}));
    body=items.map((x,i)=>`<button class="lk" data-vi="${i}"><b>${esc(x.ref)}</b><small data-vsn="${i}"></small></button>`).join("")||`<p class="muted">Aucun verset pour cette étape.</p>`;
  }else if(view==="refs"){
    title="Références pour les objections";
    body=`<input class="sm-q" id="sm-q" type="search" placeholder="Chercher : Coran 19:33, Tacite, purgatoire…" value="${esc(S.smq||"")}" aria-label="Chercher une objection"><div id="sm-list"></div>`;
  }else if(view==="obj"){
    const o=objOf(arg); title=esc(o?.titre||"Objection"); items=o?objItems(o):[];
    body=(items.length?`<p class="muted" style="margin:0 0 10px;font-size:13.5px">Touche un élément pour l'afficher en grand et le montrer.</p>`+items.map((x,i)=>`<button class="lk" data-oi="${i}"><b>${esc(x.titre)}</b><small>${x.texte?esc(x.texte.slice(0,150))+(x.texte.length>150?"…":""):"Verset · Louis Segond"}</small></button>`).join("")
      :`<p class="muted">Cette fiche n'a pas encore de citation ni de source.</p>`)+(o?`<button class="btn sm ghost" data-sm="fiche" style="margin-top:6px">Ouvrir la fiche complète</button>`:"");
  }
  openModal(`<div class="sheet-h"><b>${title}</b><div style="display:flex;gap:6px;flex:none">${view!=="menu"?`<button class="btn sm ghost" data-sm="back">← Retour</button>`:""}<button class="btn sm ghost" data-close>Fermer</button></div></div><div class="sheet-b">${body}</div>`);
  const m=$("#modal");
  m.querySelectorAll("[data-sm]").forEach(b=>b.onclick=()=>{const a=b.dataset.sm;
    if(a==="back") openStepMenu(e,view==="obj"?"refs":"menu");
    else if(a==="open"){closeModal();requestAnimationFrame(()=>$("#step")?.scrollIntoView({block:"start",behavior:"smooth"}))}
    else if(a==="contact"){if(!S.db||!S.uid){toast("Il faut être connecté à ton compte pour enregistrer un contact.");return}closeModal();openContact(null,{etape:e.id})}
    else if(a==="fiche"){closeModal();go("objections",{objId:arg})}
    else openStepMenu(e,a)});
  if(view==="verses"){
    m.querySelectorAll("[data-vi]").forEach(b=>b.onclick=()=>openShow(items,+b.dataset.vi));
    loadBible().then(d=>items.forEach((x,i)=>{const p=parseRef(x.ref),r=p&&lookup(d,p),el=m.querySelector(`[data-vsn="${i}"]`);if(el&&r){const t=r.sel.map(v=>v.t).join(" ");el.textContent=t.length>130?t.slice(0,130)+"…":t}})).catch(()=>{});
  }
  if(view==="obj") m.querySelectorAll("[data-oi]").forEach(b=>b.onclick=()=>openShow(items,+b.dataset.oi));
  if(view==="refs"){
    const q=$("#sm-q"), linked=new Set(objectionsForStep(e.id).map(x=>x.o.id));
    const draw=()=>{S.smq=q.value; const t=fold(q.value.trim());
      const list=S.objections.filter(o=>objItems(o).length&&(!t||fold(objText(o)).includes(t)))
        .sort((a,b)=>(linked.has(b.id)-linked.has(a.id))||String(a.titre).localeCompare(String(b.titre),"fr"));
      const row=o=>{const n=objItems(o).length;return `<button class="lk" data-o="${esc(o.id)}"><b>${esc(o.titre)}</b><small>${esc(CATS[o.categorie]||"")} · ${n} élément${n>1?"s":""} à montrer</small></button>`};
      const a=list.filter(o=>linked.has(o.id)), b=list.filter(o=>!linked.has(o.id));
      const box=$("#sm-list");
      box.innerHTML=((a.length?`<div class="sm-h">Liées à cette étape</div>${a.map(row).join("")}`:"")+(b.length?`<div class="sm-h">${a.length?"Toutes les autres":"Toutes les objections"}</div>${b.map(row).join("")}`:""))||`<p class="muted">Aucune objection ne correspond.</p>`;
      box.querySelectorAll("[data-o]").forEach(x=>x.onclick=()=>openStepMenu(e,"obj",x.dataset.o));
    };
    q.oninput=draw; draw();
  }
}

/* ================= v7 : message de relance (WhatsApp ou SMS, jamais envoyé d'ici) ================= */
function sinceTxt(iso){if(!iso)return "";const d=Math.round((Date.now()-Date.parse(iso))/DAY);return d<=0?"aujourd'hui":d===1?"hier":d<7?`il y a ${d} jours`:d<14?"la semaine dernière":`le ${fmtDate(iso)}`}
function relanceTemplate(c,sig,vous){
  const p=String(c.nom||"").trim().split(/\s+/)[0]||"", T=(a,b)=>vous?b:a, m=fold(c.motif||"");
  const corps=/bible|lire|testament/.test(m)?T("J'aimerais qu'on prenne un moment pour lire un passage de la Bible ensemble. Tu serais disponible cette semaine ?","J'aimerais que nous prenions un moment pour lire un passage de la Bible ensemble. Seriez-vous disponible cette semaine ?")
    :/eglise|culte|groupe/.test(m)?T("Dimanche on se retrouve à l'église, tu es le bienvenu. Tu veux que je t'envoie l'adresse et l'heure ?","Dimanche nous nous retrouvons à l'église, vous êtes le bienvenu. Voulez-vous que je vous envoie l'adresse et l'heure ?")
    :/prier|priere/.test(m)?T("Je prie pour toi. Y a-t-il quelque chose pour lequel tu aimerais que je prie en particulier ?","Je prie pour vous. Y a-t-il quelque chose pour lequel vous aimeriez que je prie en particulier ?")
    :/question/.test(m)?T("J'ai repensé à ta question de l'autre jour et j'ai une réponse qui devrait t'intéresser. On en parle ?","J'ai repensé à votre question de l'autre jour et j'ai une réponse qui devrait vous intéresser. Pouvons-nous en parler ?")
    :/bapteme/.test(m)?T("J'aimerais reparler avec toi du baptême et de ce que veut dire suivre Jésus. On se voit quand ?","J'aimerais reparler avec vous du baptême et de ce que veut dire suivre Jésus. Quand pourrions-nous nous voir ?")
    :c.decision?T("Comment tu vas depuis ta décision de suivre Jésus ? J'aimerais t'aider à bien démarrer. On se voit cette semaine ?","Comment allez-vous depuis votre décision de suivre Jésus ? J'aimerais vous aider à bien démarrer. Pouvons-nous nous voir cette semaine ?")
    :T("Je repensais à notre discussion et je voulais prendre de tes nouvelles. Comment tu vas ?","Je repensais à notre discussion et je voulais prendre de vos nouvelles. Comment allez-vous ?");
  const q=sinceTxt(c.date);
  return `Bonjour${p?" "+p:""} ! C'est ${sig||"moi"}, on a discuté ensemble${q?" "+q:""}. ${corps} Que Dieu ${T("te","vous")} bénisse.`;
}
function openRelance(c){
  if(!c) return;
  const t=telDigits(c.tel); let sig=store.get("sig","Luther"), vous=store.get("vous",false), touched=false, ctrl=null, gen=false;
  openModal(`<div class="sheet-h"><b>Message pour ${esc(c.nom||"cette personne")}</b><button class="btn sm ghost" data-close>Fermer</button></div>
   <div class="sheet-b form relmsg">
     <p class="muted" style="margin:0;font-size:13.5px">Rien n'est envoyé d'ici : WhatsApp ou Messages s'ouvre avec le texte prêt, et tu peux encore le modifier avant d'appuyer sur Envoyer.</p>
     <label>Message <small id="rm-st"></small><textarea id="rm-t"></textarea></label>
     <div class="row2"><label>Signé<input id="rm-sig" value="${esc(sig)}" autocomplete="off"></label>
       <label>Forme<select id="rm-vous"><option value="0" ${vous?"":"selected"}>Tutoiement</option><option value="1" ${vous?"selected":""}>Vouvoiement</option></select></label></div>
     ${S.sample?`<button type="button" class="btn sm" id="rm-ai" style="justify-self:start">${SPARK}Proposer un autre message</button>`:""}
   </div>
   <div class="sheet-f"><button class="btn sm" id="rm-copy">Copier</button><div class="relbtns"><a class="btn sm" id="rm-sms" target="_blank" rel="noopener">${SMS} SMS</a><a class="btn sm primary" id="rm-wa" target="_blank" rel="noopener">${WA} WhatsApp</a></div></div>`);
  const ta=$("#rm-t"), st=$("#rm-st");
  const links=()=>{const b=encodeURIComponent(ta.value);$("#rm-wa").href=`https://wa.me/${waNumber(t)}?text=${b}`;$("#rm-sms").href=`sms:${t}${/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)?"&":"?"}body=${b}`};
  const set=v=>{ta.value=v;links()};
  const clean=x=>String(x||"").trim().replace(/^["«»“”\s]+|["«»“”\s]+$/g,"");
  const ai=async()=>{
    if(!S.sample){set(relanceTemplate(c,sig,vous));return}
    ctrl?.abort(); ctrl=new AbortController(); gen=true; st.innerHTML=`<span class="spin"></span>Claude écrit…`; const rb=$("#rm-ai"); if(rb) rb.disabled=true;
    const e=etape(c.etape), p=String(c.nom||"").trim().split(/\s+/)[0]||"";
    try{
      const out=await S.sample(`Tu aides ${sig||"un évangéliste"}, évangéliste chrétien évangélique à Montréal, à relancer une personne rencontrée en évangélisation. Écris UN message court (2 à 4 phrases) pour WhatsApp ou SMS : naturel, chaleureux, simple, sans jargon, 0 ou 1 emoji. ${vous?"Vouvoie":"Tutoie"} la personne. Commence par « Bonjour${p?" "+p:""} ! C'est ${sig||"moi"} ». Rappelle brièvement la rencontre, donne une raison concrète de reprendre contact selon le motif et les notes, puis propose une suite simple (une question ou un moment). Si elle a pris une décision pour Christ, encourage-la. Ne sois ni insistant ni culpabilisant. Ne parle jamais d'application ni de notes.
Personne : prénom « ${p||"inconnu"} » ; profil : ${c.profil||"inconnu"} ; ouverture : ${TONS[c.ton]||"inconnue"} ; conversation allée jusqu'à : ${e?`étape ${e.ordre}, ${e.titre} (${e.verite})`:"juste abordée"} ; décision pour Christ : ${c.decision?"oui":"non"} ; traité donné : ${c.traite?"oui":"non"} ; rencontrée ${sinceTxt(c.date)||"récemment"} ; motif du rappel : ${c.motif||"prendre des nouvelles"}.
Notes de l'évangéliste : ${String(c.notes||"aucune").slice(0,1500)}
Derniers suivis : ${(c.suivi||[]).slice(-3).map(x=>`${fmtDate(x.date)} ${x.motif||""} ${x.note||""}`).join(" / ")||"aucun"}
Réponds uniquement avec le texte du message, sans guillemets.`,{signal:ctrl.signal,onText:({text})=>{if(!touched&&ta.isConnected)set(clean(text))}});
      if(!touched&&ta.isConnected) set(clean(out?.text)); st.textContent="Proposé par Claude, modifiable";
    }catch(err){if(err?.code!=="cancelled"){st.textContent="";toast(aiErr(err))}}
    const rb2=$("#rm-ai"); if(rb2) rb2.disabled=false;
  };
  set(relanceTemplate(c,sig,vous));
  ta.oninput=()=>{touched=true;links()};
  $("#rm-sig").oninput=ev=>{const n=ev.target.value.trim();store.set("sig",n);if(!touched&&!gen)set(relanceTemplate(c,n,vous));else set(ta.value.replace("C'est "+sig,"C'est "+n));sig=n};
  $("#rm-vous").onchange=ev=>{vous=ev.target.value==="1";store.set("vous",vous);if(!touched){if(gen)ai();else set(relanceTemplate(c,sig,vous))}};
  $("#rm-copy").onclick=async()=>{try{await navigator.clipboard.writeText(ta.value);toast("Message copié")}catch{ta.select();toast("Texte sélectionné : copie-le")}};
  const rb=$("#rm-ai"); if(rb) rb.onclick=()=>{touched=false;ai()};
  if(S.sample) ai();
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-cmsg]");if(!b)return;e.preventDefault();e.stopPropagation();const c=S.contacts.find(x=>x.id===b.dataset.cmsg);if(c)openRelance(c)});

/* ================= v7 : simulation, niveaux et langues ================= */
const SIM_LVL={facile:["Facile · ouverte","NIVEAU FACILE : tu es plutôt ouverte et curieuse ; tu poses des questions sincères et tu reconnais vite une bonne réponse."],
  reel:["Réaliste","NIVEAU RÉALISTE : tu réagis comme une vraie personne de ce profil, avec ses hésitations et ses objections habituelles."],
  difficile:["Difficile · résiste","NIVEAU DIFFICILE : tu es fermée ; tu contre-attaques avec les meilleurs arguments de ton camp, tu changes de sujet quand une question te gêne, et tu ne concèdes un point que devant une question précise ou un fait solide."],
  expert:["Expert · apologète","NIVEAU EXPERT : tu es un apologète bien préparé de ton camp ; tu cites tes sources avec précision (versets, sourates, historiens, documents), tu relèves chaque faiblesse logique ou erreur de référence, et tu ne concèdes que ce qui est vraiment démontré."]};
const SIM_LANGS={fr:["Français","fr-CA"],en:["Anglais","en-US"],es:["Espagnol","es-ES"],pt:["Portugais","pt-BR"],ar:["Arabe","ar-SA"],ht:["Créole haïtien","ht-HT"],sw:["Swahili","sw-KE"],de:["Allemand","de-DE"],it:["Italien","it-IT"]};
try{window.speechSynthesis?.getVoices()}catch{}

/* ================= v7 : ouverture instantanée (copie locale) ================= */
const IDB={p:null,
  db(){if(!this.p)this.p=new Promise((res,rej)=>{try{const r=indexedDB.open("winning-chemin",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error("blocked"))}catch(e){rej(e)}});return this.p},
  async get(k){try{const d=await this.db();return await new Promise((res,rej)=>{const q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}catch{return undefined}},
  async set(k,v){try{const d=await this.db();await new Promise((res,rej)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)})}catch{}}
};
async function hydrate(){
  const snap=await Promise.race([IDB.get("snap"),new Promise(r=>setTimeout(r,1500))]);
  if(!snap||S.live) return;
  ["etapes","objections","sources","props","trains","meta","notifs","scdocs","argdocs"].forEach(k=>{if(Array.isArray(snap[k])){S[k]=snap[k];S.loaded[k]=true}});
  if(snap.uid&&Array.isArray(snap.contacts)){S.contacts=snap.contacts;S.sorties=snap.sorties||[];S.crm=snap.crm||{};S.loaded.contacts=true;S.uid=snap.uid}
  S.cachedAt=snap.t; mergeScens(); render();
}
function saveSnap(){
  clearTimeout(saveSnap.h);
  saveSnap.h=setTimeout(()=>{try{
    const plain=x=>JSON.parse(JSON.stringify(x??null));
    IDB.set("snap",plain({t:Date.now(),etapes:S.etapes.map(e=>{const {_old,...r}=e;return {...r,scenarios:_old||r.scenarios||[]}}),objections:S.objections,sources:S.sources,props:S.props,trains:S.trains,meta:S.meta,notifs:S.notifs,scdocs:S.scdocs,argdocs:S.argdocs,
      ...(S.uid?{uid:S.uid,contacts:S.contacts,sorties:S.sorties,crm:S.crm}:{})}));
  }catch{}},2000);
}


/* ================= v8 : chaque objection -> liste d'arguments -> fiche complète par argument ================= */
/* Les fiches d'arguments vivent dans la collection « arguments » (un document par objection : {id, objection, liste:[…], maj}).
   Tant qu'une objection n'a pas de fiches complètes, ses anciens arguments (titre + texte) sont listés tels quels. */
const CHEV=`<svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`;
function argsOf(o){const d=(S.argdocs||[]).find(x=>x.id===o.id);return d&&Array.isArray(d.liste)?d.liste:[]}
function argList(o){const f=argsOf(o);return f.length?f:(o.arguments||[]).map((a,i)=>({id:"a"+(i+1),titre:a.titre,texte:a.texte,legacy:true}))}
const isFullArg=a=>!!a&&!a.legacy;
const argFlow=(d,)=>{d=d||{};return [...(d.points||[]),d.conclusion||""].join(" ")};
function argText(a){return [a.titre,a.resume,a.reponse30,(a.questions||[]).join(" "),argFlow(a.deroulement),a.script,(a.scripts||[]).map(s=>s.nom+" "+s.script).join(" "),a.analogie,a.pont,(a.citations||[]).map(c=>c.texte+" "+c.source+" "+c.ref).join(" "),(a.versets||[]).join(" ")].filter(Boolean).join(" \n ")}
const firstSent=t=>{const s=String(t||"").replace(/\s+/g," ").trim().split(/(?<=[.!?»])\s/)[0]||"";return s.length>150?s.slice(0,147)+"…":s};
function argListHTML(o){
  const L=argList(o);
  return `<div class="sec"><h3>Arguments pour répondre${L.length?` <span class="muted" style="font-weight:400;text-transform:none;letter-spacing:0">· ${L.length}, touche-en un pour voir sa fiche</span>`:""}</h3>
    ${L.length?`<div class="arglist">${L.map((a,i)=>`<button class="argc${a.legacy?" simple":""}" data-arg="${esc(a.id)}"><span class="n">${i+1}</span><div><b>${esc(a.titre)}</b><span class="s">${esc(a.legacy?firstSent(a.texte):(a.resume||firstSent(a.reponse30)))}</span></div>${CHEV}</button>`).join("")}</div>`:`<p class="muted" style="margin:0">Aucun argument pour l'instant.</p>`}
    <button class="btn sm ghost" id="arg-new" style="margin-top:10px">+ Ajouter un argument</button></div>`;
}
const argObj=(o,a,id)=>({...o,id,reponseCourte:a.reponse30,methode:a.questions||[],analogie:a.analogie,pont:a.pont,versets:a.versets||[],script:a.script,scripts:a.scripts||[],citations:[],sources:[],arguments:[],rebonds:[]});
function flowHTML(d){
  d=d||{}; const pts=d.points||[], et=d.forme==="etapes";
  if(!pts.length&&!d.conclusion) return "";
  return `<ol class="flow">${pts.map((p,i)=>`<li><span class="k">${et?"Étape":"Prémisse"} ${i+1}</span><p>${rich(p)}</p></li>`).join("")}${d.conclusion?`<li class="concl"><span class="k">${et?"Conclusion":"Donc"}</span><p>${rich(d.conclusion)}</p></li>`:""}</ol>`;
}
function argHTML(o,L,k){
  const a=L[k];
  const nav=`<div class="argnav"><button class="btn ghost" id="arg-back">← Les arguments</button>
    <div style="display:flex;gap:6px;align-items:center"><span class="muted" style="font-size:13px">${k+1} / ${L.length}</span>
      <button class="btn" id="arg-prev" ${k?"":"disabled"} aria-label="Argument précédent">‹</button><button class="btn" id="arg-next" ${k<L.length-1?"":"disabled"} aria-label="Argument suivant">›</button></div></div>`;
  if(a.legacy) return `${nav}<div class="fiche"><article><div class="meta"><span class="cat c-${esc(o.categorie)}">${esc(CATS[o.categorie]||o.categorie)}</span></div>
    <p class="muted" style="margin:0 0 4px">${esc(o.titre)}</p><h2>${esc(a.titre)}</h2><div class="sec"><p style="font-size:17px;line-height:1.6;margin:0">${rich(a.texte)}</p></div>
    <p class="muted">Cet argument n'a pas encore de fiche complète (réponse en 30 secondes, déroulement, script…). Utilise « Ajouter un argument » sur la fiche pour en créer une.</p></article></div>`;
  const sc=argObj(o,a,o.id+"~"+a.id);
  return `${nav}<div class="fiche"><article>
    <div class="meta"><span class="cat c-${esc(o.categorie)}">${esc(CATS[o.categorie]||o.categorie)}</span></div>
    <p class="muted" style="margin:0 0 4px">${esc(o.titre)}</p>
    <h2>${esc(a.titre)}</h2>
    ${a.resume?`<p class="lead">${esc(a.resume)}</p>`:""}
    <div class="short"><h4>Réponse en 30 secondes</h4><p>${rich(a.reponse30)}</p></div>
    ${(a.questions||[]).length?`<div class="sec"><h3>Les questions à poser</h3><ol class="qs">${a.questions.map(q=>`<li>${rich(q)}</li>`).join("")}</ol></div>`:""}
    ${flowHTML(a.deroulement)?`<div class="sec"><h3>Le déroulement de l'argument</h3>${flowHTML(a.deroulement)}</div>`:""}
    ${a.script?scriptSecHTML(sc):""}
    ${a.analogie?`<div class="sec"><h3>Analogie</h3><p style="margin:0;font-family:var(--f-display);font-size:18px">${rich(a.analogie)}</p></div>`:""}
    ${(a.citations||[]).length?`<div class="sec"><h3>Citations à montrer</h3><div class="cits">${a.citations.map((c,i)=>citBtn(c,i)).join("")}</div></div>`:""}
    ${a.pont?`<div class="sec"><h3>Pont vers l'Évangile</h3><div class="bridge"><p>${rich(a.pont)}</p></div></div>`:""}
  </article>
  <aside class="side">
    <button class="btn primary" id="conv" style="justify-content:center;padding:12px">Mode conversation</button>
    ${S.sample?`<button class="btn" id="sim-o" style="justify-content:center;padding:10px">${SPARK}Simuler avec Claude</button>`:""}
    ${(a.versets||[]).length?`<div class="card" style="padding:14px"><div class="linked" style="margin:0"><h3>Versets</h3><div class="refs">${refLinks(a.versets,"arg:"+o.id)}</div></div></div>`:""}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn sm" id="edit-arg">Modifier</button>
      ${S.sample?`<button class="btn sm" id="ai-arg">${SPARK}Corriger avec l'IA</button>`:""}
    </div>
  </aside></div>`;
}
function bindArg(o,L,k){
  const a=L[k], to=id=>go("objections",{objId:o.id,argId:id});
  $("#arg-back").onclick=()=>to(null);
  const pv=$("#arg-prev"), nx=$("#arg-next"); if(pv&&k) pv.onclick=()=>to(L[k-1].id); if(nx&&k<L.length-1) nx.onclick=()=>to(L[k+1].id);
  if(a.legacy) return;
  const sc=argObj(o,a,o.id+"~"+a.id);
  bindScriptSec(sc,()=>genArgScripts(o,a));
  const items=citItems(a.citations); document.querySelectorAll("#v-objections [data-cit]").forEach(b=>b.onclick=()=>openShow(items,+b.dataset.cit));
  $("#conv").onclick=()=>openConv({...argObj(o,a,o.id+"~"+a.id),titre:a.titre});
  const sim=$("#sim-o"); if(sim) sim.onclick=()=>openSim({kind:"obj",o:argObj(o,a,o.id)});
  $("#edit-arg").onclick=()=>{S.edit={kind:"arg",objId:o.id,argId:a.id,draft:a};renderObjections();document.getElementById("defile").scrollTo({top:0})};
  const ai=$("#ai-arg"); if(ai) ai.onclick=()=>aiRevise("argument",a,o);
}
const ARK=["id","titre","resume","reponse30","questions","deroulement","script","scripts","analogie","citations","pont","versets"];
const stripArg=a=>pick(a,ARK.filter(k=>k!=="id"));
function cleanArg(r){const a=pick(r||{},ARK);
  ["id","titre","resume","reponse30","script","analogie","pont"].forEach(k=>{if(a[k]!=null)a[k]=String(a[k])});
  ["questions","versets"].forEach(k=>{if(a[k]!==undefined)a[k]=cleanList(a[k]).map(String)});
  if(a.deroulement!==undefined){const d=a.deroulement||{};a.deroulement={forme:d.forme==="etapes"?"etapes":"syllogisme",points:cleanList(d.points).map(String),conclusion:String(d.conclusion||"")}}
  if(a.citations!==undefined)a.citations=cleanList(a.citations).filter(c=>c&&c.texte).map(c=>({texte:String(c.texte),source:String(c.source||""),ref:String(c.ref||""),...(c.url?{url:String(c.url)}:{})}));
  if(a.scripts!==undefined)a.scripts=cleanList(a.scripts).filter(x=>x&&x.nom&&x.script).map(x=>({nom:String(x.nom),quand:String(x.quand||""),script:String(x.script)}));
  return a}
const ARG_RULES=`Tu écris la fiche d'UN argument de réponse à l'objection. Elle contient : un titre clair, un résumé d'une phrase, la réponse en 30 secondes (3 à 5 phrases directes avec la référence clé), 2 à 4 questions simples et directes qui amènent la personne à dire la conclusion elle-même, le déroulement logique (forme « syllogisme » : 2 ou 3 prémisses puis la conclusion ; ou « etapes » : 3 à 5 étapes qui s'enchaînent puis la conclusion), un script complet (POINT/Q/LUI/MOI/NOTE, la personne résiste, finit par une NOTE « Si elle esquive »), deux autres versions du script (« Express · 30 secondes » et « Aiguisée »), une analogie concrète, 2 à 5 citations à montrer avec leur référence, et le pont vers l'Évangile (péché, croix, grâce seule par la foi seule). Style : doux mais tranchant, dans l'esprit de Ray Comfort (questions directes, la conscience, la Loi avant la grâce).`;
function argSchemaTxt(){return `{"titre":"","resume":"","reponse30":"","questions":[""],"deroulement":{"forme":"syllogisme|etapes","points":[""],"conclusion":""},"script":"POINT: …\\nQ: …\\nLUI: …","scripts":[{"nom":"Express · 30 secondes","quand":"","script":"POINT: …"},{"nom":"Aiguisée","quand":"","script":"POINT: …"}],"analogie":"","citations":[{"texte":"","source":"","ref":"","url":""}],"pont":"","versets":[""]}`}
function argPreviewHTML(r){
  return `<div class="card"><div class="eyebrow">Proposition</div><h2 style="font-size:24px;margin:6px 0">${esc(r.titre||"")}</h2><div class="short" style="margin:10px 0"><p>${esc(r.reponse30||"")}</p></div>
    ${(r.questions||[]).length?`<ol class="qs">${r.questions.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`:""}${flowHTML(r.deroulement)}
    ${r.script?`<div style="margin-top:12px">${dialogHTML(r.script,false,"prev")}</div>`:""}</div>`;
}
async function writeArgs(o,list){
  if(!S.db){toast("La base n'est pas disponible ici.");return false}
  try{const doc={id:o.id,objection:o.id,liste:list.filter(isFullArg).map(cleanArg),maj:new Date().toISOString()};
    await S.db.doc("arguments/"+o.id).set(doc);
    S.argdocs=[...(S.argdocs||[]).filter(d=>d.id!==o.id),doc]; saveSnap(); return true}
  catch(err){writeErr(err);return false}
}
async function genArgScripts(o,a){
  const sid=o.id+"~"+a.id; S.genScripts=sid; renderObjections();
  try{
    const out=await S.sample.json(`${RULES}\n\n${ARG_RULES}\n\nObjection : ${o.titre}. ${o.resume}\nFiche de l'argument (JSON) :\n${JSON.stringify(stripArg(a)).slice(0,20000)}\n\nÉcris 3 versions différentes du script de CET argument, choisies pour ce qui servira le mieux l'évangéliste (par exemple « Express · 30 secondes », « Aiguisée », « Douce »). Chaque version suit la méthode POINT/Q/LUI/MOI/NOTE et finit par une NOTE « Si elle esquive ».\nRéponds uniquement en JSON : {"scripts":[{"nom":"…","quand":"une phrase","script":"POINT: …\\nQ: …\\nLUI: …"}]}`);
    const sc=(Array.isArray(out?.scripts)?out.scripts:[]).filter(s=>s&&s.nom&&s.script).map(s=>({nom:String(s.nom),quand:String(s.quand||""),script:String(s.script)}));
    if(!sc.length) throw {code:"invalid_json"};
    if(await writeArgs(o,argList(o).map(x=>x.id===a.id?{...a,scripts:sc}:x))){S.scriptSel[sid]=1;toast(`${sc.length} versions ajoutées`)}
  }catch(err){toast(aiErr(err))}
  S.genScripts=null; if(S.view==="objections")renderObjections();
}
function argFormHTML(ed){
  const o=objOf(ed.objId), a={titre:"",resume:"",reponse30:"",questions:[],deroulement:{forme:"syllogisme",points:[],conclusion:""},script:"POINT: \nQ: \nLUI: \nMOI: \nNOTE: Si elle esquive : ",scripts:[],analogie:"",citations:[],pont:"",versets:[],...(ed.draft||{})};
  const d=a.deroulement||{forme:"syllogisme",points:[]};
  return `<h2 style="font-size:28px;margin-bottom:6px">${ed.argId?"Modifier l'argument":"Nouvel argument"}</h2><p class="muted" style="margin:0 0 16px">${esc(o.titre)}</p>
  <form class="form" id="arg-form">
    <label>Titre de l'argument<input id="a-titre" required value="${esc(a.titre)}" placeholder="Le Coran confirme l'Évangile"></label>
    <label>Résumé <small>Une phrase, affichée dans la liste</small><textarea id="a-res">${esc(a.resume)}</textarea></label>
    <label>Réponse en 30 secondes<textarea id="a-30">${esc(a.reponse30)}</textarea></label>
    <label>Questions à poser <small>Une par ligne, dans l'ordre</small><textarea id="a-q">${esc((a.questions||[]).join("\n"))}</textarea></label>
    <div class="row2">
      <label>Déroulement<select id="a-forme"><option value="syllogisme" ${d.forme!=="etapes"?"selected":""}>Prémisses puis « Donc »</option><option value="etapes" ${d.forme==="etapes"?"selected":""}>Étapes 1, 2, 3</option></select></label>
      <label>Conclusion<input id="a-concl" value="${esc(d.conclusion||"")}" placeholder="Donc…"></label>
    </div>
    <label>Points du déroulement <small>Un par ligne : prémisse 1, prémisse 2… ou étape 1, étape 2…</small><textarea id="a-pts">${esc((d.points||[]).join("\n"))}</textarea></label>
    <label>Script <small>POINT: · Q: · LUI: · MOI: · NOTE: en début de ligne</small><textarea id="a-script" class="tall">${esc(a.script)}</textarea></label>
    <label>Autres versions du script <small>Chaque version commence par une ligne « ## Nom | quand l'utiliser »</small><textarea id="a-scripts" class="tall">${esc((a.scripts||[]).map(x=>"## "+x.nom+(x.quand?" | "+x.quand:"")+"\n"+x.script).join("\n\n"))}</textarea></label>
    <label>Analogie<textarea id="a-ana">${esc(a.analogie)}</textarea></label>
    <label>Citations à montrer <small>Une par ligne : texte | source | référence | lien</small><textarea id="a-cit" class="tall">${esc((a.citations||[]).map(c=>[c.texte,c.source,c.ref,c.url].map(x=>String(x||"").replace(/\|/g,"/")).join(" | ")).join("\n"))}</textarea></label>
    <label>Pont vers l'Évangile<textarea id="a-pont">${esc(a.pont)}</textarea></label>
    <label>Versets <small>Un par ligne</small><textarea id="a-vers">${esc((a.versets||[]).join("\n"))}</textarea></label>
    <div class="actions">
      <div>${ed.argId?`<button type="button" class="btn danger" id="del-arg">Supprimer</button>`:""}</div>
      <div style="display:flex;gap:8px"><button type="button" class="btn" id="cancel">Annuler</button><button class="btn primary">Enregistrer</button></div>
    </div>
  </form>`;
}
function bindArgForm(ed){
  const o=objOf(ed.objId), back=()=>{S.edit=null;render()};
  $("#cancel").onclick=back; const ct=$("#cancel-top"); if(ct) ct.onclick=back;
  const del=$("#del-arg");
  if(del) del.onclick=async()=>{
    if(del.dataset.armed!=="1"){del.dataset.armed="1";del.textContent="Confirmer la suppression";return}
    if(await writeArgs(o,argList(o).filter(x=>x.id!==ed.argId))){toast("Argument supprimé");S.edit=null;go("objections",{objId:o.id,argId:null})}
  };
  $("#arg-form").onsubmit=async ev=>{
    ev.preventDefault();
    const titre=$("#a-titre").value.trim(), id=ed.argId||slug(titre).slice(0,30)+"-"+Date.now().toString(36).slice(-3);
    const pipes=v=>lines(v).map(l=>l.split("|").map(x=>x.trim()));
    const doc={id,titre,resume:$("#a-res").value.trim(),reponse30:$("#a-30").value.trim(),questions:lines($("#a-q").value),
      deroulement:{forme:$("#a-forme").value,points:lines($("#a-pts").value),conclusion:$("#a-concl").value.trim()},
      script:$("#a-script").value.trim(),
      scripts:$("#a-scripts").value.split(/^## /m).map(b=>b.trim()).filter(Boolean).map(b=>{const [h,...r]=b.split("\n");const [nom,quand=""]=h.split("|").map(x=>x.trim());return {nom,quand,script:r.join("\n").trim()}}).filter(x=>x.nom&&x.script),
      analogie:$("#a-ana").value.trim(),
      citations:pipes($("#a-cit").value).filter(p=>p[0]).map(([texte,source="",ref="",url=""])=>({texte,source,ref,...(url?{url}:{})})),
      pont:$("#a-pont").value.trim(),versets:lines($("#a-vers").value)};
    const cur=argList(o), prev=cur.find(x=>x.id===ed.argId);
    const list=ed.argId?cur.map(x=>x.id===ed.argId?{...prev,...doc}:x):[...cur,doc];
    if(await writeArgs(o,list)){toast("Argument enregistré");S.edit=null;go("objections",{objId:o.id,argId:id})}
  };
}

/* ================= Données ================= */
S.train=false;
S.sel=(v=>v&&SPROF[v.profil]&&TONS[v.ton]&&PROFS[v.prof]?v:{profil:"musulman",ton:"ouvert",prof:"essentielle"})(store.get("sel",null));
readHash(); go(S.view,{});
(async()=>{
  await hydrate();
  setTimeout(()=>loadBible().catch(()=>{}),900);
  for(let i=0;i<30&&!window.claude?.use;i++) await new Promise(r=>setTimeout(r,100));
  const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
  const [db,sample,user]=await Promise.all([use("db"),use("sample"),use("user")]);
  S.uid=user?await user.id().catch(()=>null):null;
  S.sample=sample||null; if(sample) S.caps=await sample.limits().catch(()=>null);
  if(!db){S.db=S.cachedAt?null:false;render();return}
  S.db=db;
  const map={etapes:"etapes",objections:"objections",sources:"sources",propositions:"props",entrainement:"trains",meta:"meta",notifs:"notifs",scenarios:"scdocs",arguments:"argdocs"};
  const subOne=(col,sortFn)=>db.collection(col).onSnapshot(snap=>{
    const key=map[col]; S[key]=snap.docs.map(d=>({id:d.id,...d.data()})); if(sortFn) S[key].sort(sortFn); S.loaded[key]=true; S.live=true;
    if(col==="etapes"||col==="scenarios") mergeScens(); saveSnap();
    if(!S.edit&&$("#modal").hidden&&$("#overlay").hidden) render();
    else{badges();if(col==="entrainement"&&S.simRedraw)S.simRedraw()}
  },()=>{S.loaded[map[col]]=true;render()});
  S.notifs=[]; S.loaded.notifs=false;
  subOne("etapes",(a,b)=>a.ordre-b.ordre); subOne("objections"); subOne("sources"); subOne("propositions"); subOne("entrainement"); subOne("meta"); subOne("notifs"); subOne("scenarios"); subOne("arguments");
  if(S.uid){
    const soft=()=>{if(!S.edit&&$("#modal").hidden&&$("#overlay").hidden)render();else badges()};
    db.doc(crmBase()).onSnapshot(d=>{S.crm=d.exists?{...d.data()}:{};if(S.view==="contacts"&&!$("#modal").hidden)return;soft()},()=>{});
    db.collection(crmBase()+"/contacts").onSnapshot(q=>{S.contacts=q.docs.map(d=>({id:d.id,...d.data()}));S.loaded.contacts=true;saveSnap();soft()},()=>{S.loaded.contacts=true;render()});
    db.collection(crmBase()+"/sorties").onSnapshot(q=>{S.sorties=q.docs.map(d=>({id:d.id,...d.data()}));soft()},()=>{});
  } else render();
})();
})();
