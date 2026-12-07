import { useState } from "react";
import { GraduationCap, Lock, ShieldCheck, Users } from "lucide-react";

// ------------------------------------------------------------
// Illustrative demo: made-up data and simplified rules.
// It shows the IDEA behind row-level security, not GradPulse's
// real policies. Shown inside the GradPulse project popup.
// ------------------------------------------------------------
const STUDENTS = [
  { id: 1, name: "Student A", supervisor: "Supervisor 1", stage: "Proposal", exam: "Not yet" },
  { id: 2, name: "Student B", supervisor: "Supervisor 1", stage: "Ethics", exam: "Not yet" },
  { id: 3, name: "Student C", supervisor: "Supervisor 2", stage: "Examination", exam: "Examiner report: Pass" },
  { id: 4, name: "Student D", supervisor: "Supervisor 2", stage: "Supervision", exam: "Not yet" },
  { id: 5, name: "Student E", supervisor: "Supervisor 3", stage: "Examination", exam: "Corrections requested" },
  { id: 6, name: "Student F", supervisor: "Supervisor 3", stage: "Graduation", exam: "Examiner report: Pass" },
];

const ROLES = [
  {
    id: "none",
    label: "No session context",
    sub: "Like a DBA in SSMS",
    icon: Lock,
    rows: () => false,
    maskExam: true,
    sql: [
      "-- No role has been set for this connection",
      "SELECT * FROM Students;",
      "-- 0 rows: the policy is default-deny",
    ],
  },
  {
    id: "student",
    label: "Student A",
    sub: "Own record only",
    icon: GraduationCap,
    rows: (s) => s.id === 1,
    maskExam: true,
    sql: [
      "EXEC sp_set_session_context N'role', N'Student';",
      "EXEC sp_set_session_context N'user_id', 1;",
      "SELECT * FROM Students; -- filtered by the policy",
    ],
  },
  {
    id: "supervisor",
    label: "Supervisor 1",
    sub: "Own supervisees",
    icon: Users,
    rows: (s) => s.supervisor === "Supervisor 1",
    maskExam: false,
    sql: [
      "EXEC sp_set_session_context N'role', N'Supervisor';",
      "EXEC sp_set_session_context N'user_id', 1;",
      "SELECT * FROM Students; -- filtered by the policy",
    ],
  },
  {
    id: "committee",
    label: "Committee",
    sub: "Everyone in scope",
    icon: ShieldCheck,
    rows: () => true,
    maskExam: false,
    sql: [
      "EXEC sp_set_session_context N'role', N'Committee';",
      "SELECT * FROM Students; -- filtered by the policy",
    ],
  },
];

function RlsDemo() {
  const [roleId, setRoleId] = useState("none");
  const role = ROLES.find((r) => r.id === roleId);
  const visible = STUDENTS.filter(role.rows);

  return (
    <div className="rls-panel">

      <p className="demo-intro">
        In GradPulse, security is enforced twice: the API decides which
        actions a user may perform, and SQL Server decides which rows they can
        ever see. Pick a role to watch the same query return different rows.
      </p>

      <div className="rls-roles" role="group" aria-label="Choose a role">
        {ROLES.map((r) => {
          const Icon = r.icon;
          return (
            <button
              type="button"
              key={r.id}
              className={r.id === roleId ? "rls-role active" : "rls-role"}
              aria-pressed={r.id === roleId}
              onClick={() => setRoleId(r.id)}
            >
              <Icon size={18} />
              <span>
                <strong>{r.label}</strong>
                <small>{r.sub}</small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="rls-body">

        <div className="rls-table-wrap">
          <div className="rls-count">
            <strong>{visible.length}</strong> of {STUDENTS.length} rows returned
          </div>

          <div className="rls-table" role="table" aria-label="Students returned by the database">
            <div className="rls-row rls-head" role="row">
              <span role="columnheader">Student</span>
              <span role="columnheader">Supervisor</span>
              <span role="columnheader">Stage</span>
              <span role="columnheader">Examination</span>
            </div>

            {visible.length === 0 ? (
              <p className="rls-empty">
                0 rows. With no session context the database returns nothing at all.
              </p>
            ) : (
              visible.map((s, i) => (
                <div
                  className="rls-row"
                  role="row"
                  key={`${role.id}-${s.id}`}
                  style={{ "--i": i }}
                >
                  <span role="cell">{s.name}</span>
                  <span role="cell">{s.supervisor}</span>
                  <span role="cell">{s.stage}</span>
                  <span role="cell" className={role.maskExam ? "rls-masked" : ""}>
                    {role.maskExam ? (
                      <>
                        <Lock size={12} /> Hidden
                      </>
                    ) : (
                      s.exam
                    )}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rls-code" aria-label="Simplified SQL example">
          <p className="rls-code-title">What the connection runs</p>
          <pre>
            {role.sql.map((line, i) => (
              <code key={i}>{line}</code>
            ))}
          </pre>
          <p className="rls-note">
            Students never see examination detail, and a connection with no
            role sees nothing. The rule lives in the database, not in the app.
          </p>
        </div>

      </div>

      <p className="rls-disclaimer">
        Illustrative demo with made-up data and simplified rules. It shows the
        idea behind GradPulse's security, not its real policies.
      </p>

    </div>
  );
}

export default RlsDemo;
