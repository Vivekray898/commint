import { Link, useParams } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon, { type IconName } from "../components/Icon";
import { categories } from "../seed";

const CATEGORY_ICON: Record<string, IconName> = {
  notes: "book",
  syllabus: "cap",
  resources: "grid",
  support: "help",
};

export default function Category() {
  const { slug } = useParams<{ slug: string }>();
  const category = categories.find((entry) => entry.slug === slug);

  if (!category) {
    return (
      <div className="emptyPage">
        <Breadcrumbs trail={[{ label: "Home", to: "/" }]} />
        <div className="emptyState">
          <span className="emptyState_icon">
            <Icon name="compass" size={28} />
          </span>
          <h1>Arre, yeh section mila hi nahi</h1>
          <p>Link purana ho sakta hai, ya section kahin shift ho gaya ho.</p>
          <Link to="/" className="button button--primary">
            Wapas forums pe jao
          </Link>
        </div>
      </div>
    );
  }

  const trail = [
    { label: "Home", to: "/" },
    { label: category.name, to: `/category/${category.slug}` },
  ];

  const discussionCount = category.forums.reduce(
    (total, forum) => total + forum.topics.length,
    0
  );

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="pageHero">
        <div className="pageHero_text">
          <span className="eyebrow">
            <Icon name={CATEGORY_ICON[category.slug] ?? "book"} size={16} />
            Padhai zone
          </span>
          <h1>{category.name}</h1>
          <p>
            Yahan {category.forums.length} forums hain — browse karo, pucho aur
            share karo. Jo sabse close lage woh chuno — mod baad mein thread
            move kar sakta hai.
          </p>
        </div>
        <div className="pageHero_stats">
          <div>
            <strong>{category.forums.length}</strong>
            <span>forums</span>
          </div>
          <div>
            <strong>{discussionCount}</strong>
            <span>nayi discussions</span>
          </div>
        </div>
      </header>

      <div className="forumGrid">
        {category.forums.map((forum) => {
          const latest = forum.topics[0];
          const lastPoster = latest?.posts[latest.posts.length - 1];
          return (
            <article className="forumCard" key={forum.slug}>
              <span
                className="forumGlyph"
                style={{ background: forum.color }}
                aria-hidden="true"
              >
                {forum.glyph}
              </span>

              <div className="forumCard_main">
                <h2>
                  <Link to={`/forum/${forum.slug}`}>{forum.name}</Link>
                </h2>
                <p>{forum.description}</p>
                <div className="forumCard_meta">
                  <span>
                    <Icon name="message" size={15} />
                    {forum.topics.length} discussions
                  </span>
                  {forum.postCount && (
                    <span>
                      <Icon name="activity" size={15} />
                      {forum.postCount} posts
                    </span>
                  )}
                </div>

                {latest && (
                  <Link className="forumCard_latest" to={`/topic/${latest.id}`}>
                    <span>Naya</span>
                    <span className="forumCard_latestTitle">{latest.title}</span>
                    <span className="forumCard_latestBy">
                      {lastPoster && (
                        <Avatar
                          name={lastPoster.author.name}
                          color={lastPoster.author.color}
                          size={20}
                        />
                      )}
                      {latest.lastTime}
                    </span>
                  </Link>
                )}
              </div>

              <Link
                to={`/forum/${forum.slug}`}
                className="forumCard_open"
                aria-label={`${forum.name} kholo`}
              >
                <Icon name="arrow-right" size={20} />
              </Link>
            </article>
          );
        })}
      </div>

      <div className="noticeCard">
        <Icon name="help" size={22} />
        <div>
          <strong>Samajh nahi aa raha post kahan daalein?</strong>
          <p>
            Jo forum sabse close lage woh chuno aur title mein course code likho.
            Mods thread ko move kar sakte hain, replies safe rahenge.
          </p>
        </div>
        <Link to="/contact" className="button button--ghost">
          Team se pucho
        </Link>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
