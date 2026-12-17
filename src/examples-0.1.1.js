// Frozen compatibility snapshot for UI 0.1.1 only. Generated from the public examples entry.
'use client';
import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import * as UI from '@lightheart/ui/react';
// Public examples only. Keep the example, controls and copyable usage together.
export const examples = [
    {
        name: 'Button',
        group: 'Forms',
        description: 'Trigger an action with a clear label.',
        tip: 'Use a verb to describe the action. Pass disabled while a request is pending.',
        control: {
            label: 'Variant',
            options: ['default', 'secondary', 'outline', 'ghost', 'success', 'destructive'],
        },
        Preview: function ButtonPreview({ mini, choice = 'default', icons }) {
            const [saved, save] = useState(false);
            return (_jsxs("div", { className: "demo-row", children: [_jsxs(UI.Button, { variant: choice, onClick: () => save(!saved), children: [saved && icons?.saved, saved ? 'Saved' : 'Save changes'] }), mini && (_jsx(UI.Button, { variant: "outline", onClick: () => save(false), children: "Cancel" }))] }));
        },
        markup: (framework, choice) => '<Button variant="' + choice + '">Save changes</Button>',
    },
    {
        name: 'Badge',
        group: 'Feedback',
        description: 'Mark a status or category.',
        tip: 'Include the status in the label so the meaning is clear without colour.',
        control: {
            label: 'Variant',
            options: ['success', 'info', 'warning', 'danger', 'muted', 'outline', 'default', 'paid'],
        },
        Preview: function BadgePreview({ mini, choice = 'success' }) {
            return (_jsxs("div", { className: "demo-row", children: [_jsx(UI.Badge, { variant: choice, children: "Active" }), mini && (_jsxs(_Fragment, { children: [_jsx(UI.Badge, { variant: "warning", children: "Pending" }), _jsx(UI.Badge, { variant: "info", children: "New" })] }))] }));
        },
        markup: (framework, choice) => '<Badge variant="' + choice + '">Active</Badge>',
    },
    {
        name: 'Input',
        group: 'Forms',
        description: 'Capture one line of text.',
        tip: 'Give each field a visible label. Set type and autocomplete to match the value.',
        Preview: function InputPreview({ mini, icons }) {
            return mini ? (_jsxs("div", { className: "field", children: [icons?.search, _jsx(UI.Input, { "aria-label": "Search projects", className: "pl-10", placeholder: "Search projects\u2026" })] })) : (_jsxs("label", { children: ["Email address", _jsx(UI.Input, { type: "email", placeholder: "you@example.com" })] }));
        },
        markup: () => '<label>Email address\n  <Input type="email" placeholder="you@example.com" />\n</label>',
    },
    {
        name: 'DataTable',
        group: 'Data',
        description: 'Present rows with sortable columns.',
        tip: 'Set keyField to a stable, unique value. When a column is sortable, update the row order in onSort.',
        Preview: function DataTablePreview() {
            const [sort, order] = useState('asc');
            const rows = [
                { id: 1, name: 'Atlas', state: 'Active' },
                { id: 2, name: 'Orbit', state: 'Draft' },
            ];
            return (_jsx("div", { className: "data-demo", children: _jsx(UI.DataTable, { keyField: "id", columns: [
                        { key: 'name', label: 'Project', sortable: true },
                        { key: 'state', label: 'Status' },
                    ], data: sort === 'asc' ? rows : rows.reverse(), sortKey: "name", sortDirection: sort, onSort: (s) => order(s.direction) }) }));
        },
        markup: () => '<DataTable keyField="id"\n  columns={[{ key: "name", label: "Project" }]}\n  data={[{ id: 1, name: "Atlas" }, { id: 2, name: "Orbit" }]}\n/>',
    },
    {
        name: 'StatTile',
        group: 'Data',
        description: 'Highlight one metric with its label.',
        tip: 'Include units in the value. React takes a node and Svelte takes a value snippet.',
        Preview: function StatTilePreview({ icons }) {
            return (_jsx(UI.StatTile, { className: "bg-white dark:bg-slate-900", label: "Total views", value: _jsxs("span", { className: "demo-row", children: ["12,480 ", _jsxs("small", { className: "growth", children: [icons?.growth, " 8.2%"] })] }) }));
        },
        markup: (framework) => framework === 'React'
            ? '<StatTile label="Total views" value="12,480" />'
            : '<StatTile label="Total views">\n  {#snippet value()}12,480{/snippet}\n</StatTile>',
    },
    {
        name: 'Select',
        group: 'Forms',
        description: 'Choose one value from a short list.',
        tip: 'Provide native options and a label. Use bind:value in Svelte or value and onChange in React.',
        Preview: function SelectPreview({ icons }) {
            return (_jsxs("div", { className: "field end", children: [icons?.expand, _jsxs(UI.Select, { "aria-label": "Role", className: "appearance-none", children: [_jsx("option", { children: "Editor" }), _jsx("option", { children: "Viewer" })] })] }));
        },
        markup: () => '<label>Role\n  <Select>\n    <option>Editor</option>\n    <option>Viewer</option>\n  </Select>\n</label>',
    },
    {
        name: 'ErrorBanner',
        group: 'Feedback',
        description: 'Explain a failure and how to recover.',
        tip: 'Use a short message and a practical next step. Avoid including private error details.',
        Preview: function ErrorBannerPreview() {
            return _jsx(UI.ErrorBanner, { message: "Changes could not be saved." });
        },
        markup: () => '<ErrorBanner message="Changes could not be saved." />',
    },
    {
        name: 'Textarea',
        group: 'Forms',
        description: 'Collect a longer response.',
        tip: 'Set rows for the expected length and keep the label visible while typing.',
        control: { label: 'Rows', options: ['3', '5', '8'] },
        Preview: function TextareaPreview({ choice = '3' }) {
            return _jsx(UI.Textarea, { "aria-label": "Notes", rows: Number(choice), placeholder: "Add a note\u2026" });
        },
        markup: (framework, choice) => '<label>Notes\n  <Textarea rows={' + choice + '} placeholder="Add a note…" />\n</label>',
    },
    {
        name: 'LoadingSpinner',
        group: 'Feedback',
        description: 'Indicate that work is in progress.',
        tip: 'Choose a size that fits the surrounding controls. Keep the status visible only while work is pending.',
        control: { label: 'Size', options: ['md', 'sm', 'lg', 'xl'] },
        Preview: function LoadingSpinnerPreview({ choice = 'lg' }) {
            return _jsx(UI.LoadingSpinner, { size: choice });
        },
        markup: (framework, choice) => '<LoadingSpinner size="' + choice + '" />',
    },
    {
        name: 'EmptyState',
        group: 'Feedback',
        description: 'Explain why there is no content yet.',
        tip: 'Describe what is missing and offer one relevant action through the optional action slot.',
        Preview: function EmptyStatePreview() {
            return _jsx(UI.EmptyState, { message: "No results found." });
        },
        markup: () => '<EmptyState message="No results found." />',
    },
    {
        name: 'PaginationFooter',
        group: 'Data',
        description: 'Move between pages of results.',
        tip: 'Use one-based start and end values. Disable previous or next when the corresponding page is unavailable.',
        Preview: function PaginationFooterPreview() {
            const [page, setPage] = useState(0);
            return (_jsx("div", { className: "pager", children: _jsx(UI.PaginationFooter, { start: page * 10 + 1, end: (page + 1) * 10, total: 30, hasPrev: page > 0, hasNext: page < 2, onPrev: () => setPage(page - 1), onNext: () => setPage(page + 1) }) }));
        },
        setup: (framework) => framework === 'React'
            ? { imports: "import { useState } from 'react';", state: 'const [page, setPage] = useState(0);' }
            : { state: 'let page = $state(0);' },
        markup: (framework) => '<PaginationFooter start={page * 10 + 1} end={(page + 1) * 10}\n  total={30} hasPrev={page > 0} hasNext={page < 2}\n  onPrev={() => ' +
            (framework === 'React' ? 'setPage(page - 1)' : 'page -= 1') +
            '}\n  onNext={() => ' +
            (framework === 'React' ? 'setPage(page + 1)' : 'page += 1') +
            '} />',
    },
    {
        name: 'Surface',
        group: 'Layout',
        description: 'Group related controls or content.',
        tip: 'Use tone to establish visual hierarchy. Set padded to false when the child already supplies spacing.',
        control: { label: 'Tone', options: ['default', 'muted', 'subtle'] },
        Preview: function SurfacePreview({ choice = 'default' }) {
            return _jsx(UI.Surface, { tone: choice, children: "Project settings" });
        },
        markup: (framework, choice) => '<Surface tone="' + choice + '">Project settings</Surface>',
    },
    {
        name: 'PageHeader',
        group: 'Layout',
        description: 'Introduce a page and its purpose.',
        tip: 'The title renders as an h1. Use one page header and reserve actions for page-wide tasks.',
        Preview: function PageHeaderPreview() {
            return _jsx(UI.PageHeader, { eyebrow: "Workspace", title: "Projects" });
        },
        markup: () => '<PageHeader eyebrow="Workspace" title="Projects" />',
    },
    {
        name: 'SectionHeader',
        group: 'Layout',
        description: 'Label a section within a page.',
        tip: 'Use description for context and trailing for a related control.',
        Preview: function SectionHeaderPreview() {
            return _jsx(UI.SectionHeader, { title: "Notifications", description: "Choose your alerts." });
        },
        markup: () => '<SectionHeader title="Notifications" description="Choose your alerts." />',
    },
];
