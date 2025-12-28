import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import IndexContributors from "../components/IndexContributors";
import BreadthCard from "../components/BreadthCard";
import "./dashboard.css";

function toRows(arr) {
  return (arr || []).map((x) => ({ time: x.slot_label, adv: x.green, dec: x.red }));
}

export default function Dashboard() {
  const location = useLocation();

  const [contributors, setContributors] = useState(null);
  const [breadth, setBreadth] = useState(null);
  const [err, setErr] = useState("");

  async function fetchAll() {
    try {
      setErr("");
      const [cRes, bRes] = await Promise.all([
        fetch("/api/contributors"),
        fetch("/api/breadth/nifty50/today"),
      ]);

      const cJson = await cRes.json();
      const bJson = await bRes.json();

      if (!cJson.ok) throw new Error(cJson.error || "Contributors API failed");
      if (!bJson.ok) throw new Error(bJson.error || "Breadth API failed");

      setContributors(cJson);
      setBreadth(bJson);
    } catch (e) {
      setErr(String(e.message || e));
    }
  }

  useEffect(() => {
    fetchAll();
    const t = setInterval(fetchAll, 60000); // ✅ safe polling (no rate limit pain)
    return () => clearInterval(t);
  }, []);

  const rows5 = breadth ? toRows(breadth.intervals["5"]) : [];
  const rows15 = breadth ? toRows(breadth.intervals["15"]) : [];
  const rows60 = breadth ? toRows(breadth.intervals["60"]) : [];

  const isDashboard = location.pathname === "/" || location.pathname === "/dashboard";
  const isHistorical = location.pathname.startsWith("/historical");

  return (
    <div className="db-wrap">
      {/* ===== HEADER ===== */}
      <div className="db-top">
        <div className="db-header">INDEXBREADTH</div>

        {/* Page selector */}
        <div className="db-pageTabs" role="tablist" aria-label="Pages">
          <Link
            to="/dashboard"
            className={`db-pageTab ${isDashboard ? "active" : ""}`}
            role="tab"
            aria-selected={isDashboard}
          >
            DASHBOARD
          </Link>
          <Link
            to="/historical"
            className={`db-pageTab ${isHistorical ? "active" : ""}`}
            role="tab"
            aria-selected={isHistorical}
          >
            HISTORICAL DATA
          </Link>
        </div>

        {/* Index selector (UI only for now) */}
        <div className="db-indexTabs" role="tablist" aria-label="Index selector">
          <button className="db-indexTab active" type="button">
            NIFTY50
          </button>
          <button className="db-indexTab" type="button">
            NIFTYBANK
          </button>
          <button className="db-indexTab" type="button">
            SENSEX
          </button>
        </div>
      </div>

      {err ? <div className="db-error">❌ {err}</div> : null}

      {/* ===== MAIN GRID ===== */}
      <div className="db-grid">
        <div className="db-col">
          {contributors ? (
            <IndexContributors
              indexName={contributors.index}
              indexLtp={contributors.indexLtp}
              totalContribution={contributors.totalContribution}
              updateHint={contributors.updateHint}
              items={contributors.items}
              maxRows={60}
            />
          ) : (
            <div className="db-skeleton">Loading contributors…</div>
          )}
        </div>

        <div className="db-col">
          <BreadthCard
            title="NIFTY50 • 5m Candle Breadth"
            subtitle={
              breadth?.message
                ? breadth.message
                : "Shows: 09:15 → 15:30 · Today · Updates on candle close"
            }
            badgeText="OPEN"
            rows={rows5}
            maxHeight={680}
            footerText="Counts stocks where Close > Open (adv) and Close < Open (dec) for each 5m candle."
          />
        </div>

        <div className="db-col db-rightStack">
          <BreadthCard
            title="NIFTY50 • 15m Candle Breadth"
            subtitle="Derived from 5m candles (open=first, close=last)."
            badgeText="OPEN"
            rows={rows15}
            maxHeight={330}
            footerText="Updates when a 15-minute block completes."
          />

          <BreadthCard
            title="NIFTY50 • 1h Candle Breadth"
            subtitle="Derived from 5m candles grouped into 60m blocks."
            badgeText="OPEN"
            rows={rows60}
            maxHeight={330}
            footerText="Updates when an hourly block completes."
          />
        </div>
      </div>
    </div>
  );
}
