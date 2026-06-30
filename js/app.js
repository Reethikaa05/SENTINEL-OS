// ===================== BOOT SEQUENCE =====================
const bootLines = [
  "Initializing SENTINEL-OS kernel...",
  "Mounting IoT / SCADA data bus...",
  "Loading compound risk inference models...",
  "Syncing permit-to-work register...",
  "Calibrating geospatial plant layout...",
  "Connecting incident pattern knowledge graph...",
  "Arming emergency response orchestrator...",
  "All systems nominal."
];

function runBoot(){
  const fill = document.getElementById('bootFill');
  const log = document.getElementById('bootLog');
  let i = 0;
  const interval = setInterval(()=>{
    if(i < bootLines.length){
      const div = document.createElement('div');
      div.textContent = "> " + bootLines[i];
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
      fill.style.width = `${Math.round(((i+1)/bootLines.length)*100)}%`;
      i++;
    } else {
      clearInterval(interval);
      setTimeout(()=>{
        document.getElementById('bootScreen').classList.add('hidden');
        document.getElementById('app').classList.add('ready');
        startApp();
      }, 400);
    }
  }, 260);
}
document.addEventListener('DOMContentLoaded', runBoot);

// ===================== NAVIGATION =====================
function initNav(){
  const items = document.querySelectorAll('.nav-item');
  items.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      items.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
      document.getElementById('view-' + btn.dataset.view).classList.add('active');
    });
  });
}

// ===================== CLOCK =====================
function initClock(){
  function tick(){
    const d = new Date();
    document.getElementById('clock').textContent = d.toLocaleTimeString('en-IN', { hour12:false });
  }
  tick();
  setInterval(tick, 1000);
}

// ===================== SENSOR CHART (Live) =====================
let sensorChart, sensorData = { gas:[], temp:[], pressure:[] };
const MAX_POINTS = 30;

function seedSensorData(){
  for(let i=0;i<MAX_POINTS;i++){
    sensorData.gas.push(28 + Math.random()*8);
    sensorData.temp.push(540 + Math.random()*20);
    sensorData.pressure.push(2.1 + Math.random()*0.3);
  }
}

function initSensorChart(){
  const ctx = document.getElementById('sensorChart');
  sensorChart = new Chart(ctx, {
    type:'line',
    data:{
      labels: sensorData.gas.map((_,i)=>i),
      datasets:[
        { label:'Gas Conc. (% LEL)', data:sensorData.gas, borderColor:'#ffb020', backgroundColor:'transparent', tension:.35, pointRadius:0, borderWidth:2 },
        { label:'Temp (°C, /10)', data:sensorData.temp.map(v=>v/10), borderColor:'#4fc3ff', backgroundColor:'transparent', tension:.35, pointRadius:0, borderWidth:2 },
        { label:'Pressure (bar, x10)', data:sensorData.pressure.map(v=>v*10), borderColor:'#2ee6a8', backgroundColor:'transparent', tension:.35, pointRadius:0, borderWidth:2 },
      ]
    },
    options:{
      responsive:true,
      animation:{ duration:300 },
      interaction:{ mode:'index', intersect:false },
      plugins:{ legend:{ labels:{ color:'#7c8b9b', font:{ family:'Inter', size:11 } } } },
      scales:{
        x:{ display:false },
        y:{ grid:{ color:'#16202b' }, ticks:{ color:'#7c8b9b', font:{ size:10 } } }
      }
    }
  });
}

function pushSensorPoint(){
  // Simulate a slow-building compound risk every ~20s window
  const t = Date.now()/1000;
  const spike = window.__riskSpike ? Math.sin(window.__riskSpikeT/6)*18 : 0;
  const gas = Math.max(5, 28 + Math.sin(t/9)*6 + Math.random()*4 + spike);
  const temp = 540 + Math.sin(t/14)*10 + Math.random()*5 + spike*0.6;
  const pressure = 2.1 + Math.sin(t/11)*0.15 + Math.random()*0.1 + spike*0.01;

  sensorData.gas.push(gas); sensorData.gas.shift();
  sensorData.temp.push(temp); sensorData.temp.shift();
  sensorData.pressure.push(pressure); sensorData.pressure.shift();

  sensorChart.data.datasets[0].data = sensorData.gas;
  sensorChart.data.datasets[1].data = sensorData.temp.map(v=>v/10);
  sensorChart.data.datasets[2].data = sensorData.pressure.map(v=>v*10);
  sensorChart.update('none');

  return { gas, temp, pressure };
}

// ===================== AGENT TRACE + COMPOUND RISK ENGINE =====================
const agentNames = ["GasCorrelationAgent", "PermitCrossCheckAgent", "ShiftPatternAgent", "MaintenanceStateAgent", "RiskFusionAgent"];
let compoundCount = 0, leadTimes = [], traceCount = 0;

function logTrace(text, level=""){
  const trace = document.getElementById('agentTrace');
  const line = document.createElement('div');
  line.className = "trace-line" + (level ? " " + level : "");
  line.innerHTML = text;
  trace.appendChild(line);
  trace.scrollTop = trace.scrollHeight;
  traceCount++;
  while(trace.children.length > 40) trace.removeChild(trace.firstChild);
}

function randomAgentChatter(reading){
  const lines = [
    `<span class="agent">GasCorrelationAgent</span> → Z1 gas reading ${reading.gas.toFixed(1)}% LEL, within nominal band.`,
    `<span class="agent">ShiftPatternAgent</span> → No changeover window active. Baseline confidence 0.97.`,
    `<span class="agent">MaintenanceStateAgent</span> → 0 maintenance jobs co-located with elevated readings.`,
    `<span class="agent">PermitCrossCheckAgent</span> → Scanning ${PERMITS.length} active permits against zone telemetry...`,
    `<span class="agent">RiskFusionAgent</span> → Fusing 4 signal streams. No compound condition detected.`,
  ];
  return lines[Math.floor(Math.random()*lines.length)];
}

function maybeTriggerCompoundRisk(reading){
  // Trigger a compound-risk event periodically for demo purposes
  if(!window.__riskSpike && Math.random() < 0.045){
    window.__riskSpike = true;
    window.__riskSpikeT = 0;
    const leadMin = (8 + Math.random()*40).toFixed(0);
    leadTimes.push(parseInt(leadMin));

    logTrace(`<span class="agent">GasCorrelationAgent</span> → Z1 gas trending up: ${reading.gas.toFixed(1)}% LEL and rising.`, "warn");
    setTimeout(()=> logTrace(`<span class="agent">PermitCrossCheckAgent</span> → PTW-2292 (Confined Space, Z1) ACTIVE during rising gas trend.`, "warn"), 350);
    setTimeout(()=> logTrace(`<span class="agent">RiskFusionAgent</span> → COMPOUND CONDITION: confined-space entry + abnormal gas trend in Z1. Confidence 0.91.`, "danger"), 750);

    setTimeout(()=>{
      compoundCount++;
      pushAlert({
        title:"Compound Risk: Confined Space Entry During Abnormal Gas Trend",
        zone:"Coke Oven Battery #3 (Z1)",
        leadTime:`${leadMin} min lead time`,
        confidence: (0.86 + Math.random()*0.1).toFixed(2)
      });
      document.getElementById('kpiCompound').textContent = compoundCount;
      const avgLead = Math.round(leadTimes.reduce((a,b)=>a+b,0)/leadTimes.length);
      document.getElementById('kpiLeadTime').textContent = avgLead + " min";
      document.getElementById('kpiFNR').textContent = (2.1 - Math.min(compoundCount*0.05,1.4)).toFixed(1) + "%";
      setGlobalStatus(true);
      renderZoneRisk("Z1", "danger");
    }, 1100);

    // resolve spike after a while
    setTimeout(()=>{
      window.__riskSpike = false;
      window.__riskSpikeT = 0;
      setGlobalStatus(false);
      renderZoneRisk("Z1", "warn");
      logTrace(`<span class="agent">RiskFusionAgent</span> → Z1 condition contained. Risk level downgraded.`, "");
    }, 14000);
  }
  if(window.__riskSpike) window.__riskSpikeT++;
}

function setGlobalStatus(danger){
  const pill = document.getElementById('globalStatus');
  if(danger){
    pill.className = "status-pill danger";
    pill.innerHTML = `<span class="pulse-dot"></span> COMPOUND RISK ACTIVE — Z1`;
  } else {
    pill.className = "status-pill safe";
    pill.innerHTML = `<span class="pulse-dot"></span> ALL SYSTEMS NOMINAL`;
  }
}

function pushAlert(alert){
  const list = document.getElementById('alertList');
  const empty = list.querySelector('.alert-empty');
  if(empty) empty.remove();
  const item = document.createElement('div');
  item.className = "alert-item";
  item.innerHTML = `
    <div class="alert-icon">⚠</div>
    <div class="alert-body">
      <strong>${alert.title}</strong>
      <div class="alert-meta">${alert.zone} · ${alert.leadTime} · confidence ${alert.confidence} · ${new Date().toLocaleTimeString('en-IN',{hour12:false})}</div>
    </div>`;
  list.prepend(item);
  document.getElementById('alertCountBadge').textContent = `${list.children.length} ACTIVE`;
  showToast(alert.title, `${alert.zone} · ${alert.leadTime} · confidence ${alert.confidence}`);
  updateFacilityRiskScore();
}

function updateFacilityRiskScore(){
  const score = Math.min(95, 22 + compoundCount * 11 + (window.__riskSpike ? 15 : 0));
  document.getElementById('facilityRiskScore').textContent = score;
  document.getElementById('facilityRiskBar').style.width = score + "%";
}

// ===================== HEATMAP CANVAS =====================
let hmCanvas, hmCtx, hoveredZone = null;
const colorMap = { safe:"#2ee6a8", warn:"#ffb020", danger:"#ff4757" };
let zoneState = {};
ZONES.forEach(z => zoneState[z.id] = z.base);

function renderZoneRisk(id, level){ zoneState[id] = level; }

function initHeatmap(){
  hmCanvas = document.getElementById('heatmapCanvas');
  hmCtx = hmCanvas.getContext('2d');

  hmCanvas.addEventListener('mousemove', (e)=>{
    const rect = hmCanvas.getBoundingClientRect();
    const scaleX = hmCanvas.width / rect.width;
    const scaleY = hmCanvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const zone = ZONES.find(z => x>=z.x && x<=z.x+z.w && y>=z.y && y<=z.y+z.h);
    hoveredZone = zone || null;
    if(zone) showZoneDetail(zone);
  });

  let t = 0;
  function loop(){
    t += 0.04;
    drawHeatmap(t);
    requestAnimationFrame(loop);
  }
  loop();
}

function drawHeatmap(t){
  const ctx = hmCtx;
  const W = hmCanvas.width, H = hmCanvas.height;
  ctx.clearRect(0,0,W,H);

  // grid background
  ctx.strokeStyle = "#101820";
  ctx.lineWidth = 1;
  for(let x=0;x<W;x+=30){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for(let y=0;y<H;y+=30){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  ZONES.forEach(z=>{
    const level = zoneState[z.id];
    const color = colorMap[level];
    const pulse = level !== "safe" ? (Math.sin(t*(level==="danger"?3:1.5)) * 0.5 + 0.5) : 0;

    // glow
    if(level !== "safe"){
      const grad = ctx.createRadialGradient(z.x+z.w/2, z.y+z.h/2, 10, z.x+z.w/2, z.y+z.h/2, z.w*0.8);
      grad.addColorStop(0, color + Math.floor((0.35+pulse*0.25)*255).toString(16).padStart(2,'0'));
      grad.addColorStop(1, color + "00");
      ctx.fillStyle = grad;
      ctx.fillRect(z.x-40, z.y-40, z.w+80, z.h+80);
    }

    // zone box
    ctx.fillStyle = "#101820";
    ctx.strokeStyle = color;
    ctx.lineWidth = level === "danger" ? 2.5 : 1.5;
    roundRect(ctx, z.x, z.y, z.w, z.h, 8);
    ctx.fill();
    ctx.stroke();

    // label
    ctx.fillStyle = "#e7edf3";
    ctx.font = "600 13px Rajdhani, sans-serif";
    ctx.fillText(z.name, z.x+10, z.y+22);
    ctx.fillStyle = "#7c8b9b";
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.fillText(z.id, z.x+10, z.y+38);

    // status dot
    ctx.beginPath();
    ctx.arc(z.x+z.w-16, z.y+16, 5+pulse*2, 0, Math.PI*2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  // workers
  WORKERS.forEach((w, i)=>{
    const z = ZONES.find(zz=>zz.id===w.zone);
    if(!z) return;
    const wx = z.x + 30 + (i%3)*40;
    const wy = z.y + z.h - 20 - Math.floor(i/3)*18;
    ctx.beginPath();
    ctx.arc(wx, wy, 5, 0, Math.PI*2);
    ctx.fillStyle = "#4fc3ff";
    ctx.fill();
    ctx.strokeStyle = "#0a0e13";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

function showZoneDetail(z){
  const level = zoneState[z.id];
  const workersHere = WORKERS.filter(w=>w.zone===z.id);
  const permitsHere = PERMITS.filter(p=>p.zone===z.id);
  document.getElementById('zoneDetail').innerHTML = `
    <div class="zd-title" style="color:${colorMap[level]}">${z.name}</div>
    <p class="muted" style="margin-bottom:.7rem;">${z.desc}</p>
    <div class="zd-row"><span>Risk Level</span><strong style="color:${colorMap[level]}">${level.toUpperCase()}</strong></div>
    <div class="zd-row"><span>Workers Present</span><strong>${workersHere.length}</strong></div>
    <div class="zd-row"><span>Active Permits</span><strong>${permitsHere.length}</strong></div>
    <div class="zd-row"><span>Zone ID</span><strong>${z.id}</strong></div>
  `;
}

// ===================== ANALYTICS VIEW =====================
function initAnalytics(){
  const fontColor = '#7c8b9b';
  const gridColor = '#16202b';

  // 1. Risk trend (24h, line w/ forecast)
  const hours = Array.from({length:24}, (_,i)=> (i).toString().padStart(2,'0')+":00");
  const trendData = hours.map((_,i)=> Math.round(20 + Math.sin(i/3)*10 + (i>17? (i-17)*3 : 0) + Math.random()*6));
  new Chart(document.getElementById('riskTrendChart'), {
    type:'line',
    data:{ labels: hours, datasets:[
      { label:'Facility Risk Score', data: trendData, borderColor:'#ffb020', backgroundColor:'rgba(255,176,32,.12)', fill:true, tension:.4, pointRadius:0, borderWidth:2 },
    ]},
    options:{ plugins:{ legend:{ labels:{ color:fontColor } } },
      scales:{ x:{ ticks:{ color:fontColor, maxTicksLimit:8 }, grid:{ color:gridColor } }, y:{ ticks:{ color:fontColor }, grid:{ color:gridColor } } } }
  });

  // 2. Radar — compound vs single-sensor
  new Chart(document.getElementById('radarChart'), {
    type:'radar',
    data:{ labels: DETECTION_BENCHMARK.axes, datasets:[
      { label:'Compound Engine', data: DETECTION_BENCHMARK.compound, borderColor:'#2ee6a8', backgroundColor:'rgba(46,230,168,.18)', pointBackgroundColor:'#2ee6a8' },
      { label:'Single-Sensor Baseline', data: DETECTION_BENCHMARK.baseline, borderColor:'#ff4757', backgroundColor:'rgba(255,71,87,.12)', pointBackgroundColor:'#ff4757' },
    ]},
    options:{ plugins:{ legend:{ labels:{ color:fontColor } } },
      scales:{ r:{ angleLines:{ color:gridColor }, grid:{ color:gridColor }, pointLabels:{ color:fontColor, font:{ size:10 } }, ticks:{ color:fontColor, backdropColor:'transparent' } } } }
  });

  // 3. Zone bar chart
  new Chart(document.getElementById('zoneBarChart'), {
    type:'bar',
    data:{ labels: Object.keys(ZONE_EVENT_COUNTS), datasets:[
      { label:'Risk Events (30d)', data: Object.values(ZONE_EVENT_COUNTS),
        backgroundColor: Object.keys(ZONE_EVENT_COUNTS).map(z=> zoneState[z]==='danger' ? '#ff4757' : zoneState[z]==='warn' ? '#ffb020' : '#2ee6a8'),
        borderRadius:6 }
    ]},
    options:{ plugins:{ legend:{ display:false } },
      scales:{ x:{ ticks:{ color:fontColor }, grid:{ display:false } }, y:{ ticks:{ color:fontColor }, grid:{ color:gridColor } } } }
  });

  // 4. Incident category doughnut
  new Chart(document.getElementById('categoryDoughnut'), {
    type:'doughnut',
    data:{ labels: Object.keys(INCIDENT_CATEGORIES), datasets:[
      { data: Object.values(INCIDENT_CATEGORIES), backgroundColor:['#ff4757','#ffb020','#4fc3ff','#2ee6a8','#8c7cf0'], borderColor:'#111720', borderWidth:2 }
    ]},
    options:{ plugins:{ legend:{ position:'bottom', labels:{ color:fontColor, font:{ size:10 }, boxWidth:12 } } }, cutout:'62%' }
  });

  // 5. Lead time histogram
  new Chart(document.getElementById('leadTimeHist'), {
    type:'bar',
    data:{ labels: Object.keys(LEAD_TIME_BUCKETS), datasets:[
      { label:'Alerts', data: Object.values(LEAD_TIME_BUCKETS), backgroundColor:'#4fc3ff', borderRadius:6 }
    ]},
    options:{ plugins:{ legend:{ display:false } },
      scales:{ x:{ title:{ display:true, text:'minutes before threshold', color:fontColor, font:{size:10} }, ticks:{ color:fontColor }, grid:{ display:false } }, y:{ ticks:{ color:fontColor }, grid:{ color:gridColor } } } }
  });

  // 6. Compliance trend line
  new Chart(document.getElementById('complianceTrendChart'), {
    type:'line',
    data:{ labels: COMPLIANCE_TREND.map((_,i)=>"W"+(i+1)), datasets:[
      { label:'Compliance Score %', data: COMPLIANCE_TREND, borderColor:'#2ee6a8', backgroundColor:'rgba(46,230,168,.1)', fill:true, tension:.35, pointRadius:3, pointBackgroundColor:'#2ee6a8' }
    ]},
    options:{ plugins:{ legend:{ labels:{ color:fontColor } } },
      scales:{ x:{ ticks:{ color:fontColor }, grid:{ color:gridColor } }, y:{ min:40, max:100, ticks:{ color:fontColor }, grid:{ color:gridColor } } } }
  });
}

// ===================== TOAST NOTIFICATIONS =====================
function showToast(title, msg){
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<strong>⚠ ${title}</strong><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(()=> toast.remove(), 5200);
}

// ===================== CSV EXPORT =====================
function exportAlertsCSV(){
  const items = document.querySelectorAll('#alertList .alert-item');
  if(items.length === 0){ showToast('Export', 'No alerts to export yet.'); return; }
  let csv = "Title,Zone,LeadTime,Confidence,Timestamp\n";
  items.forEach(item=>{
    const title = item.querySelector('strong').textContent.replace(/,/g,';');
    const meta = item.querySelector('.alert-meta').textContent.split('·').map(s=>s.trim());
    csv += `"${title}","${meta[0]||''}","${meta[1]||''}","${meta[2]||''}","${meta[3]||''}"\n`;
  });
  const blob = new Blob([csv], { type:'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'sentinel_os_compound_risk_alerts.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

// ===================== PERMIT FILTER / SORT =====================
let permitSortKey = null, permitSortDir = 1;
function getFilteredPermits(){
  const search = (document.getElementById('permitSearch')?.value || '').toLowerCase();
  const typeFilter = document.getElementById('permitFilterType')?.value || '';
  const flaggedOnly = document.getElementById('permitFlaggedOnly')?.classList.contains('active');

  return PERMITS.filter(p=>{
    const zone = ZONES.find(z=>z.id===p.zone);
    const matchesSearch = !search || [p.id, p.type, p.issuedTo, zone.name].some(v=>v.toLowerCase().includes(search));
    const matchesType = !typeFilter || p.type === typeFilter;
    const isFlagged = computeVerdict(p).verdict === 'flag';
    return matchesSearch && matchesType && (!flaggedOnly || isFlagged);
  });
}

function computeVerdict(p){
  const zoneLevel = zoneState[p.zone];
  let verdict = p.verdictBase, verdictText = "Cleared";
  if(p.type === "Hot Work" && (zoneLevel === "danger" || zoneLevel === "warn")){
    verdict = "flag"; verdictText = "Hot work near elevated gas — HOLD";
  } else if(p.type === "Confined Space Entry" && zoneLevel === "danger"){
    verdict = "flag"; verdictText = "Confined space + abnormal gas — HOLD";
  } else if(verdict === "watch"){
    verdictText = "Shift-changeover overlap — monitor";
  } else {
    verdictText = "No conflicting conditions";
  }
  return { verdict, verdictText, zoneLevel };
}

function initPermitControls(){
  document.getElementById('permitSearch').addEventListener('input', renderPermits);
  document.getElementById('permitFilterType').addEventListener('change', renderPermits);
  document.getElementById('permitFlaggedOnly').addEventListener('click', (e)=>{
    e.target.classList.toggle('active');
    renderPermits();
  });
  document.querySelectorAll('#permitTable thead th').forEach((th, idx)=>{
    th.addEventListener('click', ()=>{
      permitSortKey = idx;
      permitSortDir = permitSortDir * -1;
      renderPermits();
    });
  });
  document.getElementById('exportAlertsBtn').addEventListener('click', exportAlertsCSV);
  document.getElementById('simSpeed').addEventListener('change', (e)=>{
    setSimSpeed(parseFloat(e.target.value));
  });
}


function renderPermits(){
  const tbody = document.getElementById('permitTableBody');
  tbody.innerHTML = '';
  let conflicts = 0;
  let rows = getFilteredPermits();

  if(permitSortKey !== null){
    const keys = ['id','type','zoneName','issuedTo','status','zoneLevel','verdict'];
    rows = [...rows].sort((a,b)=>{
      const za = ZONES.find(z=>z.id===a.zone), zb = ZONES.find(z=>z.id===b.zone);
      const va = keys[permitSortKey]==='zoneName' ? za.name : keys[permitSortKey]==='zoneLevel' ? zoneState[a.zone] : keys[permitSortKey]==='verdict' ? computeVerdict(a).verdict : a[keys[permitSortKey]];
      const vb = keys[permitSortKey]==='zoneName' ? zb.name : keys[permitSortKey]==='zoneLevel' ? zoneState[b.zone] : keys[permitSortKey]==='verdict' ? computeVerdict(b).verdict : b[keys[permitSortKey]];
      return va > vb ? permitSortDir : va < vb ? -permitSortDir : 0;
    });
  }

  PERMITS.forEach(p=>{ if(computeVerdict(p).verdict === 'flag') conflicts++; });

  if(rows.length === 0){
    tbody.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center; padding:1.5rem;">No permits match the current filters.</td></tr>`;
  }

  rows.forEach(p=>{
    const zone = ZONES.find(z=>z.id===p.zone);
    const { verdict, verdictText, zoneLevel } = computeVerdict(p);

    const tr = document.createElement('tr');
    if(verdict === "flag") tr.classList.add('conflict');
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.type}</td>
      <td>${zone.name}</td>
      <td>${p.issuedTo}</td>
      <td>${p.status}</td>
      <td><span class="tag ${zoneLevel==='danger'?'flag':zoneLevel==='warn'?'watch':'ok'}">${zoneLevel.toUpperCase()}</span></td>
      <td><span class="tag ${verdict}">${verdictText}</span></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('permitConflictBadge').textContent = `${conflicts} CONFLICT${conflicts!==1?'S':''}`;
}

// ===================== RAG SEARCH =====================
function runRagQuery(query){
  const results = document.getElementById('ragResults');
  results.innerHTML = '';
  if(!query.trim()){ return; }

  const q = query.toLowerCase();
  const scored = RAG_CORPUS.map(doc=>{
    let score = 0;
    doc.keywords.forEach(k=>{ if(q.includes(k) || k.includes(q)) score += 2; });
    doc.keywords.forEach(k=>{
      k.split(" ").forEach(word=>{ if(q.includes(word)) score += 1; });
    });
    return { doc, score };
  }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score);

  if(scored.length === 0){
    results.innerHTML = `<div class="rag-card"><p class="muted">No matching patterns found in the knowledge graph. Try a query about gas, permits, shift changeover, or SCADA alarms.</p></div>`;
    return;
  }

  scored.slice(0,3).forEach(({doc, score})=>{
    const conf = Math.min(97, 60 + score*7);
    const card = document.createElement('div');
    card.className = "rag-card";
    card.innerHTML = `
      <h4>${doc.title} <span class="rag-conf">match ${conf}%</span></h4>
      <p>${doc.body}</p>
      <div class="src">Source: ${doc.source}</div>
    `;
    results.appendChild(card);
  });
}

function initRag(){
  document.getElementById('ragBtn').addEventListener('click', ()=>{
    runRagQuery(document.getElementById('ragQuery').value);
  });
  document.getElementById('ragQuery').addEventListener('keydown', (e)=>{
    if(e.key === 'Enter') runRagQuery(document.getElementById('ragQuery').value);
  });
  document.querySelectorAll('.chip').forEach(chip=>{
    chip.addEventListener('click', ()=>{
      document.getElementById('ragQuery').value = chip.dataset.q;
      runRagQuery(chip.dataset.q);
    });
  });
}

// ===================== EMERGENCY RESPONSE ORCHESTRATOR =====================
const responseSteps = [
  { t:"+0s", title:"Compound Trigger Confirmed", body:"RiskFusionAgent confirms confined-space entry + abnormal gas trend in Z1 at confidence ≥ 0.9." },
  { t:"+2s", title:"Evacuation Protocol Initiated", body:"Audible alarm + strobe activated in Z1, Z2, Z4. Muster Point A designated as rally zone." },
  { t:"+4s", title:"Multi-Channel Alert Dispatched", body:"SMS + app push to Shift Lead, Plant Safety Officer, DGMS liaison. Control room dashboard escalated to Tier-1." },
  { t:"+7s", title:"Sensor Evidence Preserved", body:"Last 30 minutes of gas, temp, pressure, CCTV and permit logs snapshotted to immutable audit store." },
  { t:"+10s", title:"Permit Auto-Suspension", body:"PTW-2291 (Hot Work, Z5) and PTW-2292 (Confined Space, Z1) auto-flagged for supervisor re-authorization." },
  { t:"+25s", title:"Preliminary Incident Report Drafted", body:"AI-generated OISD/Factory Act compliant preliminary report drafted for Safety Officer review and digital signature." },
  { t:"+40s", title:"Response Coordinated", body:"All on-site personnel accounted for at Muster Point A. Incident downgraded to monitoring status." },
];

function initEmergency(){
  document.getElementById('triggerBtn').addEventListener('click', runEmergencySimulation);
}

function runEmergencySimulation(){
  const btn = document.getElementById('triggerBtn');
  const timeline = document.getElementById('responseTimeline');
  timeline.innerHTML = '';
  btn.disabled = true;
  btn.textContent = "⚙ ORCHESTRATION IN PROGRESS...";

  responseSteps.forEach((step, idx)=>{
    const el = document.createElement('div');
    el.className = "tl-item";
    el.innerHTML = `
      <div class="tl-time">${step.t}</div>
      <div class="tl-body"><strong>${step.title}</strong><p>${step.body}</p></div>
    `;
    timeline.appendChild(el);

    setTimeout(()=>{
      el.classList.add('show');
      setTimeout(()=> el.classList.add('done'), 250);
    }, idx * 600);
  });

  setTimeout(()=>{
    btn.disabled = false;
    btn.textContent = "⚡ SIMULATE CONFIRMED TRIGGER";
  }, responseSteps.length * 600 + 500);
}

// ===================== COMPLIANCE =====================
function initCompliance(){
  const list = document.getElementById('checklist');
  let passCount = 0;
  COMPLIANCE_CHECKLIST.forEach(item=>{
    if(item.pass) passCount++;
    const el = document.createElement('div');
    el.className = "check-item " + (item.pass ? "pass" : "fail");
    el.innerHTML = `
      <div class="ck-icon">${item.pass ? "✓" : "✕"}</div>
      <div>${item.label}</div>
      <div class="ck-meta">${item.ref}</div>
    `;
    list.appendChild(el);
  });

  const score = Math.round((passCount / COMPLIANCE_CHECKLIST.length) * 100);
  drawComplianceRing(score);
  document.getElementById('complianceScoreText').textContent = score + "%";
}

function drawComplianceRing(score){
  const canvas = document.getElementById('complianceRing');
  const ctx = canvas.getContext('2d');
  const cx = canvas.width/2, cy = canvas.height/2, r = 90;
  let current = 0;
  const color = score >= 80 ? "#2ee6a8" : score >= 60 ? "#ffb020" : "#ff4757";

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.beginPath();
    ctx.arc(cx,cy,r,0,Math.PI*2);
    ctx.strokeStyle = "#1a232f";
    ctx.lineWidth = 16;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx,cy,r, -Math.PI/2, -Math.PI/2 + (current/100)*Math.PI*2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.stroke();

    if(current < score){
      current += 1.5;
      requestAnimationFrame(draw);
    }
  }
  draw();
}

// ===================== APP START =====================
let simInterval = null;

function setSimSpeed(seconds){
  if(simInterval) clearInterval(simInterval);
  simInterval = setInterval(runSimTick, seconds * 1000);
}

function runSimTick(){
  const reading = pushSensorPoint();
  maybeTriggerCompoundRisk(reading);
  if(Math.random() < 0.5){
    logTrace(randomAgentChatter(reading));
  }
  renderPermits();
}

function startApp(){
  initNav();
  initClock();
  seedSensorData();
  initSensorChart();
  initHeatmap();
  renderPermits();
  initPermitControls();
  initRag();
  initEmergency();
  initCompliance();
  initAnalytics();

  document.getElementById('kpiSensors').textContent = "128";
  document.getElementById('kpiCompound').textContent = "0";
  document.getElementById('kpiLeadTime').textContent = "—";
  document.getElementById('kpiFNR').textContent = "2.1%";
  updateFacilityRiskScore();

  logTrace(`<span class="agent">RiskFusionAgent</span> → Engine online. Monitoring ${ZONES.length} zones, ${PERMITS.length} active permits, ${WORKERS.length} crews.`);

  setSimSpeed(1.4);
}
