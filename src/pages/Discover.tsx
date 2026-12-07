import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { timeAgo } from "../lib/format";
import { fetchLatestTopics } from "../lib/topics";
import { activity, categories } from "../seed";

type Entry = {
  key: string;
  name: string;
  color: string;
  avatarUrl?: string | null;
  verb: string;
  target: string;
  targetId: string;
  time: string;
  kind: "topic" | "reply";
};

export default function Discover() {
  const [fresh, setFresh] = useState<Entry[]>([]);
  const [filter, setFilter] = useState<"all" | "topic" | "reply">("all");

  useEffect(() => {
    let alive = true;
    fetchLatestTopics(8).then((rows) => {
      if (!alive) return;
      setFresh(
        rows.map((topic) => ({
          key: `db-${topic.id}`,
          name: topic.author?.display_name ?? "Member",
          color: "#4f46e5",
          avatarUrl: topic.author?.avatar_url,
          verb: "started",
          target: topic.title,
          targetId: topic.id,
          time: timeAgo(topic.created_at),
          kind: "topic" as const,
        }))
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  const seeded: Entry[] = activity.map((entry, index) => ({
    key: `seed-${index}`,
    name: entry.member.name,
    color: entry.member.color,
    verb: entry.verb,
    target: entry.target,
    targetId: entry.targetId,
    time: entry.time,
    kind: entry.verb.includes("started") || entry.verb.includes("uploaded") ? "topic" : "reply",
  }));

  const entries = [...fresh, ...seeded].filter((entry) =>
    filter === "all" ? true : entry.kind === filter
  );

  const trail = [
    { label: "Home", to: "/" },
    { label: "Recent activity", to: "/discover" },
  ];

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader pageHeader--row">
        <div>
          <span className="eyebrow">
            <Icon name="activity" size={16} />
            Community pulse
          </span>
          <h1>Recent activity</h1>
          <p>New discussions, fresh replies, and the notes students are sharing.</p>
        </div>
        <span className="liveBadge">
          <span className="liveBadge_dot" /> Updating live
        </span>
      </header>

      <div className="twoCol">
        <div>
          <div className="segmented segmented--bar" role="tablist" aria-label="Filter activity">
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              className={filter === "all" ? "is-active" : ""}
              onClick={() => setFilter("all")}
            >
              Everything
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "topic"}
              className={filter === "topic" ? "is-active" : ""}
              onClick={() => setFilter("topic")}
            >
              New discussions
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "reply"}
              className={filter === "reply" ? "is-active" : ""}
              onClick={() => setFilter("reply")}
            >
              Replies
            </button>
          </div>

          <div className="card activityFeed">
            {entries.length === 0 ? (
              <div className="emptyState emptyState--inline">
                <h2>Nothing here yet</h2>
                <p>Try another filter, or start the next conversation.</p>
                <Link to="/new" className="button button--primary">
                  Start a discussion
                </Link>
              </div>
            ) : (
              entries.map((entry) => (
                <div className="feedRow" key={entry.key}>
                  <span className={`feedRow_icon feedRow_icon--${entry.kind}`}>
                    <Icon name={entry.kind === "topic" ? "pen" : "reply"} size={16} />
                  </span>
                  {entry.avatarUrl ? (
                    <img className="avatar avatar--40" src={entry.avatarUrl} alt="" />
                  ) : (
                    <Avatar name={entry.name} color={entry.color} size={40} />
                  )}
                  <div className="feedRow_body">
                    <p>
                      <strong>{entry.name}</strong> {entry.verb}{" "}
                      <Link to={`/topic/${entry.targetId}`}>{entry.target}</Link>
                    </p>
                    <span>{entry.time}</span>
                  </div>
                  <Link
                    to={`/topic/${entry.targetId}`}
                    className="feedRow_open"
                    aria-label={`Open ${entry.target}`}
                  >
                    <Icon name="arrow-right" size={17} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <aside className="twoCol_aside">
          <div className="card sideCard">
            <h2 className="asideTitle">Jump into a space</h2>
            <ul className="spaceList">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link to={`/category/${category.slug}`}>
                    <span>{category.name}</span>
                    <span>{category.forums.length} forums</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sideCard sideCard--note">
            <Icon name="spark" size={20} />
            <div>
              <strong>Your first post</strong>
              <p>
                Introduce yourself, ask a question, or share one thing that
                helped you this week. That&apos;s how this place stays useful.
              </p>
              <Link className="textLink" to="/new">
                Start a discussion <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
