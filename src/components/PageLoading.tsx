import Icon from "./Icon";

/** Shown while a route chunk downloads, or inside the shell on navigation. */
export function RouteFallback() {
  return (
    <div className="bootScreen" role="status" aria-live="polite">
      <span className="brandMark" aria-hidden="true">
        c<span>/</span>
      </span>
      <span className="bootScreen_text">Commons load ho raha hai…</span>
    </div>
  );
}

export function PageFallback() {
  return (
    <div className="pageFallback" role="status" aria-live="polite">
      <div className="pageFallback_bar" />
      <div className="pageFallback_title" />
      <div className="pageFallback_lines">
        <span />
        <span />
        <span />
      </div>
      <span className="srOnly">
        <Icon name="clock" size={16} /> Page load ho raha hai
      </span>
    </div>
  );
}

export default RouteFallback;
