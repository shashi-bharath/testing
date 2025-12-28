import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import BreadthCard from "../components/BreadthCard";
import "./historical.css";

function toRows(arr) {
  return (arr || []).map((x) => ({
    time: x.slot_label,
    adv: x.green,
    dec: x.red,
  }));
}

function yyyyMmDdLocal(d = new Date()) {
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export default function HistoricalData() {
  const [indexKey, setIndexKey] = useState("nifty50");
  const [selectedDay, setSelectedDay] = useState(yyyyMmDdLocal());
  const [appliedDay, setAppliedDay] = useState(yyyyMmDdLocal());

  const [breadth, setBreadth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function fetchHistorical(dayStr) {
    setLoading(true);
    setErr("");
    try {
      const url = `/api/breadth/${indexKey}/by-day-multi?day=${encodeURIComponent(
        dayStr
      )}`;
      const res = await fetch(url);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Historical breadth API failed");
      setBreadth(json);
    } catch (e) {
      setBreadth(null);
      setErr(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHistorical(appliedDay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indexKey, appliedDay]);

  const shownDay = breadth?.day || appliedDay;

  const rows5 = useMemo(
    () => (breadth ? toRows(breadth.intervals?.["5"]) : []),
    [breadth]
  );
  const rows15 = useMemo(
    () => (breadth ? toRows(breadth.intervals?.["15"]) : []),
    [breadth]
  );
  const rows60 = useMemo(
    () => (breadth ? toRows(breadth.intervals?.["60"]) : []),
    [breadth]
  );

  return (
    <div className="hist-page">
      <header className="hist-header">
        <div className="hist-brand">INDEXBREADTH</div>

        <div className="hist-controls">
          {/* ✅ SPA-safe tabs (no reload, correct route) */}
          <div className="hist-tabs">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `hist-tab ${isActive ? "active" : ""}`
              }
            >
              DASHBOARD
            </NavLink>

            <NavLink
              to="/historical"
              className={({ isActive }) =>
                `hist-tab ${isActive ? "active" : ""}`
              }
            >
              HISTORICAL DATA
            </NavLink>
          </div>

          <div className="hist-pills">
            <button
              className={`hist-pill ${indexKey === "nifty50" ? "active" : ""}`}
              onClick={() => setIndexKey("nifty50")}
              type="button"
            >
              NIFTY50
            </button>
            <button className="hist-pill" type="button" disabled>
              NIFTYBANK
            </button>
            <button className="hist-pill" type="button" disabled>
              SENSEX
            </button>
          </div>

          <div className="hist-dateRow">
            <div className="hist-dateBox">
              <input
                className="hist-dateInput"
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
              />
              <button
                className="hist-apply"
                type="button"
                onClick={() => setAppliedDay(selectedDay)}
              >
                APPLY
              </button>
            </div>

            <div className="hist-note">
              {loading
                ? "Loading…"
                : err
                ? `❌ ${err}`
                : breadth?.meta?.note
                ? breadth.meta.note
                : ""}
            </div>
          </div>
        </div>
      </header>

      {/* ✅ IMPORTANT: wrapper height is fixed so right stack has room */}
      <main className="hist-grid">
        <section className="hist-left">
          <BreadthCard
            title="NIFTY50 • 5m Candle Breadth"
            subtitle={`Shows: 09:15 → 15:30 · Date: ${shownDay} · Updates every 5 minutes`}
            badgeText="OPEN"
            rows={rows5}
            loading={loading}
            variant="big"
            footerText="Candle breadth: for each 5-minute candle, counts stocks whose Close > Open (adv) and Close < Open (dec)."
          />
        </section>

        <section className="hist-right">
          <div className="hist-rightTop">
            <BreadthCard
              title="NIFTY50 • 15m Candle Breadth"
              subtitle={`Shows: 09:15 → 15:30 · Date: ${shownDay} · Updates every 15 minutes`}
              badgeText="OPEN"
              rows={rows15}
              loading={loading}
              variant="small"
              footerText="Breadth counts stocks with Close > Open (adv) and Close < Open (dec) for the same candle."
            />
          </div>

          <div className="hist-rightBottom">
            <BreadthCard
              title="NIFTY50 • 1h Candle Breadth"
              subtitle={`Shows: 09:15 → 15:30 · Date: ${shownDay} · Updates every 1 hour`}
              badgeText="OPEN"
              rows={rows60}
              loading={loading}
              variant="small"
              footerText="Hourly breadth computed from 60-minute blocks inside the selected day."
            />
          </div>
        </section>
      </main>

      <div className="hist-bottomPad" />
    </div>
  );
}
