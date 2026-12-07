import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, Code, Star } from "lucide-react";
import { FaGithub } from "react-icons/fa";

// ------------------------------------------------------------
// SETTINGS
// ------------------------------------------------------------
const USER = "TiaanB12";
const MAX_REPOS = 6;

// Show only these repos, in this order. Leave empty to show your latest ones.
const PINNED_REPOS = []; // e.g. ["GradPulse", "Tiaan-Portfolio"]

// Never show these (old coursework, experiments, etc.)
const HIDDEN_REPOS = []; // e.g. ["prt2030_prac7"]

// Extra PUBLIC repos to include: forks, group repos, organisation repos.
// Format: "owner/repo"
const EXTRA_REPOS = []; // e.g. ["TiaanB12/GradPulse"]

// Manual cards that always show first. If a live repo with the same name
// is found, the live card is used instead and this one is skipped.
const FEATURED = [
  {
    name: "GradPulse",
    description:
      "Team project: a postgraduate administration system for the Faculty of Engineering, the Built Environment and Technology at Nelson Mandela University. Tracks students from application to graduation, with security enforced in both the API and SQL Server (Row-Level Security).",
    languages: ["C#", "TypeScript", "SQL"],
    url: null, // put "https://github.com/TiaanB12/GradPulse" here once it is public
    note: "Team project · private repository",
  },
];

const CACHE_KEY = "gh-repos-v2";
const CACHE_MINUTES = 10;

const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  "C#": "#178600",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Python: "#3572a5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#8a8a8a",
  TSQL: "#e38c00",
  SQL: "#e38c00",
  PLpgSQL: "#336790",
  PowerShell: "#012456",
  Shell: "#89e051",
  Other: "#64748b",
};

const colorOf = (name) => LANG_COLORS[name] || "var(--accent)";

// Treat "SQL" and GitHub's "TSQL" as the same language
const normLang = (name) => (name === "SQL" ? "TSQL" : name);

async function getJSON(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
  return res.json();
}

// Saves results for a few minutes so GitHub's free limit is never hit
async function loadRepos() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (cached && Date.now() - cached.time < CACHE_MINUTES * 60 * 1000) {
      return cached.data;
    }
  } catch {
    // ignore a broken cache
  }

  const own = (
    await getJSON(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`)
  ).filter((repo) => !repo.fork);

  // Extra repos (forks, group repos). Failures are ignored.
  const extraResults = await Promise.allSettled(
    EXTRA_REPOS.map((name) => getJSON(`https://api.github.com/repos/${name}`))
  );
  const extras = extraResults
    .filter((r) => r.status === "fulfilled")
    .map((r) => r.value);

  const merged = [...extras, ...own.filter((r) => !extras.some((e) => e.id === r.id))].sort(
    (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)
  );

  // Real amount of code per language for the latest repos
  const forLangs = merged.filter((r) => !HIDDEN_REPOS.includes(r.name)).slice(0, 8);
  const langResults = await Promise.allSettled(
    forLangs.map((r) => getJSON(r.languages_url))
  );
  langResults.forEach((res, i) => {
    if (res.status === "fulfilled") forLangs[i].langBytes = res.value;
  });

  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data: merged }));
  } catch {
    // storage unavailable, that's fine
  }

  return merged;
}

function timeAgo(date) {
  const seconds = (Date.now() - new Date(date).getTime()) / 1000;
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];

  for (const [name, size] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n} ${name}${n > 1 ? "s" : ""} ago`;
    }
  }
  return "just now";
}

function GitHubActivity() {
  const [state, setState] = useState({ status: "loading", repos: [] });

  useEffect(() => {
    let cancelled = false;

    loadRepos()
      .then((repos) => {
        if (!cancelled) setState({ status: "ready", repos });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", repos: [] });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const { status, repos } = state;

  const visible = repos.filter((r) => !HIDDEN_REPOS.includes(r.name));
  const shown = PINNED_REPOS.length
    ? PINNED_REPOS.map((name) => visible.find((r) => r.name === name)).filter(Boolean)
    : visible.slice(0, MAX_REPOS);

  // Featured cards, skipped when the same repo is already shown live
  const featured = FEATURED.filter((f) => !visible.some((r) => r.name === f.name));

  // ---- Languages: real code amounts if we have them, else repo counts ----
  const totals = {};
  visible.forEach((r) => {
    if (r.langBytes) {
      Object.entries(r.langBytes).forEach(([lang, bytes]) => {
        totals[lang] = (totals[lang] || 0) + bytes;
      });
    }
  });
  if (Object.keys(totals).length === 0) {
    visible.forEach((r) => {
      if (r.language) totals[r.language] = (totals[r.language] || 0) + 1;
    });
  }

  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 6);
  const otherSum = sorted.slice(6).reduce((sum, [, v]) => sum + v, 0);
  const bar = otherSum > 0 ? [...top, ["Other", otherSum]] : top;
  const langTotal = bar.reduce((sum, [, v]) => sum + v, 0);

  const barNames = sorted.map(([name]) => normLang(name));
  const alsoUsed = [
    ...new Set(
      featured
        .flatMap((f) => f.languages)
        .filter((lang) => !barNames.includes(normLang(lang)))
    ),
  ];
  const languageCount = new Set([...barNames, ...alsoUsed.map(normLang)]).size;
  const languageNames = [...sorted.map(([name]) => name), ...alsoUsed].slice(0, 3);

  const lastPush = visible.reduce(
    (latest, r) =>
      !latest || new Date(r.pushed_at) > new Date(latest) ? r.pushed_at : latest,
    null
  );

  const pct = (value) => {
    const p = (value / langTotal) * 100;
    return p < 1 ? "<1%" : `${Math.round(p)}%`;
  };

  const nothingToShow = visible.length === 0 && featured.length === 0;

  return (
    <section className="projects github" id="github">

      <div className="projects-container">

        <p className="section-label">LIVE FROM GITHUB</p>

        <h2>GitHub <span>Activity</span></h2>

        <p className="projects-intro">
          A live view of my latest public repositories, pulled
          straight from GitHub, plus my featured projects.
        </p>

        {status === "loading" && (
          <div className="repo-grid">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        )}

        {status === "error" && (
          <div className="gh-message">
            <p>GitHub couldn't be reached right now. You can still see my work there:</p>
            <a
              href={`https://github.com/${USER}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-small"
            >
              <FaGithub /> github.com/{USER}
            </a>
          </div>
        )}

        {status === "ready" && nothingToShow && (
          <div className="gh-message">
            <p>My public repositories will appear here as I publish them.</p>
            <a
              href={`https://github.com/${USER}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-small"
            >
              <FaGithub /> Visit my GitHub
            </a>
          </div>
        )}

        {status === "ready" && !nothingToShow && (
          <>
            {visible.length > 0 && (
              <div className="highlights gh-stats">
                <div className="highlight">
                  <div className="highlight-icon"><FaGithub size={22} /></div>
                  <div>
                    <strong>
                      {visible.length} public {visible.length === 1 ? "repository" : "repositories"}
                    </strong>
                    <span>Shared on GitHub</span>
                  </div>
                </div>

                <div className="highlight">
                  <div className="highlight-icon"><Code size={22} /></div>
                  <div>
                    <strong>
                      {languageCount} {languageCount === 1 ? "language" : "languages"}
                    </strong>
                    <span>{languageNames.join(", ") || "Mixed"}</span>
                  </div>
                </div>

                <div className="highlight">
                  <div className="highlight-icon"><CalendarDays size={22} /></div>
                  <div>
                    <strong>{lastPush ? timeAgo(lastPush) : "Recently"}</strong>
                    <span>Last code pushed</span>
                  </div>
                </div>
              </div>
            )}

            {langTotal > 0 && (
              <div className="lang-block">
                <h4>Languages across my public repositories</h4>

                <div className="lang-bar">
                  {bar.map(([name, value]) => (
                    <span
                      key={name}
                      title={name}
                      style={{
                        width: `${(value / langTotal) * 100}%`,
                        background: colorOf(name),
                      }}
                    />
                  ))}
                </div>

                <ul className="lang-legend">
                  {bar.map(([name, value]) => (
                    <li key={name}>
                      <span className="lang-dot" style={{ background: colorOf(name) }} />
                      {name} · {pct(value)}
                    </li>
                  ))}
                </ul>

                {alsoUsed.length > 0 && (
                  <p className="lang-also">
                    Also used in my featured projects: {alsoUsed.join(", ")}
                  </p>
                )}
              </div>
            )}

            <div className="repo-grid">
              {featured.map((f) => {
                const Card = f.url ? "a" : "div";
                const linkProps = f.url
                  ? { href: f.url, target: "_blank", rel: "noreferrer" }
                  : {};

                return (
                  <Card className="repo-card featured" key={f.name} {...linkProps}>
                    <div className="repo-top">
                      <span className="repo-name"><FaGithub /> {f.name}</span>
                      <span className="featured-badge">Featured</span>
                    </div>

                    <p className="repo-desc">{f.description}</p>

                    <div className="repo-meta">
                      {f.languages.map((lang) => (
                        <span key={lang}>
                          <i className="lang-dot" style={{ background: colorOf(lang) }} />
                          {lang}
                        </span>
                      ))}
                    </div>

                    {f.note && <p className="repo-note">{f.note}</p>}
                  </Card>
                );
              })}

              {shown.map((repo) => (
                <a
                  className="repo-card"
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className="repo-top">
                    <span className="repo-name"><FaGithub /> {repo.name}</span>
                    <ArrowUpRight size={18} />
                  </div>

                  <p className="repo-desc">
                    {repo.description || "No description added yet."}
                  </p>

                  <div className="repo-meta">
                    {repo.language && (
                      <span>
                        <i className="lang-dot" style={{ background: colorOf(repo.language) }} />
                        {repo.language}
                      </span>
                    )}
                    {repo.stargazers_count > 0 && (
                      <span><Star size={13} /> {repo.stargazers_count}</span>
                    )}
                    <span>Updated {timeAgo(repo.pushed_at)}</span>
                  </div>
                </a>
              ))}
            </div>

            <div className="gh-footer">
              <a
                href={`https://github.com/${USER}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                <FaGithub /> View all on GitHub <ArrowUpRight size={16} />
              </a>
            </div>
          </>
        )}

      </div>

    </section>
  );
}

export default GitHubActivity;