import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Braces,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Globe,
  Hash,
  Layers,
  Monitor,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";
import { FaCss3Alt, FaGithub, FaHtml5, FaJs, FaReact, FaServer } from "react-icons/fa";
import RlsDemo from "./RlsDemo";
import BookingDemo from "./BookingDemo";

// Interactive demos shown in the "demo" tab of a project popup
const DEMOS = { rls: RlsDemo, booking: BookingDemo };

// ------------------------------------------------------------
// EDIT YOUR PROJECTS HERE. Add another object to add a project.
// ------------------------------------------------------------
const projects = [
  {
    id: "gradpulse",
    number: "PROJECT 01",
    title: "GradPulse",
    kind: "TEAM PROJECT",
    summary:
      "A team-built postgraduate administration system for the Faculty of Engineering, the Built Environment and Technology at Nelson Mandela University, tracking students from application to graduation with role-based access.",
    overview:
      "GradPulse was built by a team of students, and every member worked across the system, from designing the database to the APIs and the React front end. It replaces the spreadsheets, email threads and paper forms used to manage postgraduates, following each student from application through supervision, proposal, ethics and examination to graduation. Every role gets a view scoped to what it may legitimately see, with access enforced in both the API and SQL Server using Row-Level Security. The project is in active development.",
    features: [
      "Tracks the full postgraduate lifecycle, from application to graduation",
      "Role-based views, so each user sees only what they are allowed to",
      "Two-tier security: API permission checks plus SQL Server Row-Level Security",
      "Examination details hidden from students by design",
      "Secure login with role picker, step-up verification and role switching",
      "19 forward-only SQL migration scripts for the database",
      "ASP.NET Core 8 REST API with a React + TypeScript client",
    ],
    tags: [
      { name: "React", icon: FaReact },
      { name: "TypeScript", icon: Braces },
      { name: "Ant Design", icon: Layers },
      { name: "C# / ASP.NET Core 8", icon: Hash },
      { name: "SQL Server", icon: FaServer },
      { name: "REST API", icon: Globe },
      { name: "Row-Level Security", icon: ShieldCheck },
    ],
    playground: "rls",
    playgroundLabel: "Security demo",
    github: null, // private team repository, so no link is shown
    privateNote: "Team project · private repository",
    demo: null, // put a live link here later, e.g. "https://gradpulse.vercel.app"
    // Add real screenshots here (no real student data!), e.g. "/projects/gradpulse-1.png".
    // While this list is empty the popup opens on the security demo instead.
    screenshots: [],
  },
  {
    id: "silverfox",
    number: "PROJECT 02",
    title: "The Silver Fox Pub & Grill",
    kind: "PERSONAL PROJECT · IN DEVELOPMENT",
    summary:
      "A website for The Silver Fox Pub & Grill in Nelson Mandela Bay, with a menu, table booking on an interactive floor plan, ordering for collection and a staff dashboard.",
    overview:
      "A website for The Silver Fox Pub & Grill that I am building on my own. Guests can browse the menu, see opening hours with a live open/closed indicator, book a table on a floor plan and order food for collection. When a booking or order comes in, it appears on the staff dashboard, where staff confirm bookings and move orders from new to ready. The site talks to a REST API that I wrote in C# with ASP.NET Core 8, Entity Framework Core and SQL Server, including staff login with hashed passwords. Online payment is still in development, so guests currently pay when they collect. The walkthrough videos were recorded with sample data.",
    features: [
      "Menu, daily specials and opening hours with a live open/closed indicator",
      "Table booking on an interactive floor plan with outside, non-smoking, bar and VIP zones",
      "Basket and ordering for collection, with a WhatsApp fallback",
      "New bookings and orders arrive on the staff dashboard, where staff confirm bookings and move orders from new to ready",
      "Staff dashboard with login to manage bookings, orders, menu, specials and staff accounts",
      "Light and dark mode",
      "Connected to a REST API and database",
    ],
    roadmap: [
      "Online payment at checkout. Still in development: for now guests pay when they collect.",
    ],
    tags: [
      { name: "C# / ASP.NET Core 8", icon: Hash },
      { name: "SQL Server", icon: FaServer },
      { name: "REST API", icon: Globe },
      { name: "HTML5", icon: FaHtml5 },
      { name: "CSS3", icon: FaCss3Alt },
      { name: "JavaScript", icon: FaJs },
    ],
    playground: "booking",
    playgroundLabel: "Booking demo",
    github: "https://github.com/TiaanB12/silverfox-v2",
    demo: null,
    screenshots: [
      "/projects/silverfox-demo.mp4",
      "/projects/silverfox-staff.mp4",
      "/projects/silverfox-1.jpg",
      "/projects/silverfox-2.jpg",
      "/projects/silverfox-3.jpg",
    ],
  },
];

// Shows an image, or a placeholder if the file is missing
function Shot({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="shot-placeholder">
        <Monitor size={38} />
        <p>Screenshot coming soon</p>
      </div>
    );
  }

  if (src.endsWith(".mp4")) {
    return (
      <video
        src={src}
        controls
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt}
        onError={() => setFailed(true)}
      />
    );
  }

  return <img src={src} alt={alt} onError={() => setFailed(true)} />;
}

function ProjectModal({ project, onClose }) {
  const [current, setCurrent] = useState(0);
  const Demo = DEMOS[project.playground];
  const total = project.screenshots.length;
  const [view, setView] = useState(Demo && total === 0 ? "demo" : "overview");

  const next = () => setCurrent((c) => (c + 1) % total);
  const prev = () => setCurrent((c) => (c - 1 + total) % total);

  // Esc closes, arrow keys change screenshot, page behind stops scrolling
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setCurrent((c) => (c + 1) % total);
      if (e.key === "ArrowLeft") setCurrent((c) => (c - 1 + total) % total);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, total]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} details`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close project details"
        >
          <X size={20} />
        </button>

        {/* Screenshot gallery */}
        {view === "overview" && total > 0 && (
        <div className="gallery">
          <div className="gallery-main">
            <Shot
              key={project.screenshots[current]}
              src={project.screenshots[current]}
              alt={`${project.title} screenshot ${current + 1}`}
            />
          </div>

          {total > 1 && (
            <>
              <button
                type="button"
                className="gallery-btn gallery-prev"
                onClick={prev}
                aria-label="Previous screenshot"
              >
                <ChevronLeft size={22} />
              </button>

              <button
                type="button"
                className="gallery-btn gallery-next"
                onClick={next}
                aria-label="Next screenshot"
              >
                <ChevronRight size={22} />
              </button>

              <div className="gallery-dots">
                {project.screenshots.map((src, i) => (
                  <button
                    type="button"
                    key={src}
                    className={i === current ? "dot active" : "dot"}
                    onClick={() => setCurrent(i)}
                    aria-label={`Show screenshot ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        )}

        {/* Details */}
        <div className="modal-body">
          <p className="project-number">
            {project.number}{project.kind ? ` · ${project.kind}` : ""}
          </p>
          <h3>{project.title}</h3>

          {Demo && (
            <div className="modal-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={view === "overview"}
                className={view === "overview" ? "modal-tab active" : "modal-tab"}
                onClick={() => setView("overview")}
              >
                Overview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "demo"}
                className={view === "demo" ? "modal-tab active" : "modal-tab"}
                onClick={() => setView("demo")}
              >
                <Play size={14} /> {project.playgroundLabel}
              </button>
            </div>
          )}

          {view === "demo" && Demo ? (
            <Demo />
          ) : (
            <>
          <p className="modal-overview">{project.overview}</p>

          <h4>Key features</h4>
          <ul className="feature-list">
            {project.features.map((feature) => (
              <li key={feature}>
                <Check size={16} /> {feature}
              </li>
            ))}
          </ul>

          {project.roadmap && (
            <>
              <h4>In development</h4>
              <ul className="feature-list roadmap-list">
                {project.roadmap.map((item) => (
                  <li key={item}>
                    <Clock size={16} /> {item}
                  </li>
                ))}
              </ul>
            </>
          )}

          <h4>Built with</h4>
          <div className="project-tags">
            {project.tags.map(({ name, icon: Icon }) => (
              <span key={name}>
                <Icon size={14} /> {name}
              </span>
            ))}
          </div>
            </>
          )}

          <div className="modal-actions">
            {project.github ? (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <FaGithub /> View on GitHub
              </a>
            ) : (
              project.privateNote && (
                <span className="card-hint">{project.privateNote}</span>
              )
            )}

            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                Live Demo <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Projects() {
  const [active, setActive] = useState(null);

  return (
    <section className="projects" id="projects">

      <div className="projects-container">

        <p className="section-label">WHAT I'VE BUILT</p>

        <h2>My <span>Projects</span></h2>

        <p className="projects-intro">
          Here are some of the projects I've worked on
          while developing my software development skills.
          Click a project to see more.
        </p>

        <div className="project-grid">

          {projects.map((project) => (
            <div
              className="project-card clickable"
              key={project.id}
              role="button"
              tabIndex={0}
              onClick={() => setActive(project)}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
                  e.preventDefault();
                  setActive(project);
                }
              }}
            >

              <div className="project-number">
                {project.number}{project.kind ? ` · ${project.kind}` : ""}
              </div>

              <h3>{project.title}</h3>

              <p className="project-description">{project.summary}</p>

              <div className="project-tags">
                {project.tags.map(({ name, icon: Icon }) => (
                  <span key={name}>
                    <Icon size={14} /> {name}
                  </span>
                ))}
              </div>

              <div className="card-footer">
                <span className="card-hint">
                  <Eye size={16} />{" "}
                  {project.playground ? "Details and interactive demo" : "View details"}
                </span>

                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="project-link"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FaGithub /> GitHub <ArrowUpRight size={16} />
                  </a>
                )}
              </div>

            </div>
          ))}

        </div>

      </div>

      {active &&
        createPortal(
          <ProjectModal project={active} onClose={() => setActive(null)} />,
          document.querySelector(".app") || document.body
        )}

    </section>
  );
}

export default Projects;