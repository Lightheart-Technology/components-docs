import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Check,
  Copy,
  Grid2X2,
  List,
  Package,
  Search,
  X,
  Command,
  Terminal,
  Box,
} from "lucide-react";
import { components, snippet } from "./catalog";
import modules from "./packages.json";
import { Preview, Diff } from "./Preview";
import "./style.css";

const packages = [...modules].sort((a, b) => a.name.localeCompare(b.name));
const ui = packages.find((p) => p.name === "ui");
const groups = ["All", ...new Set(components.map((c) => c.group))];
function Sample({ item, choice, mini = false }) {
  if (item.reference) return <code className="export-name">{item.name}</code>;
  return <Preview key={choice} name={item.name} choice={choice} mini={mini} />;
}
const npmUrl = (p) =>
  "https://www.npmjs.com/package/@lightheart/" + p.name + "/v/" + p.version;
const href = (c) => (c.group ? "#component/" + c.name : "#package/" + c.name);
const setup = '@import "tailwindcss";\n@import "@lightheart/ui/tailwind.css";';
function Code({ text, inline = false }) {
  const [status, set] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set("Copied");
    } catch {
      set("Select text to copy");
    }
    setTimeout(() => set(""), 1800);
  }
  return (
    <div className={inline ? "command" : "snippet"}>
      {inline && <Terminal size={16} />}
      <pre>
        <code>{text}</code>
      </pre>
      <button
        aria-label="Copy code"
        title="Copy code"
        onClick={copy}
        className="icon-btn"
      >
        {status === "Copied" ? <Check size={16} /> : <Copy size={16} />}
      </button>
      {status && <span role="status">{status}</span>}
    </div>
  );
}
function Wave() {
  return (
    <svg
      className="wave"
      viewBox="0 0 640 265"
      aria-hidden="true"
      fill="none"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="wave">
          <stop stopColor="#879dff" stopOpacity=".05" />
          <stop offset=".29" stopColor="#6179ff" />
          <stop offset=".62" stopColor="#354bf5" />
          <stop offset="1" stopColor="#a275ff" stopOpacity=".55" />
        </linearGradient>
      </defs>
      {Array.from({ length: 54 }, (_, i) => (
        <path
          key={i}
          d={
            "M-10 " +
            (122 + i * 1.6) +
            " C 134 " +
            (306 - i * 4.8) +
            " 160 " +
            (-60 + i * 6.6) +
            " 320 " +
            (125 + i * 1.65) +
            " S 520 " +
            (-42 + i * 6.9) +
            " 680 " +
            (58 + i * 2.7)
          }
          stroke="url(#wave)"
          strokeWidth="1.12"
          opacity=".8"
        />
      ))}
    </svg>
  );
}
function Finder({ close }) {
  const dialog = useRef(),
    [q, set] = useState(""),
    [cursor, focus] = useState(0);
  const results = [...components, ...packages].filter((c) =>
    (c.name + " " + (c.group || "package") + " " + c.description)
      .toLowerCase()
      .includes(
        q
          .trim()
          .toLowerCase()
          .replace(/^@lightheart\//, ""),
      ),
  );
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    dialog.current
      .querySelector(".target")
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);
  return (
    <dialog
      ref={dialog}
      aria-label="Search library"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="finder">
        <div>
          <Search />
          <input
            autoFocus
            aria-label="Search library"
            placeholder="Search components and packages…"
            value={q}
            onChange={(e) => {
              set(e.target.value);
              focus(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                focus(
                  Math.max(
                    0,
                    Math.min(
                      results.length - 1,
                      cursor + (e.key === "ArrowDown" ? 1 : -1),
                    ),
                  ),
                );
              }
              if (e.key === "Enter" && results[cursor]) {
                location.hash = href(results[cursor]);
                close();
              }
            }}
          />
          <button aria-label="Close search" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <section>
          {results.map((c, i) => (
            <a
              key={href(c)}
              className={i === cursor ? "target" : ""}
              href={href(c)}
              onClick={close}
            >
              {c.group ? c.name : "@lightheart/" + c.name}
              <small>{c.group || "Package"}</small>
            </a>
          ))}
          {!results.length && <p>No results. Try “button” or “audit”.</p>}
        </section>
      </div>
    </dialog>
  );
}
function Header({ route }) {
  const [dark, toggle] = useState(
      () => localStorage.getItem("theme") === "dark",
    ),
    [search, show] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    function listen(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show(true);
      }
    }
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  return (
    <header>
      <div className="wrap bar">
        <a href="#components" className="logo">
          <img src="./mark.svg" alt="" width="34" height="34" />
          Lightheart
        </a>
        <nav aria-label="Documentation">
          {[
            ["components", "Components"],
            ["packages", "Packages"],
            ["start", "Get started"],
          ].map(([key, title]) => (
            <a
              key={key}
              href={"#" + key}
              aria-current={
                route.startsWith(key.replace(/s$/, "")) ? "page" : undefined
              }
            >
              {title}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="search"
            aria-label="Search"
            onClick={() => show(true)}
          >
            <Search size={16} />
            <span>Search library</span>
            <kbd>
              <Command size={12} />K
            </kbd>
          </button>
          <button
            className="icon-btn"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            onClick={() => toggle(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
        {search && <Finder close={() => show(false)} />}
      </div>
    </header>
  );
}
function Catalog({ group, setGroup, view, setView }) {
  const list = components.filter((c) => group === "All" || group === c.group);
  return (
    <>
      <section className="hero">
        <Wave />
        <div className="wrap">
          <div className="kicker">
            <Box size={16} /> @lightheart/ui <span>v{ui.version}</span>
          </div>
          <h1>Component library</h1>
          <p>
            Typed UI components for React and Svelte, styled with Tailwind CSS.
          </p>
          <div className="install">
            <Code inline text="npm install @lightheart/ui" />
            <a className="link" href="#start">
              Get started <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
      <div className="wrap">
        <div className="filters">
          <div className="choices" aria-label="Filter components">
            {groups.map((g) => (
              <button
                key={g}
                aria-pressed={group === g}
                onClick={() => setGroup(g)}
              >
                {g}
                {g === "All" && <small>{components.length}</small>}
              </button>
            ))}
          </div>
          <div className="switch">
            {[Grid2X2, List].map((Icon, i) => (
              <button
                key={i}
                aria-label={i ? "List view" : "Grid view"}
                aria-pressed={view === i}
                onClick={() => setView(i)}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </div>
        <section aria-label="Components" className={view ? "rows" : "tiles"}>
          {list.map((c) => (
            <article key={c.name}>
              {!view && (
                <div
                  className={"sample mini mini-" + c.name}
                  inert
                  aria-hidden="true"
                >
                  <Sample item={c} mini />
                </div>
              )}
              <a href={href(c)}>
                <span>
                  <strong>{c.name}</strong>
                  {view === 1 && <small>{c.description}</small>}
                </span>
                <em>{c.group}</em>
                <ArrowUpRight size={17} />
              </a>
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
function Detail({ item }) {
  const [choice, select] = useState(item.options?.[0]),
    [framework, change] = useState(item.frameworks[0]);
  const prop = {
    Button: "Variant",
    Badge: "Variant",
    LoadingSpinner: "Size",
    Surface: "Tone",
  }[item.name];
  return (
    <div className="wrap narrow">
      <a className="back" href="#components">
        <ArrowLeft size={16} />
        Components
      </a>
      <h1>{item.name}</h1>
      <p>{item.description}</p>
      <section className="demo">
        <div className="sample">
          <Sample item={item} choice={choice} />
        </div>
        {item.options && (
          <label>
            {prop}
            <select value={choice} onChange={(e) => select(e.target.value)}>
              {item.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        )}
      </section>
      <div className="code-heading">
        <h2>{item.reference ? "Import" : "Usage"}</h2>
        <div className="switch">
          {item.frameworks.map((f) => (
            <button
              key={f}
              aria-pressed={framework === f}
              onClick={() => change(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <Code text={snippet(item.name, framework, choice)} />
      <p className="tip">{item.tip}</p>
      {item.reference && (
        <a className="link" href={npmUrl(ui)}>
          Read the package documentation <ArrowUpRight size={16} />
        </a>
      )}
      <a href="#start" className="link">
        Installation and setup <ArrowRight size={16} />
      </a>
    </div>
  );
}
function Packages() {
  return (
    <div className="wrap directory">
      <h1>Packages</h1>
      <p>Explore the published Lightheart packages on npm.</p>
      <div className="tiles">
        {packages.map((p) => (
          <a className="package" key={p.name} href={href(p)}>
            <Package size={22} />
            <small>v{p.version}</small>
            <h2>@lightheart/{p.name}</h2>
            <p>{p.description.split(". ")[0].replace(/\.$/, "")}.</p>
          </a>
        ))}
      </div>
    </div>
  );
}
function Library({ pkg }) {
  return (
    <div className="wrap narrow">
      <a href="#packages" className="back">
        <ArrowLeft size={16} />
        Packages
      </a>
      <h1>@lightheart/{pkg.name}</h1>
      <p>{pkg.description}</p>
      <Code text={"npm install @lightheart/" + pkg.name + "@" + pkg.version} />
      <a className="link" href={npmUrl(pkg)}>
        Read v{pkg.version} on npm <ArrowUpRight size={17} />
      </a>
      {pkg.name === "ui" && (
        <p>
          <a className="link" href="#components">
            Browse all {components.length} components →
          </a>
        </p>
      )}
      {pkg.name === "revisions" && <Diff />}
    </div>
  );
}
function Start() {
  return (
    <div className="wrap narrow">
      <h1>Get started</h1>
      <p>
        Use React 18.2 or 19, or Svelte 5.51+ within version 5, with Tailwind
        CSS 4.
      </p>
      <h2>1. Install the UI package</h2>
      <Code text={"npm install @lightheart/ui@" + ui.version} />
      <h2>2. Register the styles</h2>
      <p>
        Add these imports to your main stylesheet. Include Tailwind only once.
      </p>
      <Code text={setup} />
      <h2>3. Choose an adapter</h2>
      {["React", "Svelte"].map((f) => (
        <section key={f}>
          <h3>{f}</h3>
          <Code text={snippet("Button", f, "default")} />
        </section>
      ))}
      <a className="link" href="#components">
        Browse components <ArrowRight size={16} />
      </a>
    </div>
  );
}
function App() {
  const [route, set] = useState(location.hash.slice(1) || "components"),
    [group, filter] = useState("All"),
    [view, setView] = useState(0);
  useEffect(() => {
    function navigate() {
      set(location.hash.slice(1) || "components");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const item = [...components, ...packages].find(
    (c) => href(c) === "#" + route,
  );
  useEffect(() => {
    document.title =
      (item?.name ||
        { packages: "Packages", start: "Get started" }[route] ||
        "Component library") + " · Lightheart";
  }, [route]);
  return (
    <>
      <Header route={route} />
      <main>
        {item ? (
          item.group ? (
            <Detail key={route} item={item} />
          ) : (
            <Library pkg={item} />
          )
        ) : route === "start" ? (
          <Start />
        ) : route === "packages" ? (
          <Packages />
        ) : (
          <Catalog
            group={group}
            setGroup={filter}
            view={view}
            setView={setView}
          />
        )}
      </main>
      <footer className="wrap">
        <span>Lightheart Components</span>
        <a href="./notices.txt">Licences</a>
        <a href={npmUrl(ui)}>
          npm <ArrowUpRight size={14} />
        </a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
