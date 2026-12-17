import React, { useState } from "react";
import { Check, Search, ArrowUpRight, ChevronDown } from "lucide-react";
import * as UI from "@lightheart/ui/react";
import { buildDiffEntries } from "@lightheart/revisions";

export const icons = {
  saved: <Check size={15} />,
  search: <Search size={17} />,
  expand: <ChevronDown size={16} />,
  growth: <ArrowUpRight size={14} />,
};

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
