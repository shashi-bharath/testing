import "./topNav.css";

const INDICES = [
  { key: "NIFTY50", label: "NIFTY 50" },
  { key: "NIFTYBANK", label: "NIFTY BANK" },
  { key: "SENSEX", label: "SENSEX" },
];

export default function TopNav({
  activeTab = "dashboard",
  onTabChange,
  activeIndex = "NIFTY50",
  onIndexChange,
}) {
  return (
    <header className="tn-shell">
      <div className="tn-row">
        <div className="tn-brand">
          <div className="tn-brandTop">
            <div className="tn-mark" />
            <div className="tn-nameBlock">
              <div className="tn-title">INDEXBREADTH</div>
              <div className="tn-tagline">Breadth & contributors snapshot</div>
            </div>
          </div>

          <div className="tn-meta">
            <span className="tn-metaDot" />
            <span className="tn-metaText">IST · NSE</span>
          </div>
        </div>

        <nav className="tn-tabs">
          <button
            type="button"
            className={activeTab === "dashboard" ? "tn-tab isActive" : "tn-tab"}
            onClick={() => onTabChange?.("dashboard")}
          >
            DASHBOARD
          </button>

          <button
            type="button"
            className={activeTab === "historical" ? "tn-tab isActive" : "tn-tab"}
            onClick={() => onTabChange?.("historical")}
          >
            HISTORICAL
          </button>
        </nav>
      </div>

      <div className="tn-row tn-rowBottom">
        <div className="tn-segWrap">
          {INDICES.map((x) => {
            const selected = x.key === activeIndex;
            return (
              <button
                key={x.key}
                type="button"
                className={selected ? "tn-segBtn isActive" : "tn-segBtn"}
                onClick={() => onIndexChange?.(x.key)}
              >
                {x.label}
              </button>
            );
          })}
        </div>

        <div className="tn-rightHint">
          <span className="tn-hintPill">LIVE</span>
        </div>
      </div>
    </header>
  );
}
