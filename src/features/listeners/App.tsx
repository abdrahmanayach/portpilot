import { useState, useEffect, useRef } from "react";
import {
  Activity,
  Star,
  RefreshCw,
  Search,
  Copy,
  Square,
  Pause,
  Play,
  Terminal,
} from "lucide-react";
import { filterRows, local, type Listener } from "./model";

export function App() {
  const [rows, set] = useState<Listener[]>([]),
    [pins, pin] = useState<number[]>(() =>
      JSON.parse(localStorage.pins || "[]"),
    ),
    [scope, select] = useState("All"),
    [query, search] = useState(""),
    [paused, pause] = useState(false),
    [time, stamp] = useState("Reading Windows…"),
    [error, warn] = useState(""),
    [busy, spin] = useState(false),
    [note, notify] = useState("");
  const lock = useRef(false);
  async function refresh() {
    if (lock.current) return;
    lock.current = true;
    spin(true);
    try {
      const next = await window.pilot.list();
      set(next);
      stamp(new Date().toLocaleTimeString());
      warn(
        next.length
          ? ""
          : "Windows returned no listeners. Check network permissions.",
      );
    } catch {
      warn("Could not read Windows TCP listeners. Showing last snapshot.");
    } finally {
      lock.current = false;
      spin(false);
    }
  }
  useEffect(() => {
    if (!paused) {
      refresh();
      const timer = setInterval(refresh, 5000);
      return () => clearInterval(timer);
    }
  }, [paused]);
  function toggle(n: number) {
    const next = pins.includes(n) ? pins.filter((p) => p !== n) : [...pins, n];
    pin(next);
    localStorage.pins = JSON.stringify(next);
  }
  function toast(s: string) {
    notify(s);
    setTimeout(() => notify(""), 4000);
  }
  const visible = filterRows(rows, query, scope, pins).sort(
    (a, b) =>
      Number(pins.includes(b.port)) - Number(pins.includes(a.port)) ||
      a.port - b.port,
  );
  return (
    <>
      <header>
        <Terminal color="#a9f781" />
        PortPilot<span> / Windows</span>
        <small>
          {paused ? "Paused" : "●  Auto · 5s"}　{time}
        </small>
        <button
          title={paused ? "Resume" : "Pause"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <button title="Refresh" disabled={busy} onClick={refresh}>
          <RefreshCw />
        </button>
      </header>
      <main>
        <h1>TCP listeners</h1>
        <aside>
          <div>
            <b>{new Set(rows.map((r) => r.port)).size}</b> Listening ports
          </div>
          <div>
            <b>{new Set(rows.map((r) => r.pid)).size}</b> Processes
          </div>
          <div>
            <b>{rows.filter((r) => !local(r)).length}</b> Non-loopback
          </div>
        </aside>
        <nav>
          {["All", "Loopback", "Non-loopback", "Pinned"].map((s) => (
            <button
              key={s}
              aria-pressed={scope === s}
              onClick={() => select(s)}
            >
              {s}
            </button>
          ))}
          <label>
            <Search />
            <input
              type="search"
              placeholder="Port, PID, process…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </nav>
        {error && <p role="alert">{error}</p>}
        <table>
          <thead>
            <tr>
              {[
                "",
                "Port",
                "Process",
                "PID",
                "Binding",
                "RAM",
                "CPU time",
                "Actions",
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id}>
                <td>
                  <button
                    title="Pin port"
                    aria-pressed={pins.includes(r.port)}
                    onClick={() => toggle(r.port)}
                  >
                    <Star />
                  </button>
                </td>
                <td>
                  <b>:{r.port}</b>
                </td>
                <td>
                  <strong>{r.name}</strong>
                </td>
                <td>{r.pid}</td>
                <td>
                  <i className={local(r) ? "local" : ""} />
                  {r.address}
                </td>
                <td>{(r.memory / 1048576).toFixed(0)} MB</td>
                <td>{r.cpu.toFixed(1)}s</td>
                <td>
                  <button
                    title="Copy endpoint"
                    onClick={async () => {
                      await navigator.clipboard.writeText(
                        r.address + ":" + r.port,
                      );
                      toast("Endpoint copied");
                    }}
                  >
                    <Copy />
                  </button>
                  <button
                    className="stop"
                    title={
                      r.stoppable
                        ? "End process"
                        : "Protected or unsupported process"
                    }
                    disabled={!r.stoppable}
                    onClick={async () => {
                      try {
                        await window.pilot.stop(r.id);
                        await refresh();
                      } catch {
                        toast(
                          "Process changed or permission denied. Refresh and retry.",
                        );
                      }
                    }}
                  >
                    <Square />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && (
          <section>
            <Activity />
            <h3>
              {!rows.length
                ? time === "Reading Windows…"
                  ? "Reading listeners…"
                  : "No listeners available"
                : scope === "Pinned"
                  ? "Star a port to track it here"
                  : "No matching listeners"}
            </h3>
          </section>
        )}
        <footer>
          Memory and cumulative CPU time are per process. A non-loopback binding
          does not establish reachability.
        </footer>
      </main>
      {note && <output>{note}</output>}
    </>
  );
}
