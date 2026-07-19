import { GlobalAlert } from "../types";

export const mockGlobalAlerts: GlobalAlert[] = [
  {
    id: "g1",
    title: "US Fed Signals Interest Rate Cut",
    severity: "info",
    sectorAffected: "IT Services & Banking",
    description: "The US Federal Reserve hinted at a potential 25 bps rate cut in the upcoming meet. This is highly favorable for FII inflows into Indian technology sector (TCS, INFY) and high-growth private banks.",
    date: "2026-07-18"
  },
  {
    id: "g2",
    title: "Crude Oil Surges past $83/Barrel",
    severity: "warning",
    sectorAffected: "Energy, Conglomerate & FMCG",
    description: "Escalating geopolitical friction in shipping lanes has pushed crude Brent benchmarks higher. This affects RELIANCE refining margins, benefits oil explorers, but poses raw-material inflation risk for FMCG giants like HUL and ITC.",
    date: "2026-07-17"
  },
  {
    id: "g3",
    title: "Union Budget: Infrastructure Capex Boost",
    severity: "critical",
    sectorAffected: "Capital Goods & Infrastructure",
    description: "Indian Government has announced a 11.5% YoY expansion in capital expenditure pipeline. Larsen & Toubro (LT) and State Bank of India (SBIN) are primary systemic beneficiaries of direct order pipelines and credit off-take.",
    date: "2026-07-15"
  },
  {
    id: "g4",
    title: "Monsoon Coverage Reaches 98% of Long-Period Average",
    severity: "info",
    sectorAffected: "FMCG & Consumer Staples",
    description: "The Indian Meteorological Department reported robust precipitation distribution across rural heartlands. This clears agricultural distress and triggers strong structural demand recovery for HUL and ITC in Q2/Q3.",
    date: "2026-07-12"
  }
];
