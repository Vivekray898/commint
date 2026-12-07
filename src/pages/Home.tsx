import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "../components/Avatar";
import Icon, { type IconName } from "../components/Icon";
import { timeAgo } from "../lib/format";
import { fetchLatestTopics } from "../lib/topics";
import type { DbTopic } from "../lib/supabase";
import {
  activity,
  categories,
  fmtCount,
  leaderboard,
  siteStats,
  type Category,
  type Forum,
  type Topic,
} from "../seed";

const CATEGORY_META: Record<
  string,
  { icon: IconName; blurb: string }
> = {
  notes: {
    icon: "book",
    blurb: "Semester notes, past papers, lab files and formula sheets.",
  },
  syllabus: {
    icon: "cap",
    blurb: "Course outlines, exam dates, circulars and official paperwork.",
  },
  resources: {
    icon: "grid",
    blurb: "Textbook requests, shared drives, templates and project kits.",
  },
  support: {
    icon: "help",
    blurb: "How to share, report a problem, or reach the community team.",
  },
};

type Trending = { topic: Topic; category: Category; forum: Forum };

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [fresh, setFresh] = useState<DbTopic[]>([]);

  useEffect(() => {
    let alive = true;
    fetchLatestTopics(5).then((rows) => {
      if (alive) setFresh(rows);
    });
    return () => {
      alive = false;
    };
  }, []);

  const trending = useMemo<Trending[]>(() => {
    const rows = categories.flatMap((category) =>
      category.forums.flatMap((forum) =>
        forum.topics.map((topic) => ({ topic, category, forum }))
      )
    );
    return rows
      .sort((a, b) => b.topic.views - a.topic.views)
      .slice(0, 6);
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  };

  const forumCount = categories.reduce(
    (total, category) => total + category.forums.length,
    0
  );

  return (
    <div className="home">
      <section className="hero">
        <div className="heroCopy">
          <span className="heroLabel">
            <Icon name="cap" size={16} />
            Student-run since 2024
          </span>
          <h1>
            Notes worth sharing.
            <br />
            Questions worth asking.
          </h1>
          <p className="heroLede">
            A calmer place for course notes, exam prep, and the questions that
            don&apos;t fit in a lecture hall. Find your people, then pass it on.
          </p>

          <form className="heroSearch" onSubmit={submit} role="search">
            <Icon name="search" size={20} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search notes, course codes, or a half-remembered question"
              aria-label="Search the community"
            />
            <button type="submit" className="button button--primary">
              Search
            </button>
          </form>

          <div className="heroQuick">
            <span>Popular:</span>
            <Link to="/search?q=DBMS">DBMS</Link>
            <Link to="/search?q=Data%20Structures">Data structures</Link>
            <Link to="/search?q=exam">Exam prep</Link>
            <Link to="/search?q=notes">Notes</Link>
          </div>

          <div className="heroActions">
            <a className="button button--primary" href="#browse">
              Browse study spaces
              <Icon name="arrow-right" size={17} />
            </a>
            <Link className="button button--ghost" to="/new">
              <Icon name="plus" size={17} />
              Start a discussion
            </Link>
          </div>
        </div>

        <div className="heroCards" aria-label="Popular discussions">
          {trending.slice(0, 3).map((entry, index) => (
            <Link
              key={entry.topic.id}
              to={`/topic/${entry.topic.id}`}
              className={`pinCard pinCard--${index + 1}`}
            >
              <span className="pinCard_course">
                {entry.topic.prefix ?? entry.forum.name}
              </span>
              <strong>{entry.topic.title}</strong>
              <span className="pinCard_meta">
                <Avatar
                  name={entry.topic.starter.name}
                  color={entry.topic.starter.color}
                  size={26}
                />
                {entry.topic.starter.name.split(" ")[0]} · {entry.topic.lastTime}
              </span>
              <span className="pinCard_cta">
                Open discussion
                <Icon name="arrow-right" size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="statStrip" aria-label="Community at a glance">
        <div>
          <strong>{siteStats.topics}</strong>
          <span>discussions</span>
        </div>
        <div>
          <strong>{siteStats.posts}</strong>
          <span>replies shared</span>
        </div>
        <div>
          <strong>{forumCount}</strong>
          <span>study spaces</span>
        </div>
        <div>
          <strong>Free</strong>
          <span>always, for students</span>
        </div>
      </section>

      <section id="browse" className="section">
        <div className="sectionHead">
          <div>
            <h2>Find your study space</h2>
            <p>Start with the section that matches what you need today.</p>
          </div>
          <Link to="/discover" className="textLink">
            See what&apos;s new
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>

        <div className="categoryGrid">
          {categories.map((category) => {
            const meta = CATEGORY_META[category.slug] ?? {
              icon: "book" as IconName,
              blurb: "Notes, questions and resources from the community.",
            };
            const posts = category.forums.reduce(
              (total, forum) => total + forum.topics.length,
              0
            );
            return (
              <Link
                key={category.slug}
                to={`/category/${category.slug}`}
                className="categoryCard"
              >
                <span className={`categoryIcon categoryIcon--${category.slug}`}>
                  <Icon name={meta.icon} size={22} />
                </span>
                <span className="categoryCard_body">
                  <strong>{category.name}</strong>
                  <span className="categoryCard_blurb">{meta.blurb}</span>
                  <span className="categoryCard_forums">
                    {category.forums.slice(0, 2).map((forum) => forum.name).join(" · ")}
                    {category.forums.length > 2
                      ? ` · +${category.forums.length - 2} more`
                      : ""}
                  </span>
                </span>
                <span className="categoryCard_footer">
                  {category.forums.length} spaces · {fmtCount(posts)} discussions
                  <Icon name="arrow-right" size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="homeColumns">
        <section className="homeMain">
          <div className="sectionHead">
            <div>
              <h2>Trending discussions</h2>
              <p>The threads students are reading this week.</p>
            </div>
          </div>

          <div className="trendList card">
            {trending.map((entry) => (
              <Link
                key={entry.topic.id}
                to={`/topic/${entry.topic.id}`}
                className="trendRow"
              >
                <span className="trendRow_mark" aria-hidden="true">
                  {entry.forum.glyph}
                </span>
                <span className="trendRow_main">
                  <span className="trendRow_topline">
                    {entry.topic.prefix && (
                      <span className="courseTag">{entry.topic.prefix}</span>
                    )}
                    <span className="trendRow_forum">{entry.forum.name}</span>
                  </span>
                  <strong>{entry.topic.title}</strong>
                  <span className="trendRow_meta">
                    Started by {entry.topic.starter.name} · {entry.topic.lastTime}
                  </span>
                </span>
                <span className="trendRow_stats">
                  <span>
                    <strong>{entry.topic.posts.length - 1}</strong> replies
                  </span>
                  <span>
                    <strong>{fmtCount(entry.topic.views)}</strong> views
                  </span>
                </span>
                <Icon name="chevron-right" size={18} className="trendRow_chevron" />
              </Link>
            ))}
          </div>
        </section>

        <aside className="homeAside">
          <div className="card sideCard">
            <div className="sideCard_head">
              <h2>Latest activity</h2>
              <Link to="/discover">View all</Link>
            </div>
            <ul className="activityList">
              {fresh.map((topic) => (
                <li key={topic.id}>
                  <span className="activityDot activityDot--new" />
                  <span className="activityRow_text">
                    <Link to={`/topic/${topic.id}`}>{topic.title}</Link>
                    <span>
                      {topic.author?.display_name ?? "A member"} · {timeAgo(topic.created_at)}
                    </span>
                  </span>
                </li>
              ))}
              {activity.slice(0, 6).map((entry, index) => (
                <li key={`${entry.targetId}-${index}`}>
                  <Avatar
                    name={entry.member.name}
                    color={entry.member.color}
                    size={28}
                  />
                  <span className="activityRow_text">
                    <span>
                      <Link to="/discover">{entry.member.name}</Link> {entry.verb}{" "}
                      <Link to={`/topic/${entry.targetId}`}>{entry.target}</Link>
                    </span>
                    <span>{entry.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card sideCard">
            <div className="sideCard_head">
              <h2>Top helpers</h2>
              <Link to="/leaderboard">Leaderboard</Link>
            </div>
            <ol className="helperList">
              {leaderboard.slice(0, 4).map((entry, index) => (
                <li key={entry.member.name}>
                  <span className="helperRank">{index + 1}</span>
                  <Avatar
                    name={entry.member.name}
                    color={entry.member.color}
                    size={32}
                  />
                  <span className="helperName">
                    <strong>{entry.member.name}</strong>
                    <small>{entry.notes} notes shared</small>
                  </span>
                  <span className="helperScore">{entry.helpful.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="sideCard sideCard--note">
            <Icon name="book" size={20} />
            <div>
              <strong>New here?</strong>
              <p>
                Read the guidelines, then introduce yourself in a reply. No
                question is too basic.
              </p>
              <Link className="textLink" to="/guidelines">
                Read the guidelines
                <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
