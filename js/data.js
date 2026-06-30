// ===== MOCK PLANT DATA =====

const ZONES = [
  { id:"Z1", name:"Coke Oven Battery #3", x:120, y:90, w:220, h:140, base:"danger", desc:"Primary entrapped-gas risk zone. Functioning gas detectors + SCADA." },
  { id:"Z2", name:"Coal Charging Bay", x:380, y:60, w:180, h:110, base:"warn", desc:"Conveyor + dust hazard. Moderate gas drift from Z1." },
  { id:"Z3", name:"Quenching Tower", x:600, y:70, w:150, h:120, base:"safe", desc:"Steam release zone. Routine monitoring." },
  { id:"Z4", name:"By-Product Plant", x:120, y:280, w:200, h:130, base:"warn", desc:"Ammonia & tar handling. Confined space entries logged." },
  { id:"Z5", name:"Gas Holder Station", x:370, y:260, w:170, h:150, base:"danger", desc:"High-pressure gas storage. Hot work strictly prohibited within 30m." },
  { id:"Z6", name:"Control Room / SCADA Hub", x:600, y:260, w:150, h:110, base:"safe", desc:"Manned 24x7. Central command for Sector 7." },
  { id:"Z7", name:"Maintenance Workshop", x:120, y:440, w:200, h:80, base:"safe", desc:"Scheduled equipment servicing bay." },
  { id:"Z8", name:"Worker Muster Point A", x:600, y:420, w:150, h:90, base:"safe", desc:"Primary evacuation assembly area." },
];

const WORKERS = [
  { name:"Crew A-12", zone:"Z1" }, { name:"Crew A-14", zone:"Z1" },
  { name:"Crew B-03", zone:"Z2" }, { name:"Crew C-21", zone:"Z4" },
  { name:"Crew C-22", zone:"Z4" }, { name:"Crew D-05", zone:"Z5" },
  { name:"Ops Shift Lead", zone:"Z6" }, { name:"Crew E-09", zone:"Z7" },
];

const PERMITS = [
  { id:"PTW-2291", type:"Hot Work", zone:"Z5", issuedTo:"Crew D-05", status:"ACTIVE",
    note:"Welding ops near Gas Holder Station", verdictBase:"flag" },
  { id:"PTW-2292", type:"Confined Space Entry", zone:"Z1", issuedTo:"Crew A-12", status:"ACTIVE",
    note:"Coke oven inspection chamber", verdictBase:"flag" },
  { id:"PTW-2293", type:"Routine Maintenance", zone:"Z7", issuedTo:"Crew E-09", status:"ACTIVE",
    note:"Pump seal replacement", verdictBase:"ok" },
  { id:"PTW-2294", type:"Electrical Isolation", zone:"Z6", issuedTo:"Ops Shift Lead", status:"ACTIVE",
    note:"SCADA panel breaker swap", verdictBase:"ok" },
  { id:"PTW-2295", type:"Confined Space Entry", zone:"Z4", issuedTo:"Crew C-21", status:"ACTIVE",
    note:"Ammonia tank internal check during shift changeover", verdictBase:"watch" },
  { id:"PTW-2296", type:"Excavation", zone:"Z2", issuedTo:"Crew B-03", status:"ACTIVE",
    note:"Conveyor footing repair", verdictBase:"ok" },
];

// Simple RAG-style knowledge corpus (incident patterns + regulatory refs)
const RAG_CORPUS = [
  {
    keywords:["coke oven","gas","entrapment","explosion","battery"],
    title:"Pattern: Entrapped Gas Without Cross-System Correlation",
    body:"Across 14 historical near-miss reports at coke oven batteries, gas pressure sensor anomalies preceded incidents by 22–95 minutes, but were logged in isolation from permit and SCADA systems in 11 of 14 cases. OISD-117 §6.3 requires real-time correlation between gas detection and active permit status — a control that existed on paper but was not technically enforced. Recommendation: mandate automatic permit suspension when co-located gas readings exceed 60% of LEL.",
    source:"Internal Near-Miss DB · OISD-117 §6.3 · 2021–2025"
  },
  {
    keywords:["hot work","gas leak","welding","ignition"],
    title:"Pattern: Hot Work Permits Issued Near Elevated Gas Readings",
    body:"7 of the last 9 fatal incidents in comparable battery-and-gas-holder facilities involved a hot work permit active within 50m of a zone reporting gas concentration above caution threshold at time of issue. Factory Act 1948 §36 prohibits hazardous process combinations but enforcement today is manual and post-hoc. Recommendation: geofenced permit-gas cross-check at point of issue, not at point of audit.",
    source:"FICCI Industrial Safety Survey 2024 · Factory Act 1948 §36"
  },
  {
    keywords:["confined space","shift change","changeover"],
    title:"Pattern: Confined Space Entry During Shift Changeover",
    body:"Shift changeover windows show a 3.4x higher rate of confined-space near-misses than mid-shift periods, attributed to incomplete handoff of permit and atmospheric status between outgoing and incoming supervisors. DGMS Circular 12/2019 recommends a mandatory atmospheric re-test at every changeover for any open confined-space permit — frequently skipped under time pressure.",
    source:"DGMS Circular 12/2019 · Plant Shift Log Analysis (n=212 changeovers)"
  },
  {
    keywords:["scada","alarm","not actioned","ignored","delay"],
    title:"Pattern: SCADA Alarms Acknowledged But Not Escalated",
    body:"Analysis of SCADA logs across comparable facilities shows alarms are acknowledged (silenced) within 90 seconds in 96% of cases, but escalated to a cross-functional decision within the same window in only 34% of cases. The gap between 'sensor present' and 'decision made' is where compound risk accumulates undetected — exactly the failure mode identified in the Visakhapatnam Steel Plant investigation.",
    source:"The Wire Investigation, Jan 2025 · SCADA Audit Trail Analysis"
  },
];

// Compliance score history (12 weeks)
const COMPLIANCE_TREND = [62, 65, 64, 68, 71, 70, 74, 78, 80, 83, 86, 88];

// Risk events by zone (rolling count, for bar chart)
const ZONE_EVENT_COUNTS = { Z1: 14, Z2: 5, Z3: 1, Z4: 7, Z5: 9, Z6: 0, Z7: 1, Z8: 0 };

// Incident category mix (for doughnut)
const INCIDENT_CATEGORIES = {
  "Gas Entrapment": 34,
  "Permit Conflict": 27,
  "Shift Handoff Gap": 19,
  "Equipment Drift": 12,
  "Other": 8
};

// Detection lead-time distribution in minutes (histogram buckets)
const LEAD_TIME_BUCKETS = { "0-10": 3, "10-20": 9, "20-30": 14, "30-45": 11, "45-60": 5, "60+": 2 };

// Compound vs single-sensor detection benchmark (radar axes)
const DETECTION_BENCHMARK = {
  axes: ["Gas Anomalies", "Permit Conflicts", "Shift-Risk Windows", "Equipment Drift", "Multi-Source Fusion"],
  compound: [92, 89, 95, 84, 97],
  baseline: [71, 38, 22, 60, 15]
};

const COMPLIANCE_CHECKLIST = [
  { label:"Gas detector calibration log — last 30 days", ref:"OISD-117 §4.2", pass:true },
  { label:"Permit-to-work register cross-checked against SCADA state", ref:"OISD-117 §6.3", pass:false },
  { label:"Confined space atmospheric re-test at shift changeover", ref:"DGMS Circular 12/2019", pass:false },
  { label:"Hot work exclusion zone enforcement (gas holder, 30m)", ref:"Factory Act §36", pass:true },
  { label:"Emergency evacuation drill — quarterly", ref:"Factory Act §38", pass:true },
  { label:"CCTV coverage of all confined-space access points", ref:"OISD-117 §8.1", pass:true },
  { label:"Near-miss reporting closure within 72 hours", ref:"DGMS Guideline 9", pass:false },
  { label:"SCADA alarm escalation matrix reviewed", ref:"OISD-117 §6.5", pass:true },
  { label:"Statutory inspection certificates — pressure vessels", ref:"Factory Act §28", pass:true },
  { label:"Fire & gas system functional test", ref:"OISD-117 §5.4", pass:true },
];
