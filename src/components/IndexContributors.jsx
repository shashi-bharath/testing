import "./indexContributors.css";

export default function IndexContributors({
  indexName = "NIFTY50",
  indexLtp,
  totalContribution,
  updateHint = "Updates ~5s",
  items = [],
  maxRows = 60,
}) {
  const safeItems = (items || []).slice(0, maxRows);

  const maxAbs = Math.max(
    1,
    ...safeItems.map((x) => Math.abs(Number(x.contribution || 0)))
  );

  const totalColor =
    Number(totalContribution || 0) >= 0 ? "ic-totalPos" : "ic-totalNeg";

  return (
    <div className="ic-card">
      <div className="ic-head">
        <div>
          <div className="ic-title">{indexName} Contribution</div>
          <div className="ic-sub">
            {typeof indexLtp === "number" ? (
              <>
                Index LTP: <b>{indexLtp.toFixed(2)}</b> · {updateHint}
              </>
            ) : (
              updateHint
            )}
          </div>
        </div>

        <div className={`ic-total ${totalColor}`}>
          Total: {Number(totalContribution || 0).toFixed(2)}
        </div>
      </div>

      {/* ✅ scroll list */}
      <div className="ic-list">
        {safeItems.map((x) => {
          const v = Number(x.contribution || 0);
          const w = Math.max(0, Math.min(100, (Math.abs(v) / maxAbs) * 100));
          const positive = v >= 0;

          return (
            <div className="ic-row" key={x.symbol}>
              <div className="ic-sym">{x.symbol}</div>
              <div className={`ic-val ${positive ? "pos" : "neg"}`}>
                {v >= 0 ? "+" : ""}
                {v.toFixed(2)}
              </div>
              <div className="ic-barTrack">
                <div
                  className={`ic-barFill ${positive ? "pos" : "neg"}`}
                  style={{ width: `${w}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="ic-foot">
        Contribution ≈ weight × %change × index-level scaling (free-float method).
      </div>
    </div>
  );
}
