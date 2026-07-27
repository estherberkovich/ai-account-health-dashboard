import React, { useState, useMemo } from "react";
import { AlertTriangle, TrendingUp, TrendingDown, Sparkles, X, Loader2, ChevronRight, Minus } from "lucide-react";

// ---------------------------------------------------------------------------
// DESIGN TOKENS
// Ink (#0F1115) background, Panel (#171A21) cards, Paper (#EDEEF0) text
// Signal colors: Healthy #33C481 / Watch #F2B84B / Risk #F2545B / Accent #6C8CFF
// Display face: Space Grotesk. Body: Inter. Data/mono: JetBrains Mono.
// ---------------------------------------------------------------------------

const FONT_IMPORT_URL =
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap";

const TIER = {
  healthy: { label: "Healthy", color: "#33C481", bg: "rgba(51,196,129,0.12)" },
  watch: { label: "Watch", color: "#F2B84B", bg: "rgba(242,184,75,0.12)" },
  risk: { label: "At Risk", color: "#F2545B", bg: "rgba(242,84,91,0.12)" },
};

function scoreTier(score) {
  if (score >= 75) return "healthy";
  if (score >= 50) return "watch";
  return "risk";
}

// ---------------------------------------------------------------------------
// SECTOR DEFINITIONS + FICTIONAL DATA
// Fintech is modeled on how a payments infra company (à la Checkout.com)
// evaluates merchant accounts. SaaS Product is modeled on a product-led
// B2B SaaS tool (à la Riverside.fm). Enterprise IT is modeled on an ITSM
// platform (à la SysAid). All company names, people, and figures below are
// entirely fictional.
// ---------------------------------------------------------------------------

const SECTORS = {
  fintech: {
    label: "Fintech / Payments",
    accent: "#6C8CFF",
    metricDefs: [
      { key: "authRate", label: "Authorization rate", suffix: "%", weight: 0.4, direction: "up" },
      { key: "volumeChange", label: "Txn volume Δ (90d)", suffix: "%", weight: 0.2, direction: "up", signed: true },
      { key: "integrationHealth", label: "Integration health", suffix: "%", weight: 0.2, direction: "up" },
      { key: "openIncidents", label: "Open incidents", suffix: "", weight: 0.2, direction: "down", maxForScore: 5 },
    ],
    accounts: [
      {
        id: "fx1", name: "Northgate Retail Group", tier: "Enterprise", value: 480000, owner: "You",
        lastContact: "3 days ago", trend: [82, 80, 79, 74, 71, 68],
        metrics: { authRate: 91, volumeChange: -12, integrationHealth: 78, openIncidents: 2 },
        notes: "Migrated to 3DS2 last quarter; support ticket volume up 30% since.",
      },
      {
        id: "fx2", name: "Bloom & Co Marketplace", tier: "Mid-Market", value: 156000, owner: "You",
        lastContact: "1 day ago", trend: [88, 89, 91, 90, 92, 93],
        metrics: { authRate: 96, volumeChange: 18, integrationHealth: 95, openIncidents: 0 },
        notes: "Expanding to EU checkout flow next month — upsell opportunity.",
      },
      {
        id: "fx3", name: "Verdant Mobility", tier: "Enterprise", value: 610000, owner: "You",
        lastContact: "9 days ago", trend: [70, 66, 60, 55, 48, 44],
        metrics: { authRate: 79, volumeChange: -24, integrationHealth: 52, openIncidents: 4 },
        notes: "CTO escalated a failed payout batch twice in the last month.",
      },
      {
        id: "fx4", name: "Solace Subscriptions", tier: "SMB", value: 42000, owner: "You",
        lastContact: "6 days ago", trend: [85, 84, 86, 85, 87, 86],
        metrics: { authRate: 93, volumeChange: 4, integrationHealth: 88, openIncidents: 0 },
        notes: "Stable, low-touch account. No open items.",
      },
      {
        id: "fx5", name: "Ferro Industrial Supply", tier: "Mid-Market", value: 210000, owner: "You",
        lastContact: "14 days ago", trend: [76, 72, 69, 63, 58, 53],
        metrics: { authRate: 84, volumeChange: -9, integrationHealth: 61, openIncidents: 3 },
        notes: "Renewal in 45 days. Champion (Head of Payments) left the company last month.",
      },
    ],
  },
  saas: {
    label: "SaaS Product",
    accent: "#7BD6C4",
    metricDefs: [
      { key: "featureAdoption", label: "Feature adoption", suffix: "%", weight: 0.35, direction: "up" },
      { key: "weeklyActive", label: "Weekly active usage", suffix: "%", weight: 0.25, direction: "up" },
      { key: "nps", label: "NPS", suffix: "", weight: 0.2, direction: "up", maxForScore: 100, offset: -100 },
      { key: "seatUtilization", label: "Seat utilization", suffix: "%", weight: 0.2, direction: "up" },
    ],
    accounts: [
      {
        id: "sa1", name: "Wavelength Studios", tier: "Team", value: 18000, owner: "You",
        lastContact: "2 days ago", trend: [90, 91, 89, 92, 91, 93],
        metrics: { featureAdoption: 82, weeklyActive: 76, nps: 62, seatUtilization: 88 },
        notes: "Power users of the new AI editing suite — strong expansion candidate.",
      },
      {
        id: "sa2", name: "Anchor Point Media", tier: "Business", value: 54000, owner: "You",
        lastContact: "5 days ago", trend: [68, 65, 61, 57, 53, 49],
        metrics: { featureAdoption: 34, weeklyActive: 40, nps: 12, seatUtilization: 45 },
        notes: "Only 3 of 12 licensed seats active in the last 30 days.",
      },
      {
        id: "sa3", name: "Kepler Podcast Network", tier: "Team", value: 22000, owner: "You",
        lastContact: "1 day ago", trend: [79, 81, 80, 83, 85, 86],
        metrics: { featureAdoption: 71, weeklyActive: 68, nps: 45, seatUtilization: 79 },
        notes: "Asked about API access for their internal publishing pipeline.",
      },
      {
        id: "sa4", name: "Fernway Learning", tier: "Business", value: 61000, owner: "You",
        lastContact: "11 days ago", trend: [60, 55, 50, 46, 41, 36],
        metrics: { featureAdoption: 28, weeklyActive: 22, nps: -8, seatUtilization: 31 },
        notes: "Renewal in 30 days. Two support tickets about export quality unresolved.",
      },
      {
        id: "sa5", name: "Mosaic Creator Collective", tier: "Team", value: 15000, owner: "You",
        lastContact: "4 days ago", trend: [84, 85, 86, 85, 87, 88],
        metrics: { featureAdoption: 74, weeklyActive: 70, nps: 51, seatUtilization: 82 },
        notes: "Healthy and steady. Good candidate for a case study.",
      },
    ],
  },
  it: {
    label: "Enterprise IT / ITSM",
    accent: "#F2B84B",
    metricDefs: [
      { key: "slaCompliance", label: "SLA compliance", suffix: "%", weight: 0.3, direction: "up" },
      { key: "automationAdoption", label: "Automation adoption", suffix: "%", weight: 0.25, direction: "up" },
      { key: "csat", label: "CSAT", suffix: "%", weight: 0.25, direction: "up" },
      { key: "openTickets", label: "Open backlog tickets", suffix: "", weight: 0.2, direction: "down", maxForScore: 60 },
    ],
    accounts: [
      {
        id: "it1", name: "Cardinal Health Systems", tier: "Enterprise", value: 320000, owner: "You",
        lastContact: "4 days ago", trend: [88, 87, 89, 90, 88, 91],
        metrics: { slaCompliance: 97, automationAdoption: 64, csat: 92, openTickets: 8 },
        notes: "Rolling out AI agent for L1 tickets — strong expansion signal.",
      },
      {
        id: "it2", name: "Union Freight Logistics", tier: "Mid-Market", value: 98000, owner: "You",
        lastContact: "8 days ago", trend: [72, 69, 65, 60, 56, 51],
        metrics: { slaCompliance: 81, automationAdoption: 22, csat: 68, openTickets: 41 },
        notes: "Backlog has tripled since their admin left in Q2 and wasn't replaced.",
      },
      {
        id: "it3", name: "Greystone Municipal Services", tier: "Enterprise", value: 275000, owner: "You",
        lastContact: "2 days ago", trend: [80, 81, 79, 82, 83, 84],
        metrics: { slaCompliance: 92, automationAdoption: 48, csat: 85, openTickets: 15 },
        notes: "Procurement cycle for renewal starts next quarter — needs early ROI deck.",
      },
      {
        id: "it4", name: "Bramwell School District", tier: "Mid-Market", value: 64000, owner: "You",
        lastContact: "20 days ago", trend: [58, 54, 47, 42, 38, 33],
        metrics: { slaCompliance: 71, automationAdoption: 9, csat: 54, openTickets: 57 },
        notes: "No executive contact in 60+ days. IT director stopped responding to emails.",
      },
      {
        id: "it5", name: "Palisade Financial Group", tier: "Enterprise", value: 410000, owner: "You",
        lastContact: "1 day ago", trend: [90, 91, 90, 92, 93, 94],
        metrics: { slaCompliance: 98, automationAdoption: 71, csat: 94, openTickets: 4 },
        notes: "Reference customer. Considering them for the case study program.",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// FALLBACK INSIGHTS
// The "Generate insight" button calls the Anthropic API directly from the
// browser. That works inside Claude.ai (which proxies the request), but a
// standalone deployment (e.g. on Vercel) has no API key and the call will
// fail. Rather than let the button error out for anyone viewing the live
// demo, we fall back to a pre-written example insight so the demo always
// looks and feels complete.
// ---------------------------------------------------------------------------

const FALLBACK_INSIGHTS = {
  fx1: { summary: "Northgate's authorization rate is solid at 91%, but transaction volume has dropped 12% over 90 days and integration health has slipped to 78% alongside two open incidents. The trend line shows a steady four-point decline over recent check-ins.", recommendation: "Schedule a technical review call to diagnose the integration issues before the next check-in." },
  fx2: { summary: "Bloom & Co is performing strongly across every metric, with a 96% authorization rate and 18% volume growth. Their planned EU checkout expansion next month is a clear signal of continued investment in the platform.", recommendation: "Proactively reach out about the EU expansion to scope a potential upsell." },
  fx3: { summary: "Verdant Mobility is in clear decline: authorization rate has dropped to 79%, volume is down 24%, and four incidents remain open, including two escalated payout failures. This is the sharpest downward trend in the portfolio.", recommendation: "Escalate internally for an executive-to-executive call within the week." },
  fx4: { summary: "Solace Subscriptions is a stable, low-touch account with no open incidents and consistent metrics across the last six check-ins. Nothing here requires immediate attention.", recommendation: "Keep on a standard quarterly check-in cadence." },
  fx5: { summary: "Ferro Industrial's score has fallen steadily as authorization rate and integration health both weakened, and their champion left the company last month. With renewal in 45 days and no new stakeholder identified, this account needs re-engagement.", recommendation: "Map the new decision-maker at Ferro before the renewal conversation starts." },
  sa1: { summary: "Wavelength Studios shows strong, improving engagement with 82% feature adoption and heavy use of the new AI editing suite. Their trend line has moved up over the last six check-ins.", recommendation: "Position them as a case study candidate and explore a seat expansion." },
  sa2: { summary: "Anchor Point Media is disengaging fast: only 3 of 12 seats are active, feature adoption sits at 34%, and NPS has dropped to 12. The trend shows five consecutive declines.", recommendation: "Book an urgent adoption review to understand why usage has collapsed." },
  sa3: { summary: "Kepler Podcast Network is trending upward with steady feature adoption growth and a recent request for API access to their publishing pipeline, signaling deeper product integration.", recommendation: "Follow up on the API access request — it's a strong expansion signal." },
  sa4: { summary: "Fernway Learning is at serious risk: feature adoption has fallen to 28%, NPS is negative, and two support tickets about export quality remain unresolved, with renewal only 30 days away.", recommendation: "Resolve the open support tickets immediately and prepare a save-play before renewal." },
  sa5: { summary: "Mosaic Creator Collective is healthy and steady, with consistent adoption and usage metrics across all six check-ins and no open issues.", recommendation: "Approach them about participating in a customer case study." },
  it1: { summary: "Cardinal Health Systems is performing excellently, with 97% SLA compliance and growing automation adoption as they roll out an AI agent for L1 tickets — a strong signal of platform investment.", recommendation: "Support the AI agent rollout closely and flag them for an expansion conversation." },
  it2: { summary: "Union Freight's backlog has tripled to 41 open tickets since their admin left in Q2 without a replacement, and automation adoption remains low at 22%. The trend shows a consistent five-point decline.", recommendation: "Offer a temporary staffing or automation workshop to help clear the backlog." },
  it3: { summary: "Greystone Municipal is stable and trending slightly upward, with strong SLA compliance and a manageable backlog. Their renewal procurement cycle starts next quarter.", recommendation: "Start preparing an ROI deck now, ahead of their procurement cycle." },
  it4: { summary: "Bramwell School District is a clear at-risk account: the backlog has grown to 57 tickets, automation adoption is just 9%, and there has been no executive contact in over 60 days.", recommendation: "Attempt a final direct outreach to the IT director before treating this as a lost relationship." },
  it5: { summary: "Palisade Financial is the strongest account in the portfolio, with 98% SLA compliance, high automation adoption, and a steadily improving trend line across all check-ins.", recommendation: "Nominate them for the reference customer / case study program." },
};

// ---------------------------------------------------------------------------
// SCORING
// ---------------------------------------------------------------------------

function normalizeMetric(def, rawValue) {
  if (def.key === "openIncidents" || def.key === "openTickets") {
    const capped = Math.min(rawValue, def.maxForScore);
    return 100 - (capped / def.maxForScore) * 100;
  }
  if (def.key === "volumeChange") {
    // -30% -> 0, 0% -> 60, +30% -> 100 (roughly)
    return Math.max(0, Math.min(100, 60 + rawValue * 1.5));
  }
  if (def.key === "nps") {
    // -100..100 -> 0..100
    return Math.max(0, Math.min(100, (rawValue + 100) / 2));
  }
  return Math.max(0, Math.min(100, rawValue));
}

function computeHealthScore(sectorKey, account) {
  const defs = SECTORS[sectorKey].metricDefs;
  let total = 0;
  defs.forEach((def) => {
    const raw = account.metrics[def.key];
    const normalized = normalizeMetric(def, raw);
    total += normalized * def.weight;
  });
  return Math.round(total);
}

function formatMoney(n) {
  return "$" + n.toLocaleString("en-US");
}

// ---------------------------------------------------------------------------
// UI PIECES
// ---------------------------------------------------------------------------

function ScoreRing({ score, accent }) {
  const tier = TIER[scoreTier(score)];
  return (
    <div
      style={{
        width: 56, height: 56, borderRadius: "50%",
        background: `conic-gradient(${tier.color} ${score * 3.6}deg, #262A34 0deg)`,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}
    >
      <div style={{
        width: 44, height: 44, borderRadius: "50%", background: "#171A21",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, fontSize: 15, color: "#EDEEF0",
      }}>
        {score}
      </div>
    </div>
  );
}

function TrajectoryStrip({ trend }) {
  const max = Math.max(...trend);
  const min = Math.min(...trend);
  const range = max - min || 1;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 28 }}>
      {trend.map((v, i) => {
        const h = 6 + ((v - min) / range) * 22;
        const tier = TIER[scoreTier(v)];
        return (
          <div key={i} style={{
            width: 5, height: h, borderRadius: 2, background: tier.color, opacity: 0.55 + (i / trend.length) * 0.45,
          }} />
        );
      })}
    </div>
  );
}

function TrendIcon({ trend }) {
  const delta = trend[trend.length - 1] - trend[0];
  if (delta > 3) return <TrendingUp size={14} color="#33C481" />;
  if (delta < -3) return <TrendingDown size={14} color="#F2545B" />;
  return <Minus size={14} color="#8A8F98" />;
}

function AccountCard({ account, sectorKey, score, accent, onOpen }) {
  const tier = TIER[scoreTier(score)];
  return (
    <button
      onClick={() => onOpen(account)}
      style={{
        background: "#171A21", border: "1px solid #262A34", borderRadius: 12,
        padding: 16, textAlign: "left", cursor: "pointer", width: "100%",
        display: "flex", flexDirection: "column", gap: 12, transition: "border-color 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = accent)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#262A34")}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 15, color: "#EDEEF0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {account.name}
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#8A8F98", marginTop: 2 }}>
            {account.tier} · {formatMoney(account.value)}
          </div>
        </div>
        <ScoreRing score={score} accent={accent} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{
          fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, color: tier.color,
          background: tier.bg, padding: "3px 8px", borderRadius: 20, letterSpacing: 0.3,
        }}>
          {tier.label}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <TrendIcon trend={account.trend} />
          <TrajectoryStrip trend={account.trend} />
        </div>
      </div>
    </button>
  );
}

function MetricRow({ def, value, accent }) {
  const normalized = normalizeMetric(def, value);
  const displayVal = def.key === "volumeChange" && value > 0 ? `+${value}` : value;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#8A8F98" }}>{def.label}</span>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#EDEEF0" }}>{displayVal}{def.suffix}</span>
      </div>
      <div style={{ height: 5, background: "#262A34", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${normalized}%`, background: accent, borderRadius: 3 }} />
      </div>
    </div>
  );
}

function DetailPanel({ account, sectorKey, score, accent, onClose }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const tier = TIER[scoreTier(score)];
  const defs = SECTORS[sectorKey].metricDefs;

  async function generateInsight() {
    setLoading(true);
    setError(null);
    try {
      const metricsSummary = defs.map((d) => `${d.label}: ${account.metrics[d.key]}${d.suffix}`).join(", ");
      const prompt = `You are a customer success operations assistant. Given this account, write a JSON object with two fields:
"summary" (2-3 sentences, exec tone, no fluff, referencing the specific metrics and notes) and
"recommendation" (1 concise sentence naming the single most important next action).
Respond with ONLY valid JSON, no markdown fences, no preamble.

Account: ${account.name} (${account.tier} tier, contract value ${formatMoney(account.value)})
Sector: ${SECTORS[sectorKey].label}
Health score: ${score}/100 (${tier.label})
Metrics: ${metricsSummary}
Recent notes: ${account.notes}
Health trend (last 6 check-ins, oldest to newest): ${account.trend.join(", ")}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!response.ok) throw new Error("API not reachable outside Claude.ai");
      const data = await response.json();
      const text = data.content.map((b) => b.text || "").join("\n");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setInsight(parsed);
    } catch (e) {
      // Live API call isn't reachable (e.g. this is a standalone deployment
      // outside Claude.ai). Fall back to a pre-written example insight so
      // the demo still feels complete rather than showing a broken button.
      const fallback = FALLBACK_INSIGHTS[account.id];
      if (fallback) {
        setInsight({ ...fallback, isFallback: true });
      } else {
        setError("Couldn't generate an insight right now. Try again in a moment.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,17,21,0.7)",
      display: "flex", justifyContent: "flex-end", zIndex: 50,
    }} onClick={onClose}>
      <div
        style={{
          width: "min(420px, 100%)", height: "100%", background: "#12141B",
          borderLeft: "1px solid #262A34", padding: 24, overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 19, color: "#EDEEF0" }}>
              {account.name}
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#8A8F98", marginTop: 2 }}>
              {account.tier} · {formatMoney(account.value)} · last contact {account.lastContact}
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#8A8F98" }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
          <ScoreRing score={score} accent={accent} />
          <div>
            <span style={{
              fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, color: tier.color,
              background: tier.bg, padding: "3px 8px", borderRadius: 20,
            }}>
              {tier.label}
            </span>
            <div style={{ marginTop: 6 }}>
              <TrajectoryStrip trend={account.trend} />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 600, color: "#EDEEF0", marginBottom: 12, letterSpacing: 0.4, textTransform: "uppercase" }}>
            Metrics
          </div>
          {defs.map((def) => (
            <MetricRow key={def.key} def={def} value={account.metrics[def.key]} accent={accent} />
          ))}
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 600, color: "#EDEEF0", marginBottom: 8, letterSpacing: 0.4, textTransform: "uppercase" }}>
            Latest note
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#B4B8C0", lineHeight: 1.5 }}>
            {account.notes}
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 600, color: "#EDEEF0", letterSpacing: 0.4, textTransform: "uppercase" }}>
              AI Insight
            </div>
            {!insight && (
              <button
                onClick={generateInsight}
                disabled={loading}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  background: accent, color: "#0F1115", border: "none", borderRadius: 8,
                  padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: loading ? "default" : "pointer",
                  fontFamily: "'Inter', sans-serif", opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} />}
                {loading ? "Generating…" : "Generate insight"}
              </button>
            )}
          </div>

          {error && <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#F2545B" }}>{error}</div>}

          {insight && (
            <div style={{ background: "#171A21", border: "1px solid #262A34", borderRadius: 10, padding: 14 }}>
              {insight.isFallback && (
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: "#5C6070", marginBottom: 10, letterSpacing: 0.3, textTransform: "uppercase" }}>
                  Example output — live generation runs inside Claude.ai
                </div>
              )}
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#DADCE1", lineHeight: 1.55, marginBottom: 12 }}>
                {insight.summary}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start", borderTop: "1px solid #262A34", paddingTop: 12 }}>
                <ChevronRight size={14} color={accent} style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#EDEEF0", fontWeight: 500, lineHeight: 1.5 }}>
                  {insight.recommendation}
                </div>
              </div>
            </div>
          )}

          {!insight && !loading && !error && (
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#5C6070", lineHeight: 1.5 }}>
              Generates a live executive summary and recommended next action using Claude, based on this account's metrics and notes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN APP
// ---------------------------------------------------------------------------

export default function AccountHealthDashboard() {
  const [sectorKey, setSectorKey] = useState("fintech");
  const [openAccount, setOpenAccount] = useState(null);
  const sector = SECTORS[sectorKey];

  const scored = useMemo(
    () => sector.accounts.map((a) => ({ ...a, score: computeHealthScore(sectorKey, a) })),
    [sectorKey]
  );

  const counts = useMemo(() => {
    const c = { healthy: 0, watch: 0, risk: 0 };
    scored.forEach((a) => c[scoreTier(a.score)]++);
    return c;
  }, [scored]);

  const atRiskValue = scored.filter((a) => scoreTier(a.score) === "risk").reduce((s, a) => s + a.value, 0);
  const totalValue = scored.reduce((s, a) => s + a.value, 0);

  return (
    <div style={{
      minHeight: "100%", background: "#0F1115", padding: "28px 24px 48px",
      fontFamily: "'Inter', sans-serif",
    }}>
      <link rel="stylesheet" href={FONT_IMPORT_URL} />
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 0.8s linear infinite; }
        * { box-sizing: border-box; }
      `}</style>

      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 24, color: "#EDEEF0" }}>
            Account Health
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#8A8F98", marginTop: 4 }}>
            Rule-based health scoring, sector-adaptive weighting, live AI insight generation
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {Object.entries(SECTORS).map(([key, s]) => (
            <button
              key={key}
              onClick={() => setSectorKey(key)}
              style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 13,
                padding: "9px 16px", borderRadius: 9, cursor: "pointer",
                border: sectorKey === key ? `1px solid ${s.accent}` : "1px solid #262A34",
                background: sectorKey === key ? "rgba(108,140,255,0.08)" : "transparent",
                color: sectorKey === key ? "#EDEEF0" : "#8A8F98",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 24,
        }}>
          {[
            { label: "Healthy", value: counts.healthy, color: TIER.healthy.color },
            { label: "Watch", value: counts.watch, color: TIER.watch.color },
            { label: "At risk", value: counts.risk, color: TIER.risk.color },
            { label: "Value at risk", value: formatMoney(atRiskValue), color: "#8A8F98", isText: true },
          ].map((stat) => (
            <div key={stat.label} style={{ background: "#171A21", border: "1px solid #262A34", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: "#8A8F98", marginBottom: 4 }}>{stat.label}</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 600, color: stat.isText ? "#EDEEF0" : stat.color }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
          {scored.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              sectorKey={sectorKey}
              score={account.score}
              accent={sector.accent}
              onOpen={setOpenAccount}
            />
          ))}
        </div>

        <div style={{ marginTop: 28, fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#5C6070" }}>
          Portfolio value: {formatMoney(totalValue)} across {scored.length} accounts · All account names and figures are fictional, for portfolio demonstration purposes.
        </div>
      </div>

      {openAccount && (
        <DetailPanel
          account={scored.find((a) => a.id === openAccount.id)}
          sectorKey={sectorKey}
          score={scored.find((a) => a.id === openAccount.id).score}
          accent={sector.accent}
          onClose={() => setOpenAccount(null)}
        />
      )}
    </div>
  );
}
