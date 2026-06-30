# 🛡️ SENTINEL-OS

### **Next-Gen Industrial Safety Intelligence Platform**
*AI-Powered Multi-Agent Sensor Fusion & Threat Orchestration for Zero-Harm Operations*

---

[![Release](https://img.shields.io/badge/Release-v1.0.0-blue?style=for-the-badge&logo=github&color=091e36)](file:///c:/Users/Dell/Downloads/SENTINEL-OS_Industrial_Safety_Intelligence_1/safety-intel/README.md)
[![Hackathon](https://img.shields.io/badge/Hackathon-ET%20AI%202026-gold?style=for-the-badge&logo=eventbrite&color=D4AF37)](file:///c:/Users/Dell/Downloads/SENTINEL-OS_Industrial_Safety_Intelligence_1/safety-intel/README.md)
[![Stack](https://img.shields.io/badge/Stack-Vanilla%20JS%20%2F%20CSS-brightgreen?style=for-the-badge&logo=javascript&color=323330)](file:///c:/Users/Dell/Downloads/SENTINEL-OS_Industrial_Safety_Intelligence_1/safety-intel/README.md)
[![Zero-Dependency](https://img.shields.io/badge/Zero--Dependency-Node.js-green?style=for-the-badge&logo=node.js&color=339933)](file:///c:/Users/Dell/Downloads/SENTINEL-OS_Industrial_Safety_Intelligence_1/safety-intel/README.md)
[![License](https://img.shields.io/badge/License-MIT-orange?style=for-the-badge&logo=open-source-initiative&color=FF5722)](file:///c:/Users/Dell/Downloads/SENTINEL-OS_Industrial_Safety_Intelligence_1/safety-intel/README.md)

---

## 📖 Overview

In heavy industrial operations (such as Coke Oven Battery facilities), single-sensor threshold alarms often fail to prevent catastrophic failures. The **Visakhapatnam Steel Plant incident** highlighted a critical industry challenge: while individual sensor data exists, the lack of an *intelligence layer* connecting disparate signals prevents timely, preventative action.

**SENTINEL-OS** is the missing intelligence layer. It acts as a real-time **Compound Risk Detection Engine** that correlates IoT telemetry, active permit logs, worker locations, and maintenance states. By running collaborative multi-agent reasoning, it predicts compound risks before critical thresholds are breached—giving control rooms a crucial lead-time window to save lives.

---

## 🏗️ System Architecture

SENTINEL-OS is designed as a modular, low-latency client-first system. It integrates stream ingestion, agentic reasoning, and a control-room HUD interface.

![SENTINEL-OS System Architecture](architecture.svg)

### **Architecture Flow:**
1. **Ingestion & Fusion Layer**: Aggregates time-series streams (IoT gas, temperature, and pressure sensors) and fuses them with relational databases (active Permit-to-Work registry, CCTV shift logs, and worker positions).
2. **Multi-Agent Cognitive Layer**: Spawns multiple specialized agents that run correlation routines. Their outputs are synthesized by the `RiskFusionAgent` to compute real-time compound risk score, confidence rating, and lead time.
3. **Command & Presentation Layer**: Renders an industrial SCADA-grade HUD interface complete with live canvas heatmaps, timeline-based emergency SOAR playbooks, semantic-style RAG search, and compliance checklists.

---

## 🧠 The Multi-Agent Engine

Every **1.4 seconds**, the platform runs a multi-agent reasoning cycle to analyze facility health:

| Agent Name | Core Responsibility | Key Telemetry Fused |
|---|---|---|
| **`GasCorrelationAgent`** | Tracks rates of change, spatial correlations, and multi-gas trends (e.g., CO and CH4 rising in tandem). | Gas concentration sensors (ppm), sensor delta values. |
| **`PermitCrossCheckAgent`** | Audits active permits against live environmental hazards (e.g., flagging hot work in high-gas zones). | Permit logs, permit coordinates, zone status. |
| **`ShiftPatternAgent`** | Analyzes human risk factors, worker counts in hazardous areas, and fatigue limits. | Access control logs, shift durations, team metrics. |
| **`MaintenanceStateAgent`** | Identifies equipment bypass statuses and pending inspection dates. | Maintenance schedule registry, valve statuses. |
| **`RiskFusionAgent`** | Consolidates all agent observations using a weighted heuristic to calculate absolute risk. | Unified reports, lead times, confidence metrics. |

---

## 💻 Control HUD Modules

The dashboard is structured into **seven production-grade modules** mapping directly to standard plant operations:

* **🚨 Risk Command**: SCADA-inspired display showing live sensor charts, real-time agent reasoning trace logs, and compound risk alerts.
* **⬡ Geospatial Heatmap**: Interactive, canvas-rendered plant map displaying pulsing hazard levels, active permit zones, and real-time worker tracks.
* **⌗ Permit Intelligence**: Cross-checks and flags conflicting work permits (e.g., confined-space entries during steam purges).
* **⌬ Incident Pattern RAG**: Local semantic-style retriever searching across safety manuals, OISD standards, and DGMS circulars to match current telemetry trends with historical incidents.
* **⚡ Emergency Orchestrator**: Orchestrates a 7-step response timeline (sirens, phone/SMS notifications, equipment lockouts, and preliminary incident reporting).
* **✓ Compliance Audit**: Computes real-time compliance scores based on Factory Act checklists, detailing outstanding corrective actions.
* **▲ Predictive Analytics**: Executive dashboard detailing Mean Time to Detect (MTTD), false negative benchmarks, and risk distribution trends.

---

## 🚀 Quick Launch & Demo Guide

### **Requirements:**
* **Node.js (v14+)** is the only optional dependency for running a local server.
* The application runs fully client-side and can be run without Node.js by opening the HTML file directly.

### **Option A: One-Click Run (Easiest)**
* **Windows**: Double-click `start_windows.bat`
* **macOS / Linux**: Double-click `start_mac_linux.sh` (or run `./start_mac_linux.sh` in the terminal)

*This will boot up the local static server and automatically open **http://localhost:3000** in your browser.*

### **Option B: Command Line**
```bash
# Clone or navigate to the directory
cd safety-intel

# Start the zero-dependency server
npm start
```
Open **http://localhost:3000** (Chrome recommended for optimal canvas performance).

### **Option C: Serverless Static Run**
If Node.js is not installed, simply double-click [index.html](file:///c:/Users/Dell/Downloads/SENTINEL-OS_Industrial_Safety_Intelligence_1/safety-intel/index.html) to open the HUD directly in any web browser.

---

## 🎥 Tips for Live Demos & Recording

To get the most out of your live demonstration:
1. **Maximize the Browser**: The UI is optimized for a wide control-room layout.
2. **Accelerate Time**: Change the **SIM SPEED** selector in the top-right to **4x** to see compound risk triggers and alert transitions animate rapidly.
3. **Walkthrough Order**: 
   * Start at **Risk Command** (allow 20s for an organic risk trigger to fire).
   * Move to the **Geospatial Heatmap** to watch the affected zone pulse red.
   * Check **Permit Intelligence** (select "Flagged Only" to isolate conflicting permits).
   * Run a semantic query in the **Incident Pattern RAG** engine.
   * Navigate to **Emergency Orchestrator** and click *"Simulate Confirmed Trigger"* to watch the automated response playbook execute live.

---

## 🛠️ Production Roadmap

To transition this client-side prototype into a field-ready enterprise deployment:

```mermaid
graph TD
    A[IoT & SCADA Sensors] -->|MQTT / OPC-UA| B[Kafka Stream Ingest]
    C[EHS Permit System] -->|REST API / Webhooks| D[Data Lake / PostgreSQL]
    B --> E[Risk Fusion Engine]
    D --> E
    E -->|Real-Time Inference| F[Multi-Agent Reasoning]
    F -->|Weighted Risk Score| G[Enterprise Control Room]
    F -->|Alerts| H[SOAR: Twilio / PagerDuty]
```

* **Data Ingestion**: Swap client-side mock loops with MQTT or OPC-UA messaging clients.
* **Vector Database**: Connect the RAG interface to a vector store (e.g., PostgreSQL with pgvector) containing full PDF corpuses of OISD/DGMS regulatory documentation.
* **ML Integration**: Replace the heuristic risk engine with graph neural networks (GNNs) training on historical equipment-permit-risk dependency charts.
* **Orchestration**: Hook up Twilio, PagerDuty, or physical alarm gateways to the Emergency Orchestrator timeline.

---

## 📊 Judging-Criteria Alignment

* **Technical Innovation**: Performs compound, multi-signal hazard predictions rather than simple single-value threshold alerts.
* **Business Impact**: Solves the core visibility and intelligence issues highlighted in industrial incidents like Visakhapatnam.
* **User Experience**: Premium, low-fatigue industrial HUD design with responsive animations and dark control room aesthetic.
* **Technical Excellence**: Pure JavaScript and HTML5 canvas engine built with zero heavy framework bloat.
