import { useEffect, useRef, useState } from "react";

// ------------------------------------------------------------
// Terminal-style boot sequence shown once per visit.
// Edit the lines below to change what it prints.
// kind: "cmd" = typed command, "info" = log line, "ok" = finished line
// ------------------------------------------------------------
const LINES = [
  { kind: "cmd", text: "dotnet run --project Portfolio" },
  { kind: "log", text: "Building... Build succeeded." },
  { kind: "info", text: "Loading profile", done: "OK" },
  { kind: "info", text: "Loading projects", done: "OK" },
  { kind: "info", text: "Loading skills", done: "OK" },
  { kind: "info", text: "Loading education and results", done: "OK" },
  { kind: "ok", text: "Application started. Welcome." },
];

const STEP_MS = 330; // time between lines
const HOLD_MS = 600; // pause on the finished screen
const FADE_MS = 450; // fade-out time

function BootScreen({ onDone }) {
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);

  const leave = () => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    setTimeout(onDone, FADE_MS);
  };

  // Reveal one line at a time, then fade out
  useEffect(() => {
    if (shown >= LINES.length) {
      const hold = setTimeout(leave, HOLD_MS);
      return () => clearTimeout(hold);
    }
    const timer = setTimeout(() => setShown((n) => n + 1), STEP_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  // Any key or click skips it
  useEffect(() => {
    const skip = () => leave();
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const percent = Math.round((Math.min(shown, LINES.length) / LINES.length) * 100);

  return (
    <div
      className={leaving ? "boot leaving" : "boot"}
      onClick={leave}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="boot-win">
        <div className="boot-bar">
          <span className="code-dot red" />
          <span className="code-dot yellow" />
          <span className="code-dot green" />
          <span className="boot-title">tiaan@portfolio: ~</span>
        </div>

        <div className="boot-body">
          {LINES.slice(0, shown).map((line, i) => (
            <p className={`boot-line boot-${line.kind}`} key={i}>
              {line.kind === "cmd" && <span className="boot-prompt">$ </span>}
              {line.kind === "info" && <span className="boot-tag">info: </span>}
              {line.text}
              {line.done && (
                <>
                  {" "}
                  <span className="boot-dots" />
                  <span className="boot-done"> {line.done}</span>
                </>
              )}
            </p>
          ))}
          {shown < LINES.length && <span className="boot-caret" />}
        </div>

        <div className="boot-progress" aria-hidden="true">
          <div className="boot-fill" style={{ width: `${percent}%` }} />
        </div>

        <p className="boot-skip">Press any key or click to skip</p>
      </div>
    </div>
  );
}

export default BootScreen;
