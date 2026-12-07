import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { timeAgo } from "../lib/format";
import { searchTopics } from "../lib/topics";
import { categories, fmtCount } from "../seed";
import type { DbTopic } from "../lib/supabase";

type Hit = {
  id: string;
  title: string;
  forumName: string;
  forumSlug: string;
  starter: string;
  starterColor?: string;
  replies: number;
  views: number;
  time: string;
  isDb?: boolean;
};

function Highlight({ text, needle }: { text: string; needle: string }) {
  if (!needle) return <>{text}</>;
  const index = text.toLowerCase().indexOf(needle.toLowerCase());
  if (index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + needle.length)}</mark>
      {text.slice(index + needle.length)}
    </>
  );
}

export default function Search() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const q = (params.get("q") ?? "").trim();
  const [live, setLive] = useState<DbTopic[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!q) {
      setLive([]);
      return;
    }
    let alive = true;
    setSearching(true);
    searchTopics(q).then((rows) => {
      if (!alive) return;
      setLive(rows);
      setSearching(false);
    });
    return () => {
      alive = false;
    };
  }, [q]);

  const results = useMemo<Hit[]>(() => {
    if (!q) return [];
    const needle = q.toLowerCase();

    const liveHits: Hit[] = live.map((topic) => ({
      id: topic.id,
      title: topic.title,
      forumName:
        categories
          .flatMap((category) => category.forums)
          .find((forum) => forum.slug === topic.forum_slug)?.name ?? "Discussion",
      forumSlug: topic.forum_slug,
      starter: topic.author?.display_name ?? "Member",
      replies: topic.replies?.[0]?.count ?? 0,
      views: topic.views,
      time: timeAgo(topic.created_at),
      isDb: true,
    }));

    const seedHits: Hit[] = [];
    for (const category of categories) {
      for (const forum of category.forums) {
        for (const topic of forum.topics) {
          const inTitle = topic.title.toLowerCase().includes(needle);
          const inBody = topic.posts.some((post) =>
            post.body.join(" ").toLowerCase().includes(needle)
          );
          if (inTitle || inBody) {
            seedHits.push({
              id: topic.id,
              title: topic.title,
              forumName: forum.name,
              forumSlug: forum.slug,
              starter: topic.starter.name,
              starterColor: topic.starter.color,
              replies: topic.posts.length - 1,
              views: topic.views,
              time: topic.started,
            });
          }
        }
      }
    }

    return [...liveHits, ...seedHits].slice(0, 40);
  }, [q, live]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    const term = typeof value === "string" ? value.trim() : "";
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  };

  const trail = [
    { label: "Home", to: "/" },
    { label: "Search", to: "/search" },
  ];

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="searchHeader">
        <span className="eyebrow">
          <Icon name="search" size={16} />
          Commons mein search karo
        </span>
        <h1>Woh thread dhoondo jisme jawab pehle se ho</h1>
        <form className="searchBar" onSubmit={submit} role="search">
          <Icon name="search" size={20} />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Course code, topic, ya koi line jo yaad hai…"
            aria-label="Search ke liye kya likhna hai"
            ref={(node) => {
              // Focusing on a phone pops the keyboard over the results.
              if (node && window.matchMedia("(min-width: 820px)").matches) {
                node.focus();
              }
            }}
          />
          <button type="submit" className="button button--primary">
            Search karo
          </button>
        </form>
        <div className="heroQuick">
          <span>Try karo:</span>
          <Link to="/search?q=DBMS">DBMS</Link>
          <Link to="/search?q=exam">Exam ki taiyari</Link>
          <Link to="/search?q=timetable">Timetable</Link>
          <Link to="/search?q=scholarship">Scholarship</Link>
        </div>
      </header>

      {q === "" ? (
        <div className="searchEmpty">
          <div className="card sideCard">
            <h2 className="asideTitle">Search ke tips</h2>
            <ul className="tipsList">
              <li>Course code daalo, jaise &ldquo;CS204&rdquo;.</li>
              <li>Title aur post dono mein search hota hai.</li>
              <li>Thode kam words likho to better match milega.</li>
            </ul>
          </div>
          <div className="card sideCard">
            <h2 className="asideTitle">Ya phir browse karo</h2>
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
        </div>
      ) : (
        <section className="searchResults">
          <div className="searchResults_head">
            <h2>
              {searching
                ? "Dhoondh rahe hain…"
                : `${results.length} result${results.length === 1 ? "" : "s"} mile “${q}” ke liye`}
            </h2>
            <span className="searchResults_scope">Title aur post ke andar</span>
          </div>

          {!searching && results.length === 0 ? (
            <div className="emptyState emptyState--inline card">
              <span className="emptyState_icon">
                <Icon name="search" size={26} />
              </span>
              <h2>Kuch nahi mila abhi</h2>
              <p>
                Chhota phrase ya course code try karo, ya forums browse karo —
                shayad pehle se pucha gaya ho.
              </p>
              <div className="emptyState_actions">
                <Link to="/" className="button button--ghost">
                  Forums browse karo
                </Link>
                <Link to="/new" className="button button--primary">
                  Khud puch lo
                </Link>
              </div>
            </div>
          ) : (
            <div className="card resultList">
              {results.map((hit) => (
                <Link to={`/topic/${hit.id}`} className="resultRow" key={`${hit.isDb ? "db" : "seed"}-${hit.id}`}>
                  {hit.starterColor ? (
                    <Avatar name={hit.starter} color={hit.starterColor} size={38} />
                  ) : (
                    <span className="resultRow_avatar">
                      <Icon name="message" size={17} />
                    </span>
                  )}
                  <span className="resultRow_main">
                    <strong>
                      <Highlight text={hit.title} needle={q} />
                    </strong>
                    <span className="resultRow_meta">
                      <span>{hit.forumName}</span> mein · {hit.starter} · {hit.time}
                    </span>
                  </span>
                  <span className="resultRow_stats">
                    <span>{hit.replies} replies</span>
                    <span>{fmtCount(hit.views)} views</span>
                  </span>
                  <Icon name="chevron-right" size={18} />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
