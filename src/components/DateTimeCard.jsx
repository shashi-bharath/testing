import { useEffect, useMemo, useState } from "react";
import "./dateTimeCard.css";

const IST_OFFSET_MIN = 330;

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toIST(now) {
  return new Date(now.getTime() + IST_OFFSET_MIN * 60 * 1000);
}

export default function DateTimeCard() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { timeStr, dayStr, dateStr } = useMemo(() => {
    const ist = toIST(now);

    const hh = pad2(ist.getUTCHours());
    const mm = pad2(ist.getUTCMinutes());
    const ss = pad2(ist.getUTCSeconds());

    const timeStr = `${hh}:${mm}:${ss}`;

    const dayStr = ist
      .toLocaleDateString("en-US", { weekday: "long" })
      .toUpperCase();

    const dateStr = ist.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    return { timeStr, dayStr, dateStr };
  }, [now]);

  return (
    <div className="dtCard">
      <div className="dtTime">{timeStr}</div>
      <div className="dtMeta">
        <div className="dtDay">{dayStr}</div>
        <div className="dtDate">{dateStr}</div>
      </div>
    </div>
  );
}
