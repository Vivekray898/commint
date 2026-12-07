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
          verb: "ne shuru kiya —",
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
    kind: entry.verb.includes("shuru") || entry.verb.includes("upload") ? "topic" : "reply",
  }));

  const entries = [...fresh, ...seeded].filter((entry) =>
    filter === "all" ? true : entry.kind === filter
  );

  const trail = [
    { label: "Home", to: "/" },
    { label: "Haal ki activity", to: "/discover" },
  ];

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader pageHeader--row">
        <div>
          <span className="eyebrow">
            <Icon name="activity" size={16} />
            Community mein kya chal raha
          </span>
          <h1>Haal ki activity</h1>
          <p>Nayi discussions, fresh replies, aur jo notes students share kar rahe hain.</p>
        </div>
        <span className="liveBadge">
          <span className="liveBadge_dot" /> Live update ho raha
        </span>
      </header>

      <div className="twoCol">
        <div>
          <div className="segmented segmented--bar" role="tablist" aria-label="Activity filter karo">
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              className={filter === "all" ? "is-active" : ""}
              onClick={() => setFilter("all")}
            >
              Sab kuch
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "topic"}
              className={filter === "topic" ? "is-active" : ""}
              onClick={() => setFilter("topic")}
            >
              Nayi discussions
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
                <h2>Yahan abhi kuch nahi hai</h2>
                <p>Doosra filter try karo, ya agla conversation shuru karo.</p>
                <Link to="/new" className="button button--primary">
                  Discussion shuru karo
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
                    aria-label={`${entry.target} kholo`}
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
            <h2 className="asideTitle">Kisi space mein ghus jao</h2>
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
              <strong>Tumhari pehli post</strong>
              <p>
                Apna intro do, koi sawal pucho, ya ek cheez share karo jo is
                hafte tumhare kaam aayi. Isse hi yeh jagah useful rehti hai.
              </p>
              <Link className="textLink" to="/new">
                Discussion shuru karo <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
