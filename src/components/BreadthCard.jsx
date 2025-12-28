import "./breadthCard.css";

export default function BreadthCard({
  title,
  subtitle,
  badgeText = "OPEN",
  rows = [],
  footerText = "",
  loading = false,
  variant = "small", // "big" | "small"
}) {
  return (
    <div className={`bc-card ${variant === "big" ? "bc-big" : "bc-small"}`}>
      <div className="bc-head">
        <div className="bc-headLeft">
          <div className="bc-title">{title}</div>
          <div className="bc-sub">{subtitle}</div>
        </div>

        <div className="bc-badge">{badgeText}</div>
      </div>

      {/* Scroll is inside this table wrapper */}
      <div className="bc-tableWrap">
        <div className="bc-table">
          <div className="bc-row bc-rowHead">
            <div className="bc-cell bc-time">Time</div>
            <div className="bc-cell bc-adv">Adv</div>
            <div className="bc-cell bc-dec">Dec</div>
          </div>

          {loading ? (
            <div className="bc-state">Loading…</div>
          ) : rows?.length ? (
            rows.map((r, i) => (
              <div className="bc-row" key={`${r.time}-${i}`}>
                <div className="bc-cell bc-timeVal">{r.time}</div>
                <div className="bc-cell bc-advVal">{r.adv}</div>
                <div className="bc-cell bc-decVal">{r.dec}</div>
              </div>
            ))
          ) : (
            <div className="bc-state">No rows yet.</div>
          )}
        </div>
      </div>

      {footerText ? <div className="bc-foot">{footerText}</div> : null}
    </div>
  );
}
