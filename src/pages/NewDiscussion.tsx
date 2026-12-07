import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs";
import Icon from "../components/Icon";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../lib/supabase";
import { categories, findForum } from "../seed";
import { invalidateTopicCache } from "../lib/topics";

const DRAFT_KEY = "PYQwala-topic-draft";
const DRAFT_TTL = 7 * 24 * 60 * 60 * 1000;

type Draft = {
  title: string;
  body: string;
  forumSlug: string;
  categorySlug: string;
  savedAt: number;
};

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > DRAFT_TTL) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return {
      title: typeof parsed.title === "string" ? parsed.title : "",
      body: typeof parsed.body === "string" ? parsed.body : "",
      forumSlug: typeof parsed.forumSlug === "string" ? parsed.forumSlug : "",
      categorySlug:
        typeof parsed.categorySlug === "string" ? parsed.categorySlug : "",
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export default function NewDiscussion() {
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialForum = params.get("forum") ?? "";
  const initial = initialForum ? findForum(initialForum) : undefined;
  const [draft] = useState(readDraft);
  const [restored, setRestored] = useState(
    () => Boolean(draft && (draft.title.trim() || draft.body.trim()))
  );

  const [categorySlug, setCategorySlug] = useState(
    initial?.category.slug || draft?.categorySlug || categories[0]?.slug || ""
  );
  const [forumSlug, setForumSlug] = useState(
    initialForum || draft?.forumSlug || ""
  );
  const [title, setTitle] = useState(draft?.title ?? "");
  const [body, setBody] = useState(draft?.body ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const category = useMemo(
    () => categories.find((entry) => entry.slug === categorySlug) ?? categories[0],
    [categorySlug]
  );

  useEffect(() => {
    if (!title.trim() && !body.trim()) {
      window.localStorage.removeItem(DRAFT_KEY);
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ title, body, forumSlug, categorySlug, savedAt: Date.now() })
        );
      } catch {
        // Storage can be unavailable in private mode; the form still works.
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [title, body, forumSlug, categorySlug]);

  const discardDraft = () => {
    setTitle("");
    setBody("");
    setRestored(false);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore: nothing else depends on storage here.
    }
  };

  if (!session) {
    return (
      <div className="page page--narrow">
        <Breadcrumbs trail={[{ label: "Home", to: "/" }, { label: "Naya discussion", to: "/new" }]} />
        <div className="signinCard signinCard--page">
          <span className="emptyState_icon">
            <Icon name="pen" size={26} />
          </span>
          <div>
            <strong>Discussion shuru karne ke liye sign in karo</strong>
            <p>
              Google se bas 10 second lagenge. Draft turant start ho jayega,
              aur baad mein apne space mein save kar sakte ho.
            </p>
          </div>
          <Link to="/login" className="button button--primary">
            Google se sign in karo
          </Link>
        </div>
      </div>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!category) return;
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (cleanTitle.length < 8) return setError("Title thoda clear likho (8+ characters).");
    if (cleanBody.length < 10) return setError("Thoda context add karo taaki log help kar sakein (10+ characters).");

    const forum = forumSlug || category.forums[0]?.slug;
    if (!forum) return setError("Is discussion ke liye forum chuno.");

    setBusy(true);
    setError(null);
    const { data, error: failure } = await supabase
      .from("topics")
      .insert({
        category_slug: category.slug,
        forum_slug: forum,
        author_id: session.user.id,
        title: cleanTitle.slice(0, 160),
        body: cleanBody.slice(0, 20000),
      })
      .select("id")
      .single();
    setBusy(false);

    if (failure || !data) {
      setError(failure?.message ?? "Discussion publish nahi hui. Phir try karo.");
      return;
    }
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore: the discussion is already published.
    }
    invalidateTopicCache();
    navigate(`/topic/${(data as { id: string }).id}`);
  };

  return (
    <div className="page page--narrow">
      <Breadcrumbs
        trail={[
          { label: "Home", to: "/" },
          ...(initial?.forum
            ? [
                { label: initial.category.name, to: `/category/${initial.category.slug}` },
                { label: initial.forum.name, to: `/forum/${initial.forum.slug}` },
              ]
            : []),
          { label: "Naya discussion", to: "/new" },
        ]}
      />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="pen" size={16} />
          Naya discussion shuru karo
        </span>
        <h1>Commons se pucho</h1>
        <p>
          Achha title ek aisa sawaal hona chahiye jiska jawab koi de sake. Course
          code, tumne kya try kiya, aur kahan atke ho — sab likho.
        </p>
      </header>

      {restored && (
        <div className="draftNotice" role="status">
          <Icon name="clock" size={16} />
          <span>Tumhara draft wapas aa gaya.</span>
          <button type="button" className="draftNotice_reset" onClick={discardDraft}>
            Fresh start karo
          </button>
        </div>
      )}

      <div className="composeLayout">
        <form className="card composeForm" onSubmit={submit}>
          <div className="composeRow">
            <label className="field">
              <span className="field_label">Section</span>
              <select
                value={categorySlug}
                onChange={(event) => {
                  setCategorySlug(event.target.value);
                  setForumSlug("");
                }}
              >
                {categories.map((entry) => (
                  <option key={entry.slug} value={entry.slug}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field_label">Forum</span>
              <select
                value={forumSlug || category?.forums[0]?.slug || ""}
                onChange={(event) => setForumSlug(event.target.value)}
              >
                {category?.forums.map((forum) => (
                  <option key={forum.slug} value={forum.slug}>
                    {forum.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field_label">
              Title
              <span className="field_count">{title.length}/160</span>
            </span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={160}
              placeholder="jaise CS204 — is schema ko 3NF mein kaise normalise karein?"
              required
            />
          </label>

          <label className="field">
            <span className="field_label">
              Kya chal raha hai?
              <span className="field_count">{body.length}/20000</span>
            </span>
            <textarea
              rows={10}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={20000}
              placeholder="Sawaal, tumne kya try kiya, aur notes ya screenshots (words mein describe karo) — sab share karo…"
              required
            />
          </label>

          {error && <p className="formError">{error}</p>}

          <div className="composeFooter">
            <span className="composer_hint">
              <strong>{profile?.display_name ?? "you"}</strong> ke naam se post ho
              raha hai. Baad mein edit ya delete kar sakte ho.
            </span>
            <div className="composeFooter_actions">
              <Link to={initial?.forum ? `/forum/${initial.forum.slug}` : "/"} className="button button--ghost">
                Rehne do
              </Link>
              <button type="submit" className="button button--primary" disabled={busy}>
                <Icon name="send" size={17} />
                {busy ? "Post ho raha hai…" : "Discussion post karo"}
              </button>
            </div>
          </div>
        </form>

        <aside className="composeAside">
          <div className="sideCard sideCard--note">
            <Icon name="spark" size={20} />
            <div>
              <strong>Achha answer kaise milega</strong>
              <ul className="tipsList">
                <li>Title mein course code aur topic likho.</li>
                <li>Jo already try kiya hai woh batao.</li>
                <li>Source link karo ya describe karo, sirf &ldquo;the slides&rdquo; nahi.</li>
                <li>Ek thread mein ek sawaal — follow karna easy hota hai.</li>
              </ul>
            </div>
          </div>
          <div className="card sideCard">
            <h2 className="asideTitle">Ghar ke rules, chhota version</h2>
            <p className="asideText">
              Kind raho, personal attacks nahi, paywalled ya pirated material
              nahi, aur private student info share mat karo.
            </p>
            <Link className="textLink" to="/guidelines">
              Poori guidelines padho <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
