import { useState } from "react";
import { Check } from "lucide-react";

// ------------------------------------------------------------
// Playable mini version of the Silver Fox table-booking floor plan.
// Same zones, tables and rules as the real site; bookings here are
// made up and nothing is sent anywhere.
// ------------------------------------------------------------
const ZONES = [
  {
    id: "out",
    name: "Outside",
    sub: "Fresh air & sunshine",
    tables: [["O1", 4], ["O2", 4], ["O3", 4], ["O4", 6], ["O5", 6], ["O6", 6], ["O7", 8], ["O8", 8], ["O9", 10]],
  },
  {
    id: "ns",
    name: "Non-smoking section",
    sub: "Quieter, great for families",
    tables: [["N1", 4], ["N2", 4], ["N3", 4], ["N4", 4], ["N5", 4]],
  },
  {
    id: "bar",
    name: "Bar area",
    sub: "Close to the action",
    counter: "Bar counter: bar stools are first come, first served",
    tables: [["B1", 4, "round"], ["B2", 4, "round"], ["B3", 4, "round"], ["B4", 4, "round"]],
  },
  {
    id: "vip",
    name: "VIP section",
    sub: "For celebrations",
    tables: [["V1", 10, "long"], ["V2", 4, "round"], ["V3", 4, "round"]],
  },
];

const TIMES = ["18:00", "19:00", "20:00", "21:00"];

// Made-up bookings, so the plan fills up as the evening goes on
const BOOKED = {
  "18:00": ["O2", "N3", "B1"],
  "19:00": ["O1", "O2", "O4", "N1", "N3", "B1", "B2", "V2"],
  "20:00": ["O1", "O2", "O3", "O4", "O7", "N1", "N2", "N3", "B1", "B2", "B3", "V1", "V2"],
  "21:00": ["O2", "N3", "B2", "V3"],
};

function BookingDemo() {
  const [size, setSize] = useState(4);
  const [time, setTime] = useState("19:00");
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState(false);

  const booked = new Set(BOOKED[time]);
  const allTables = ZONES.flatMap((z) => z.tables);

  const fits = (cap) => cap >= size || size > 10;

  // Drop the pick if it no longer fits the group size or time
  const current = allTables.find((t) => t[0] === picked);
  const validPick = current && fits(current[1]) && !booked.has(current[0]) ? picked : null;
  const pickedZone = validPick && ZONES.find((z) => z.tables.some((t) => t[0] === validPick));

  const change = (setter) => (e) => {
    setter(e.target.value);
    setDone(false);
  };

  const onSize = (e) => {
    const n = Math.max(1, Math.min(30, Number(e.target.value) || 1));
    setSize(n);
    setDone(false);
  };

  return (
    <div className="booking-demo">

      <p className="demo-intro">
        This is a playable version of the booking floor plan on the Silver Fox
        site. Choose a group size and time, then tap a table. Tables that are
        too small or already booked switch off, just like the real thing.
      </p>

      <div className="bk-controls">
        <label>
          Guests
          <input type="number" min="1" max="30" value={size} onChange={onSize} />
        </label>

        <label>
          Friday evening
          <select value={time} onChange={change(setTime)}>
            {TIMES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        <span className="bk-hours">Open 10:00 to late · kitchen until 21:00</span>
      </div>

      {size > 10 && (
        <p className="bk-hint">
          Big group? On the real site we can join tables outside. Pick a large
          table, or call and we'll sort it out.
        </p>
      )}

      <div className="bk-plan">
        {ZONES.map((z) => (
          <div className={`bk-zone bk-${z.id}`} key={z.id}>
            <h5>
              {z.name} <small>{z.sub}</small>
            </h5>

            {z.counter && <div className="bk-counter">{z.counter}</div>}

            <div className="bk-tables">
              {z.tables.map(([id, cap, shape]) => {
                const taken = booked.has(id);
                const cls = [
                  "bk-table",
                  shape || "",
                  validPick === id ? "sel" : "",
                  taken ? "taken" : "",
                ].join(" ");

                return (
                  <button
                    type="button"
                    key={id}
                    className={cls}
                    disabled={!fits(cap) || taken}
                    aria-pressed={validPick === id}
                    aria-label={`Table ${id}, seats ${cap}${taken ? ", already booked" : ""}`}
                    onClick={() => {
                      setPicked(validPick === id ? null : id);
                      setDone(false);
                    }}
                  >
                    {id}
                    <small>{taken ? "Booked" : `${cap} seats`}</small>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="bk-footer">
        <p className="bk-picked">
          {validPick
            ? `You picked table ${validPick} in the ${pickedZone.name.toLowerCase()}. Tap it again to unselect.`
            : "No table picked yet: on the real site we choose the best one for you."}
        </p>

        <button
          type="button"
          className="btn btn-primary btn-small"
          onClick={() => setDone(true)}
        >
          Request booking
        </button>
      </div>

      {done && (
        <p className="bk-done" role="status">
          <Check size={16} /> Demo booking: {size} {size === 1 ? "guest" : "guests"} at {time}
          {validPick ? `, table ${validPick}` : ", table chosen for you"}. Nothing was sent. On the
          real site the API rejects a second booking for the same table.
        </p>
      )}

      <p className="rls-disclaimer">
        Demo only, with made-up bookings. The real site checks availability
        against the API and database.
      </p>

    </div>
  );
}

export default BookingDemo;
