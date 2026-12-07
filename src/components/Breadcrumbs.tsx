import { Link } from "react-router-dom";
import Icon from "./Icon";

export type Crumb = { label: string; to: string };

/** A single, quiet trail at the top of every page. */
export default function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Page ka path">
      <ol>
        {trail.map((crumb, index) => {
          const last = index === trail.length - 1;
          return (
            <li key={`${crumb.to}-${index}`}>
              {index > 0 && <Icon name="chevron-right" size={13} aria-hidden="true" />}
              {last ? (
                <span aria-current="page">{crumb.label}</span>
              ) : (
                <Link to={crumb.to}>{crumb.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Kept for the pages that close with a trail; visually quieter than the top. */
export function BreadcrumbsBottom({ trail }: { trail: Crumb[] }) {
  const parent = trail[trail.length - 2];
  if (!parent) return null;
  return (
    <div className="backLink">
      <Link to={parent.to}>
        <Icon name="arrow-left" size={16} />
        Wapas {parent.label} pe
      </Link>
    </div>
  );
}
