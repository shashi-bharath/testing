import { useEffect, useMemo, useRef, useState } from "react";
import "./datePickerPill.css";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function ymd(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseYMD(s) {
  // s: YYYY-MM-DD
  const [y, m, d] = (s || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonths(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function sameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function DatePickerPill({
  value,              // controlled value: "YYYY-MM-DD"
  onApply,            // (newYMD) => void
  min,                // optional "YYYY-MM-DD"
  max,                // optional "YYYY-MM-DD"
  placeholder = "Select date",
  compact = false,    // if you want smaller height
}) {
  const wrapperRef = useRef(null);

  const appliedDate = useMemo(() => parseYMD(value), [value]);
  const minDate = useMemo(() => parseYMD(min), [min]);
  const maxDate = useMemo(() => parseYMD(max), [max]);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(appliedDate || new Date());
  const [viewMonth, setViewMonth] = useState(
    startOfMonth(appliedDate || new Date())
  );

  // keep draft/view in sync when parent changes value
  useEffect(() => {
    if (appliedDate) {
      setDraft(appliedDate);
      setViewMonth(startOfMonth(appliedDate));
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  // close on outside click
  useEffect(() => {
    function onDocDown(e) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, []);

  const monthLabel = useMemo(() => {
    const m = viewMonth.toLocaleString("en-US", { month: "long" });
    return `${m} ${viewMonth.getFullYear()}`;
  }, [viewMonth]);

  const days = useMemo(() => {
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);

    // Monday-first grid like your image
    // JS: 0 Sun ... 6 Sat
    const jsDay = start.getDay();
    const mondayIndex = (jsDay + 6) % 7; // 0 for Mon ... 6 for Sun

    const grid = [];

    // leading days from prev month
    const prevMonthEnd = new Date(start.getFullYear(), start.getMonth(), 0);
    for (let i = mondayIndex - 1; i >= 0; i--) {
      const d = new Date(prevMonthEnd);
      d.setDate(prevMonthEnd.getDate() - i);
      grid.push({ date: d, muted: true });
    }

    // current month days
    for (let dd = 1; dd <= end.getDate(); dd++) {
      grid.push({ date: new Date(start.getFullYear(), start.getMonth(), dd), muted: false });
    }

    // trailing days to complete weeks (6 rows max)
    while (grid.length % 7 !== 0) {
      const last = grid[grid.length - 1].date;
      const d = new Date(last);
      d.setDate(last.getDate() + 1);
      grid.push({ date: d, muted: true });
    }

    // clamp to 6 rows (42 cells) like typical calendars
    if (grid.length < 42) {
      const last = grid[grid.length - 1].date;
      while (grid.length < 42) {
        const d = new Date(last);
        d.setDate(last.getDate() + (grid.length - (grid.length - 1)));
        grid.push({ date: d, muted: true });
      }
    } else if (grid.length > 42) {
      grid.length = 42;
    }

    return grid;
  }, [viewMonth]);

  function isDisabled(d) {
    if (minDate && d < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())) return true;
    if (maxDate && d > new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate())) return true;
    return false;
  }

  function openPicker() {
    setOpen((v) => !v);
  }

  function cancel() {
    // revert draft to applied, keep popover behavior like your image
    if (appliedDate) {
      setDraft(appliedDate);
      setViewMonth(startOfMonth(appliedDate));
    }
    setOpen(false);
  }

  function apply() {
    onApply?.(ymd(draft));
    setOpen(false);
  }

  return (
    <div className="dp-wrap" ref={wrapperRef}>
      <button
        type="button"
        className={`dp-pill ${compact ? "dp-pill--compact" : ""}`}
        onClick={openPicker}
      >
        <span className="dp-pillText">
          {value ? value.split("-").reverse().join("/") : placeholder}
        </span>

        <span className="dp-calIcon" aria-hidden="true">
          📅
        </span>
      </button>

      {open && (
        <div className="dp-pop">
          <div className="dp-head">
            <div className="dp-nav">
              <button
                type="button"
                className="dp-navBtn"
                onClick={() => setViewMonth(addMonths(viewMonth, -12))}
                aria-label="Previous year"
              >
                «
              </button>
              <button
                type="button"
                className="dp-navBtn"
                onClick={() => setViewMonth(addMonths(viewMonth, -1))}
                aria-label="Previous month"
              >
                ‹
              </button>
            </div>

            <div className="dp-month">{monthLabel}</div>

            <div className="dp-nav">
              <button
                type="button"
                className="dp-navBtn"
                onClick={() => setViewMonth(addMonths(viewMonth, 1))}
                aria-label="Next month"
              >
                ›
              </button>
              <button
                type="button"
                className="dp-navBtn"
                onClick={() => setViewMonth(addMonths(viewMonth, 12))}
                aria-label="Next year"
              >
                »
              </button>
            </div>
          </div>

          <div className="dp-dow">
            <div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div><div>Su</div>
          </div>

          <div className="dp-grid">
            {days.map(({ date, muted }, idx) => {
              const disabled = isDisabled(date);
              const selected = sameDay(date, draft);
              return (
                <button
                  key={idx}
                  type="button"
                  className={[
                    "dp-day",
                    muted ? "dp-day--muted" : "",
                    selected ? "dp-day--selected" : "",
                    disabled ? "dp-day--disabled" : "",
                  ].join(" ")}
                  onClick={() => {
                    if (disabled) return;
                    setDraft(date);
                    setViewMonth(startOfMonth(date));
                  }}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="dp-actions">
            <button type="button" className="dp-actionBtn dp-actionBtn--ghost" onClick={cancel}>
              Cancel
            </button>
            <button type="button" className="dp-actionBtn dp-actionBtn--solid" onClick={apply}>
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
