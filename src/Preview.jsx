import React, { useState } from "react";
import { Check, Search, ArrowUpRight, ChevronDown } from "lucide-react";
import * as UI from "@lightheart/ui/react";
import { buildDiffEntries } from "@lightheart/revisions";

export function Preview({ name, choice, mini = false }) {
  const [saved, save] = useState(false),
    [page, setPage] = useState(0),
    [sort, order] = useState("asc");
  const rows = [
    { id: 1, name: "Atlas", state: "Active" },
    { id: 2, name: "Orbit", state: "Draft" },
  ];
  switch (name) {
    case "Button":
      return (
        <div className="demo-row">
          <UI.Button variant={choice} onClick={() => save(!saved)}>
            {saved && <Check size={15} />}
            {saved ? "Saved" : "Save changes"}
          </UI.Button>
          {mini && (
            <UI.Button variant="outline" onClick={() => save(false)}>
              Cancel
            </UI.Button>
          )}
        </div>
      );
    case "Badge":
      return (
        <div className="demo-row">
          <UI.Badge variant={choice || "success"}>Active</UI.Badge>
          {mini && (
            <>
              <UI.Badge variant="warning">Pending</UI.Badge>
              <UI.Badge variant="info">New</UI.Badge>
            </>
          )}
        </div>
      );
    case "Input":
      return mini ? (
        <div className="field">
          <Search size={17} />
          <UI.Input
            aria-label="Search projects"
            className="pl-10"
            placeholder="Search projects…"
          />
        </div>
      ) : (
        <label>
          Email address
          <UI.Input type="email" placeholder="you@example.com" />
        </label>
      );
    case "Select":
      return (
        <div className="field end">
          <ChevronDown size={16} />
          <UI.Select aria-label="Role" className="appearance-none">
            <option>Editor</option>
            <option>Viewer</option>
          </UI.Select>
        </div>
      );
    case "Textarea":
      return (
        <UI.Textarea aria-label="Notes" rows={3} placeholder="Add a note…" />
      );
    case "Surface":
      return <UI.Surface tone={choice}>Project settings</UI.Surface>;
    case "ErrorBanner":
      return <UI.ErrorBanner message="Changes could not be saved." />;
    case "LoadingSpinner":
      return <UI.LoadingSpinner size={choice || "lg"} />;
    case "PageHeader":
      return <UI.PageHeader eyebrow="Workspace" title="Projects" />;
    case "SectionHeader":
      return (
        <UI.SectionHeader
          title="Notifications"
          description="Choose your alerts."
        />
      );
    case "EmptyState":
      return <UI.EmptyState message="No results found." />;
    case "StatTile":
      return (
        <UI.StatTile
          className="bg-white dark:bg-slate-900"
          label="Total views"
          value={
            <span className="demo-row">
              12,480{" "}
              <small className="growth">
                <ArrowUpRight size={14} /> 8.2%
              </small>
            </span>
          }
        />
      );
    case "PaginationFooter":
      return (
        <div className="pager">
          <UI.PaginationFooter
            start={page * 10 + 1}
            end={(page + 1) * 10}
            total={30}
            hasPrev={page > 0}
            hasNext={page < 2}
            onPrev={() => setPage(page - 1)}
            onNext={() => setPage(page + 1)}
          />
        </div>
      );
    case "DataTable":
      return (
        <div className="data-demo">
          <UI.DataTable
            keyField="id"
            columns={[
              { key: "name", label: "Project", sortable: true },
              { key: "state", label: "Status" },
            ]}
            data={sort === "asc" ? rows : rows.reverse()}
            sortKey="name"
            sortDirection={sort}
            onSort={(s) => order(s.direction)}
          />
        </div>
      );
  }
}

export function Diff() {
  const [a, left] = useState('{"title":"Orbit","views":10}'),
    [b, right] = useState('{"title":"Atlas","views":14}');
  let list;
  try {
    list = buildDiffEntries(JSON.parse(a), JSON.parse(b));
  } catch {
    list = null;
  }
  return (
    <section className="diff">
      <h2>Compare two revisions</h2>
      <div className="pair">
        <label>
          Before
          <UI.Textarea
            rows={3}
            value={a}
            onChange={(e) => left(e.target.value)}
          />
        </label>
        <label>
          After
          <UI.Textarea
            rows={3}
            value={b}
            onChange={(e) => right(e.target.value)}
          />
        </label>
      </div>
      <div aria-live="polite">
        {!list
          ? "Enter valid JSON in both fields."
          : list.length
            ? list.map((row, i) => (
                <div className="change" key={i}>
                  <strong>{row.key}</strong> · {row.change}{" "}
                  <del>{row.before}</del> → <ins>{row.after}</ins>
                </div>
              ))
            : "No changes"}
      </div>
    </section>
  );
}
