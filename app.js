const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const defaultReports = [
  {type:"lighting", title:"Poor lighting reported", loc:"Behind university block", desc:"Several lights appear to be out. Travelers recommended using the main road.", time:"12 min ago", trust:94},
  {type:"suspicious", title:"Suspicious activity", loc:"Bus stop near Gandhi Road", desc:"Community member reported an unfamiliar person approaching travelers repeatedly.", time:"31 min ago", trust:88},
  {type:"traffic", title:"Heavy traffic", loc:"GST Road junction", desc:"Slow-moving traffic is reducing visibility around the crossing.", time:"48 min ago", trust:91},
  {type:"lighting", title:"Dark stretch", loc:"Residential side street", desc:"Streetlights are intermittent after the second junction.", time:"1 hr ago", trust:86},
  {type:"suspicious", title:"Crowd disturbance", loc:"Market entrance", desc:"Police presence reported. Situation appears under control.", time:"2 hrs ago", trust:90},
  {type:"traffic", title:"Road work", loc:"Airport approach road", desc:"Temporary diversion is active; follow the marked route.", time:"3 hrs ago", trust:97}
];
const defaultGuardians = [
  {name:"Mom", phone:"+91 98••• 4210", initials:"M"},
  {name:"Dad", phone:"+91 99••• 7821", initials:"D"}
];

function getData(key, fallback){ const x=localStorage.getItem(key); return x?JSON.parse(x):fallback }
function save(key,val){localStorage.setItem(key,JSON.stringify(val))}
let reports = getData("sr_reports", defaultReports);
let guardians = getData("sr_guardians", defaultGuardians);

const icons={lighting:"💡",suspicious:"⚠️",traffic:"🚗"};
const titles={lighting:"Poor lighting",suspicious:"Suspicious activity",traffic:"Traffic warning"};

function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2500)}

function renderAlerts(){
  const list=$("#alertList");
  list.innerHTML=reports.slice(0,4).map(r=>`<div class="alert"><div class="alert-icon">${icons[r.type]}</div><div><b>${r.title}</b><small>${r.loc} • ${r.time}</small></div><span class="alert-score">${r.trust}%</span></div>`).join("");
  $("#reportCount").textContent=24+Math.max(0,reports.length-defaultReports.length);
}
function renderReports(filter="all"){
  const data=filter==="all"?reports:reports.filter(r=>r.type===filter);
  $("#reportsGrid").innerHTML=data.map(r=>`<div class="report-card"><div class="report-top"><span class="report-type">${icons[r.type]} ${titles[r.type]}</span><span class="connected">${r.trust}% trusted</span></div><h4>${r.title}</h4><div style="font-size:9px;color:#8ea0b8">📍 ${r.loc}</div><p>${r.desc}</p><div class="report-foot"><span>${r.time}</span><span>Community verified</span></div></div>`).join("");
}
function renderGuardians(){
  $("#guardianList").innerHTML=guardians.map((g,i)=>`<div class="guardian"><div class="guardian-avatar">${g.initials}</div><div class="guardian-info"><b>${g.name}</b><small>${g.phone}</small></div><span class="connected">● Connected</span><button class="text-btn remove-g" data-index="${i}">Remove</button></div>`).join("");
  $$(".remove-g").forEach(b=>b.onclick=()=>{guardians.splice(+b.dataset.index,1);save("sr_guardians",guardians);renderGuardians();toast("Guardian removed");});
}

function showPage(page){
  $$(".page").forEach(p=>p.classList.remove("active"));
  $("#"+page).classList.add("active");
  $$(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
  const names={dashboard:"Good evening, Vedant 👋",routes:"Safe Route Planner",reports:"Community Safety Reports",guardians:"Guardian Network",emergency:"Emergency Assistance",profile:"Profile & Settings"};
  $("#pageTitle").textContent=names[page]||"SafeRoute";
  window.scrollTo({top:0,behavior:"smooth"});
}
$$(".nav-item").forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$$("[data-page-link]").forEach(b=>b.onclick=()=>showPage(b.dataset.pageLink));
$("#notificationBtn").onclick=()=>toast("3 safety notifications — you're all caught up.");

function analyzeRoutes(){
  const from=$("#fromInput").value.trim()||"Current location";
  const to=$("#toInput").value.trim()||"Destination";
  const routes=[
    {name:"Safest Route",score:94,time:"28 min",distance:"12.4 km",tags:["Well-lit","High community trust","Main roads"],best:true},
    {name:"Balanced Route",score:86,time:"23 min",distance:"10.9 km",tags:["Good lighting","Moderate traffic"],best:false},
    {name:"Fastest Route",score:68,time:"19 min",distance:"9.7 km",tags:["Shortest","2 low-light areas","Higher risk"],best:false}
  ];
  $("#routeResults").innerHTML=`<div style="color:#8295ab;font-size:10px;margin:3px 0 8px">Analyzing <b style="color:#fff">${from}</b> → <b style="color:#fff">${to}</b> using 6 safety signals…</div>`+
  routes.map(r=>`<div class="route-card ${r.best?"best":""}"><div class="route-score">${r.score}</div><div><h3>${r.name} ${r.best?'<span class="tag best-tag">RECOMMENDED</span>':''}</h3><div class="route-meta"><span>⏱ ${r.time}</span><span>↗ ${r.distance}</span><span>🛡 Safety ${r.score}/100</span></div><div class="route-tags">${r.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div></div><button class="primary start-route" data-route="${r.name}">Select</button></div>`).join("");
  $$(".start-route").forEach(b=>b.onclick=()=>{toast(`${b.dataset.route} selected. Journey ready to start.`);});
}
$("#findRoutes").onclick=analyzeRoutes;

function openModal(id){$("#"+id).classList.add("open")}
function closeModals(){$$(".modal-backdrop").forEach(m=>m.classList.remove("open"))}
$$("[data-close]").forEach(b=>b.onclick=closeModals);
$$(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")}));

$("#openReport").onclick=()=>openModal("reportModal");
$("#submitReport").onclick=()=>{
  const type=$("#incidentType").value, loc=$("#incidentLocation").value.trim()||"Unknown location", desc=$("#incidentDesc").value.trim()||"Community member submitted a safety observation.";
  reports.unshift({type,title:titles[type],loc,desc,time:"Just now",trust:100});
  save("sr_reports",reports);renderReports();renderAlerts();closeModals();toast("Report submitted. Thank you for helping the community.");$("#incidentDesc").value="";
};
$$(".filter").forEach(b=>b.onclick=()=>{$$(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderReports(b.dataset.filter)});

$("#addGuardian").onclick=()=>openModal("guardianModal");
$("#submitGuardian").onclick=()=>{
  const name=$("#guardianName").value.trim(), phone=$("#guardianPhone").value.trim();
  if(!name||!phone){toast("Please enter name and phone number.");return}
  guardians.push({name,phone,initials:name.slice(0,1).toUpperCase()});save("sr_guardians",guardians);renderGuardians();closeModals();toast(`${name} added as a guardian.`);$("#guardianName").value="";$("#guardianPhone").value="";
};
$("#guardianToggle").onchange=e=>toast(e.target.checked?"Guardian protection enabled":"Guardian protection paused");

$("#sosBtn").onclick=()=>openModal("sosModal");

$("#resetDemo").onclick=()=>{
  if(confirm("Reset SafeRoute demo data?")){localStorage.removeItem("sr_reports");localStorage.removeItem("sr_guardians");reports=[...defaultReports];guardians=[...defaultGuardians];renderReports();renderAlerts();renderGuardians();toast("Demo data reset.");}
};

renderAlerts();renderReports();renderGuardians();analyzeRoutes();
