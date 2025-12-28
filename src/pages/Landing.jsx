import { useNavigate } from "react-router-dom";
import "./landing.css";

export default function Landing() {
  const navigate = useNavigate();

  function goToDashboard(e) {
    e?.preventDefault?.();
    navigate("/dashboard");
  }

  return (
    <div className="landing-wrap">
      <div className="landing-card">
        <div className="landing-title">INDEXBREADTH</div>

        <div className="landing-text">
          IndexBreadth is a dashboard that shows how many stocks inside an index
          are advancing and declining across multiple timeframes.
        </div>

        {/* IMPORTANT: type="button" prevents form submit */}
        <button type="button" className="landing-btn" onClick={goToDashboard}>
          View
        </button>
      </div>
    </div>
  );
}
