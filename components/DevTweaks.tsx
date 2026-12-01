'use client';

import { useEffect, useState, type CSSProperties } from 'react';

type SizeControl = {
  kind: 'size';
  name: string;
  label: string;
  unit: 'rem' | 'fr';
  min: number;
  max: number;
  step: number;
  initial: number;
};

type ColorControl = {
  kind: 'color';
  name: string;
  label: string;
  initial: string;
};

/** A checkbox that sets several CSS variables at once. `name` is only a storage key. */
type ToggleControl = {
  kind: 'toggle';
  name: string;
  label: string;
  initial: boolean;
  on: Record<string, string>;
  off: Record<string, string>;
};

type Control = SizeControl | ColorControl | ToggleControl;

/** Initial values mirror the defaults in theme.css. */
const GROUPS: { title: string; controls: Control[] }[] = [
  {
    title: 'Main hero (::: hero-main)',
    controls: [
      { kind: 'size', name: '--rc-main-eyebrow-size', label: 'Eyebrow', unit: 'rem', min: 0.6, max: 2.4, step: 0.01, initial: 1.6 },
      {
        kind: 'toggle',
        name: 'main-eyebrow-caps',
        label: 'Eyebrow in capitals',
        initial: false,
        on: { '--rc-main-eyebrow-transform': 'uppercase', '--rc-main-eyebrow-tracking': '0.16em' },
        off: { '--rc-main-eyebrow-transform': 'none', '--rc-main-eyebrow-tracking': '0.01em' },
      },
      { kind: 'color', name: '--rc-main-accent-text', label: 'Eyebrow color', initial: '#603f10' },
      { kind: 'size', name: '--rc-main-hero-copy-ratio', label: 'Text column share', unit: 'fr', min: 0.6, max: 3, step: 0.05, initial: 2.15 },
    ],
  },
  {
    title: 'Typography',
    controls: [
      { kind: 'size', name: '--rc-body-size', label: 'Body text', unit: 'rem', min: 0.85, max: 1.4, step: 0.01, initial: 1.05 },
      { kind: 'size', name: '--rc-eyebrow-size', label: 'Eyebrow (other pages)', unit: 'rem', min: 0.6, max: 1.6, step: 0.01, initial: 0.75 },
      {
        kind: 'toggle',
        name: 'eyebrow-caps',
        label: 'Eyebrow in capitals (other pages)',
        initial: true,
        on: { '--rc-eyebrow-transform': 'uppercase', '--rc-eyebrow-tracking': '0.16em' },
        off: { '--rc-eyebrow-transform': 'none', '--rc-eyebrow-tracking': '0.01em' },
      },
      { kind: 'size', name: '--rc-h1-size', label: 'H1', unit: 'rem', min: 1.5, max: 5, step: 0.05, initial: 3.6 },
      { kind: 'size', name: '--rc-hero-subtitle-size', label: 'Hero subtitle', unit: 'rem', min: 1, max: 3, step: 0.05, initial: 1.45 },
      { kind: 'size', name: '--rc-h2-size', label: 'H2', unit: 'rem', min: 1.2, max: 3.5, step: 0.05, initial: 2 },
      { kind: 'size', name: '--rc-h3-size', label: 'H3', unit: 'rem', min: 0.9, max: 2.2, step: 0.05, initial: 1.3 },
    ],
  },
  {
    title: 'Layout',
    controls: [
      { kind: 'size', name: '--rc-max', label: 'Page width', unit: 'rem', min: 56, max: 100, step: 1, initial: 72 },
      { kind: 'size', name: '--rc-narrow', label: 'Narrow width', unit: 'rem', min: 30, max: 72, step: 0.5, initial: 55 },
      { kind: 'size', name: '--rc-hero-copy-width', label: 'Hero text width (no image)', unit: 'rem', min: 30, max: 72, step: 0.5, initial: 50 },
      { kind: 'size', name: '--rc-hero-text-width', label: 'Hero subtitle & paragraph width', unit: 'rem', min: 24, max: 72, step: 0.5, initial: 40 },
      { kind: 'size', name: '--rc-hero-copy-ratio', label: 'Hero text column share (other pages)', unit: 'fr', min: 0.6, max: 2.5, step: 0.05, initial: 1.15 },
    ],
  },
  {
    title: 'Images',
    controls: [
      { kind: 'size', name: '--rc-hero-image-width', label: 'Hero image width', unit: 'rem', min: 12, max: 40, step: 0.5, initial: 26 },
      { kind: 'size', name: '--rc-split-image-width', label: 'Section image width', unit: 'rem', min: 12, max: 40, step: 0.5, initial: 26 },
    ],
  },
  {
    title: 'Colors',
    controls: [
      { kind: 'color', name: '--color-text', label: 'Text', initial: '#141414' },
      { kind: 'color', name: '--color-text-muted', label: 'Muted text', initial: '#1c1c1c' },
      { kind: 'color', name: '--color-primary', label: 'Headings / buttons', initial: '#141414' },
      { kind: 'color', name: '--rc-accent', label: 'Accent', initial: '#9a7b4f' },
      { kind: 'color', name: '--rc-accent-text', label: 'Eyebrow text (other pages)', initial: '#9a7b4f' },
      { kind: 'color', name: '--color-bg', label: 'Background', initial: '#ffffff' },
      { kind: 'color', name: '--color-bg-alt', label: 'Alt background', initial: '#f6f6f4' },
      { kind: 'color', name: '--rc-deep', label: 'Dark band', initial: '#141414' },
    ],
  },
];

const STORAGE_KEY = 'rc-dev-tweaks';

type Overrides = Record<string, string>;

function declarations(control: Control, raw: string): [string, string][] {
  if (control.kind === 'toggle') return Object.entries(raw === '1' ? control.on : control.off);
  if (control.kind === 'size') return [[control.name, `${raw}${control.unit}`]];
  return [[control.name, raw]];
}

function findControl(name: string): Control | undefined {
  for (const group of GROUPS) {
    const match = group.controls.find((control) => control.name === name);
    if (match) return match;
  }
  return undefined;
}

function applyOverrides(previous: Overrides, next: Overrides) {
  const root = document.documentElement;
  for (const [name, raw] of Object.entries(previous)) {
    const control = findControl(name);
    if (control && !(name in next)) {
      for (const [property] of declarations(control, raw)) root.style.removeProperty(property);
    }
  }
  for (const [name, raw] of Object.entries(next)) {
    const control = findControl(name);
    if (!control) continue;
    for (const [property, value] of declarations(control, raw)) root.style.setProperty(property, value);
  }
}

function toCss(overrides: Overrides): string {
  const lines = Object.entries(overrides).flatMap(([name, raw]) => {
    const control = findControl(name);
    return control ? declarations(control, raw).map(([property, value]) => `  ${property}: ${value};`) : [];
  });
  return `[data-template="reconnected"] {\n${lines.join('\n')}\n}`;
}

const styles: Record<string, CSSProperties> = {
  toggle: {
    position: 'fixed',
    right: 0,
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 2147483000,
    writingMode: 'vertical-rl',
    padding: '0.75rem 0.4rem',
    font: '600 12px/1 system-ui, sans-serif',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    background: '#141414',
    color: '#fff',
    border: 'none',
    borderRadius: '6px 0 0 6px',
    cursor: 'pointer',
  },
  panel: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: 300,
    zIndex: 2147483001,
    overflowY: 'auto',
    background: '#fff',
    color: '#141414',
    borderLeft: '1px solid #e6e6e2',
    boxShadow: '-8px 0 24px rgba(0,0,0,0.08)',
    font: '13px/1.4 system-ui, sans-serif',
    padding: '1rem',
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' },
  title: { margin: 0, font: '600 14px/1.2 system-ui, sans-serif' },
  groupTitle: {
    margin: '1.25rem 0 0.5rem',
    font: '600 11px/1 system-ui, sans-serif',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#5e5e5e',
  },
  row: { marginBottom: '0.75rem' },
  rowHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  value: { fontVariantNumeric: 'tabular-nums', color: '#5e5e5e' },
  changed: { fontWeight: 600, color: '#9a7b4f' },
  range: { width: '100%' },
  colorRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' },
  button: {
    font: '600 12px/1 system-ui, sans-serif',
    padding: '0.5rem 0.75rem',
    border: '1px solid #141414',
    background: '#141414',
    color: '#fff',
    borderRadius: 4,
    cursor: 'pointer',
  },
  ghost: {
    font: '600 12px/1 system-ui, sans-serif',
    padding: '0.5rem 0.75rem',
    border: '1px solid #e6e6e2',
    background: '#fff',
    color: '#141414',
    borderRadius: 4,
    cursor: 'pointer',
  },
  actions: { display: 'flex', gap: '0.5rem', marginTop: '1.25rem', position: 'sticky', bottom: 0, background: '#fff', paddingTop: '0.5rem' },
  hint: { margin: '0.75rem 0 0', color: '#5e5e5e', fontSize: 12 },
};

/** Dev-only side panel for tweaking theme variables on the live preview. */
export default function DevTweaks() {
  const [open, setOpen] = useState(false);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Overrides;
      setOverrides(saved);
      applyOverrides({}, saved);
      setOpen(localStorage.getItem(`${STORAGE_KEY}:open`) === '1');
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  function update(next: Overrides) {
    applyOverrides(overrides, next);
    setOverrides(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function set(name: string, raw: string) {
    update({ ...overrides, [name]: raw });
  }

  function clear(name: string) {
    const { [name]: _removed, ...rest } = overrides;
    update(rest);
  }

  function toggle(value: boolean) {
    setOpen(value);
    localStorage.setItem(`${STORAGE_KEY}:open`, value ? '1' : '0');
  }

  async function copy() {
    await navigator.clipboard.writeText(toCss(overrides));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (!open) {
    return (
      <button type="button" style={styles.toggle} onClick={() => toggle(true)}>
        Tweak
      </button>
    );
  }

  const changedCount = Object.keys(overrides).length;

  return (
    <aside style={styles.panel} aria-label="Theme tweaks (dev only)">
      <div style={styles.header}>
        <h2 style={styles.title}>Theme tweaks</h2>
        <button type="button" style={styles.ghost} onClick={() => toggle(false)}>
          Close
        </button>
      </div>

      {GROUPS.map((group) => (
        <div key={group.title}>
          <h3 style={styles.groupTitle}>{group.title}</h3>
          {group.controls.map((control) => {
            const raw = overrides[control.name];
            const isChanged = raw !== undefined;

            if (control.kind === 'toggle') {
              const checked = raw === undefined ? control.initial : raw === '1';
              return (
                <label key={control.name} style={styles.colorRow}>
                  <span
                    style={isChanged ? styles.changed : undefined}
                    title={isChanged ? 'Double-click to reset' : undefined}
                    onDoubleClick={() => clear(control.name)}
                  >
                    {control.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => {
                      if (event.target.checked === control.initial) clear(control.name);
                      else set(control.name, event.target.checked ? '1' : '0');
                    }}
                  />
                </label>
              );
            }

            if (control.kind === 'color') {
              const value = raw ?? control.initial;
              return (
                <div key={control.name} style={styles.colorRow}>
                  <span
                    style={isChanged ? styles.changed : undefined}
                    title={isChanged ? 'Double-click to reset' : control.name}
                    onDoubleClick={() => clear(control.name)}
                  >
                    {control.label}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={styles.value}>{value}</span>
                    <input
                      type="color"
                      value={value}
                      onChange={(event) => set(control.name, event.target.value)}
                    />
                  </span>
                </div>
              );
            }

            const value = raw ?? String(control.initial);
            return (
              <div key={control.name} style={styles.row}>
                <div style={styles.rowHead}>
                  <span
                    style={isChanged ? styles.changed : undefined}
                    title={isChanged ? 'Double-click to reset' : control.name}
                    onDoubleClick={() => clear(control.name)}
                  >
                    {control.label}
                  </span>
                  <span style={styles.value}>
                    {isChanged ? `${value}${control.unit}` : 'default'}
                  </span>
                </div>
                <input
                  type="range"
                  style={styles.range}
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={value}
                  onChange={(event) => set(control.name, event.target.value)}
                />
              </div>
            );
          })}
        </div>
      ))}

      <p style={styles.hint}>
        Changes are saved in this browser only. Double-click a label to reset it. Copy the CSS into
        the top of <code>theme.css</code> to keep it.
      </p>

      <div style={styles.actions}>
        <button type="button" style={styles.button} onClick={copy} disabled={changedCount === 0}>
          {copied ? 'Copied' : `Copy CSS (${changedCount})`}
        </button>
        <button type="button" style={styles.ghost} onClick={() => update({})} disabled={changedCount === 0}>
          Reset all
        </button>
      </div>
    </aside>
  );
}
