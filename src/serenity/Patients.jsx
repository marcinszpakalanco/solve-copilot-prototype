import React, { useRef, useState } from 'react';
import { Heading, SearchField, Input, Link } from 'react-aria-components';
import { Button } from './Button.jsx';
import { ButtonIcon } from './ButtonIcon.jsx';
import { Icon } from './Icon.jsx';
import { Banner } from './Extras.jsx';
import { typeset, typesetDeep } from '../typography.js';

const cx = (...a) => a.filter(Boolean).join(' ');

// Nine patients (Figma 5.0, Nov 12, 2026): invented people with American names (Marcin), Toronto, LifeLabs results in SI units.
export const PATIENTS = typesetDeep([
  { id: 'robert', name: 'Robert Anderson', meta: '74 · born Mar 4, 1952', status: 'New results' },
  { id: 'linda', name: 'Linda Thompson', meta: '71 · born Jul 19, 1955' },
  { id: 'michael', name: 'Michael Johnson', meta: '46 · born Feb 2, 1980', status: 'New analysis' },
  { id: 'sarah', name: 'Sarah Mitchell', meta: '43 · born Nov 23, 1982' },
  { id: 'daniel', name: 'Daniel Hughes', meta: '42 · born Sep 9, 1984' },
  { id: 'jessica', name: 'Jessica Turner', meta: '40 · born May 14, 1986', status: 'Protocol changed' },
  { id: 'olivia', name: 'Olivia Bennett', meta: '14 · born Jan 30, 2012' },
  { id: 'ethan', name: 'Ethan Parker', meta: '11 · born Aug 7, 2015' },
  { id: 'emma', name: 'Emma Collins', meta: '7 · born Apr 18, 2019' },
]);

// 5.0 Patients: a PageHeader with the title, a SearchField, then every patient as a GridListItem row (name, age and
// date of birth, and what is new on the right). The rows bleed 12 px past the column (SR-285), as the Projects list.
export function PatientsPage({ onOpen }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = q ? PATIENTS.filter((p) => p.name.toLowerCase().includes(q)) : PATIENTS;
  return (
    <section className="srn-start srn-project srn-projects motion-navigate-fade" aria-labelledby="patients-title">
      <div className="srn-column srn-project-column">
        <div className="srn-projects-head motion-load-fade" style={{ '--i': 0 }}>
          <Heading level={1} id="patients-title" className="text-subtitle-medium srn-project-title">Patients</Heading>
        </div>
        <SearchField aria-label="Search patients" value={query} onChange={setQuery} className="srn-field motion-load-fade" style={{ '--i': 1 }}>
          <div className="srn-field-group srn-field-group--l effect-field-default">
            <Icon name="search" className="srn-icon srn-icon--s srn-text-secondary" />
            <Input className="srn-field-input text-body-medium" placeholder="Search patients" />
            {query && <ButtonIcon icon="close" label="Clear search" size="xs" onPress={() => setQuery('')} />}
          </div>
        </SearchField>
        <div className="motion-load-fade" style={{ '--i': 2 }}>
          <p role="status" className="srn-visually-hidden">{q ? `${shown.length} patient${shown.length === 1 ? '' : 's'} found` : ''}</p>
          {shown.length ? (
            <ul className="srn-project-chats" aria-label="Patients">
              {shown.map((p) => (
                <li key={p.id} className="srn-project-chat-row srn-project-row">
                  <Link href="#" onPress={() => onOpen(p.id)} className={({ isFocusVisible }) => cx('srn-project-chat', 'srn-project-link', 'srn-patient-link', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
                    <span className="srn-project-row-text">
                      <span className="text-label-medium srn-project-chat-title">{p.name}</span>
                      <span className="text-body-small srn-text-secondary">{p.meta}</span>
                    </span>
                    {p.status && <span className="text-label-medium srn-patient-status">{p.status}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="srn-empty-state srn-empty-state--m">
              <Icon name="search" className="srn-icon srn-text-secondary" />
              <p className="text-subtitle-xsmall">No results for “{query.trim()}”</p>
              <p className="text-body-large srn-text-secondary">Check the spelling or try another word.</p>
              <Button variant="outlined" tone="secondary" size="m" onPress={() => setQuery('')}>Clear search</Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const N = '\u00A0';
// Key markers (Figma 5.2, Marcin's reference tile of Nov 18, 2026): category over the name; the value with its unit and,
// on the same baseline, the change as a sign, a number and a date ("+0.5 · Sep 2") behind a 16 px round badge with an
// arrow; a 4 px range bar in two colours (in the lab range Fill/Cyan/Subtle, outside it Fill/Rose/Strong) with the
// 2 px value marker inside it and the limits written under the colour changes; then Previous and Lab range.
// Change colour: worse and still off Fill/Rose/Strong; improved the local Solve token Fill/Teal/Bright; a first result
// has no badge. A unit too long for one line with the change (eGFR) is set one size down.
const MARKERS = [
  { id: 'hba1c', cat: 'Metabolic', name: 'HbA1c', status: 'worse', value: '6.6', unit: '%', v: 6.6, change: `+0.5 · Sep${N}2`,
    min: 4, max: 9, seg: [[4, 6, 'in'], [6, 9, 'out']], ticks: [6],
    facts: [['Previous', `6.1% · Sep${N}2,${N}2026`], ['Lab range', 'under 6.0%']] },
  { id: 'potassium', cat: 'Electrolytes', name: 'Potassium', status: 'new', value: '6.2', unit: 'mmol/L', v: 6.2, change: 'First result',
    min: 2.5, max: 7, seg: [[2.5, 3.5, 'out'], [3.5, 5, 'in'], [5, 7, 'out']], ticks: [3.5, 5],
    facts: [['Previous', 'None on file'], ['Lab range', `3.5 to 5.0${N}mmol/L`]] },
  { id: 'egfr', cat: 'Kidneys', name: 'eGFR', status: 'still', value: '52', unit: `mL/min/1.73${N}m²`, v: 52, change: `−2 · Sep${N}2`,
    min: 0, max: 120, seg: [[0, 60, 'out'], [60, 120, 'in']], ticks: [60],
    facts: [['Previous', `54 · Sep${N}2,${N}2026`], ['Lab range', 'over 60']] },
  { id: 'ldl', cat: 'Heart and vessels', name: 'LDL-C', status: 'improved', value: '2.1', unit: 'mmol/L', v: 2.1, change: `−1.3 · Sep${N}2`,
    min: 0, max: 5, seg: [[0, 2, 'in'], [2, 5, 'out']], ticks: [2],
    facts: [['Previous', `3.4 · Sep${N}2,${N}2026`], ['Target', `under 2.0${N}mmol/L`]] },
];
const pct = (m, x) => `${((x - m.min) / (m.max - m.min)) * 100}%`;
const tick = (x) => (Number.isInteger(x) && x >= 10 ? String(x) : x.toFixed(1));

// The bar is a row of segments with the marker inside it: the segment that holds the value is split at the value.
function RangeBar({ m }) {
  const label = `${m.value} ${m.unit}; ${m.facts[1][0].toLowerCase()} ${m.facts[1][1]}`;
  const parts = [];
  m.seg.forEach(([a, b, tone]) => {
    if (m.v > a && m.v < b) { parts.push([a, m.v, tone], ['marker'], [m.v, b, tone]); } else parts.push([a, b, tone]);
  });
  let n = 0;
  return (
    <div className="srn-range" role="img" aria-label={label}>
      <div className="srn-range-bar">
        {parts.map((p) => p[0] === 'marker'
          ? <span key="marker" className="srn-range-marker" />
          : <span key={p[0]} className={`srn-range-seg srn-range-seg--${p[2]}`} style={{ flexGrow: p[1] - p[0], '--i': n++ }} />)}
      </div>
      <div className="srn-range-ticks" aria-hidden="true">
        {m.ticks.map((t) => <span key={t} className="text-label-small" style={{ left: pct(m, t) }}>{tick(t)}</span>)}
      </div>
    </div>
  );
}

function MarkerTile({ m, i }) {
  const dir = m.status === 'new' ? null : (m.change.startsWith('+') ? 'up' : 'down');
  return (
    <article className="srn-tile motion-load-fade" style={{ '--i': 3 + i }} aria-labelledby={`marker-${m.id}`}>
      <div className="srn-tile-titles">
        <span className="text-label-small srn-tile-cat">{m.cat}</span>
        <h3 id={`marker-${m.id}`} className="text-subtitle-small srn-tile-name">{m.name}</h3>
      </div>
      <div className="srn-tile-value">
        <span className="srn-tile-reading">
          <span className="text-subtitle-large srn-tile-number">{m.value}</span>
          <span className={cx(m.unitSmall ? 'text-body-large' : 'text-subtitle-small', 'srn-tile-unit', m.unit === '%' && 'srn-tile-unit--tight')}>{m.unit}</span>
        </span>
        <span className={cx('srn-tile-change text-label-small', `srn-tile-change--${m.status}`)}>
          {dir && <span className="srn-tile-change-badge motion-enter-pop"><Icon name={`arrow-${dir}`} className="srn-icon srn-icon--xs" aria-hidden="true" /></span>}
          {dir && <span className="srn-visually-hidden">{m.status === 'improved' ? 'Improved' : m.status === 'still' ? 'Still off' : 'Worse'}: </span>}
          {m.change}
        </span>
      </div>
      <RangeBar m={m} />
      <dl className="srn-tile-facts">
        {m.facts.map(([k, v]) => <div key={k}><dt className="text-label-small srn-tile-cat">{k}</dt><dd className="text-label-small">{v}</dd></div>)}
      </dl>
    </article>
  );
}

// HbA1c over time (Serenity Chart, type=line, tone=brand) with the lab range as a shaded band behind the line
// (Superpower, Noom, Fitbit). The plot is SVG with a non-scaling stroke; the axis labels are text.
const HBA1C = [['Nov 2024', 5.7], ['May 2025', 5.9], ['Sep 2025', 5.8], ['Feb 2026', 6.0], [`Sep${N}2026`, 6.1], ['Nov 2026', 6.6]];
// Splits a line at the lab limit: 'in' returns the parts below the limit, 'out' the parts at or above it, as SVG
// path data in the chart's 0 to 100 box.
const LIMIT = 6;
function rangePath(points, y, which) {
  let d = '';
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, v1] = points[i], [x2, v2] = points[i + 1];
    const cuts = [[x1, v1]];
    if ((v1 - LIMIT) * (v2 - LIMIT) < 0) { const t = (LIMIT - v1) / (v2 - v1); cuts.push([x1 + (x2 - x1) * t, LIMIT]); }
    cuts.push([x2, v2]);
    for (let j = 0; j < cuts.length - 1; j++) {
      const [ax, av] = cuts[j], [bx, bv] = cuts[j + 1];
      const out = (av + bv) / 2 >= LIMIT;
      if ((which === 'out') === out) d += `M${ax},${y(av)} L${bx},${y(bv)} `;
    }
  }
  return d.trim();
}
function HbA1cChart() {
  const y = (v) => ((7 - v) / 2) * 100; // 5.0 to 7.0 %
  const x = (i) => (i / (HBA1C.length - 1)) * 92 + 4;
  const pts = HBA1C.map(([, v], i) => `${x(i)},${y(v)}`).join(' ');
  return (
    <figure className="srn-trend motion-load-fade" style={{ '--i': 7 }} aria-labelledby="hba1c-title">
      <figcaption className="srn-trend-head">
        <span id="hba1c-title" className="text-caption-medium srn-text-secondary">HbA1c over time</span>
        <span className="srn-trend-summary"><span className="text-subtitle-medium">6.6%</span><span className="text-caption-small srn-text-secondary">Nov 2024 to Nov 2026, LifeLabs</span></span>
      </figcaption>
      <div className="srn-trend-plot">
        <div className="srn-trend-y text-number-xsmall srn-text-tertiary" aria-hidden="true"><span>7.0%</span><span>6.0%</span><span>5.0%</span></div>
        <div className="srn-trend-canvas">
          <div className="srn-trend-band" style={{ top: `${y(6)}%` }}><span className="text-label-small srn-trend-band-label">Lab range under 6.0%</span></div>
          <span className="srn-trend-grid" style={{ top: '0%' }} /><span className="srn-trend-grid" style={{ top: '50%' }} /><span className="srn-trend-grid srn-trend-base" style={{ top: '100%' }} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="srn-trend-svg" role="img" aria-label={`HbA1c: ${HBA1C.map(([d, v]) => `${d} ${v}%`).join(', ')}`}>
            {/* Red only above the lab range, teal inside it (Marcin, Nov 26, 2026). Each segment is cut where it crosses
                6.0 and drawn in two paths; a gradient does not work with a non-scaling stroke. */}
            <path d={rangePath(HBA1C.map(([, v], i) => [x(i), v]), y, 'in')} fill="none" vectorEffect="non-scaling-stroke" className="srn-trend-line srn-trend-line--in" />
            <path d={rangePath(HBA1C.map(([, v], i) => [x(i), v]), y, 'out')} fill="none" vectorEffect="non-scaling-stroke" className="srn-trend-line srn-trend-line--out" />
          </svg>
          {HBA1C.map(([, v], i) => <span key={i} className={cx('srn-trend-dot', v >= 6 ? 'srn-trend-dot--out' : 'srn-trend-dot--in')} style={{ left: `${x(i)}%`, top: `${y(v)}%` }} />)}
        </div>
      </div>
      <div className="srn-trend-x text-caption-small srn-text-secondary" aria-hidden="true">
        {HBA1C.map(([d], i) => <span key={d} style={{ left: `${x(i)}%` }}>{d}</span>)}
      </div>
    </figure>
  );
}

// Body systems (Serenity Meter, size s): weak in danger, fair neutral, strong success (Marcin, Figma #2006057024: the
// warning tone reads brown).
const SYSTEMS = typesetDeep([
  { name: 'Kidney', detail: 'eGFR 52, potassium 6.2 mmol/L', score: 2.6, word: 'weak' },
  { name: 'Blood sugar and metabolic', detail: 'HbA1c 6.6%, fasting glucose 7.1 mmol/L', score: 2.9, word: 'weak' },
  { name: 'Cardiovascular', detail: 'LDL-C 2.1 mmol/L, office BP 138/84', score: 3.8, word: 'fair' },
  { name: 'Liver', detail: 'ALT 24, AST 22', score: 4.5, word: 'strong' },
  { name: 'Thyroid', detail: 'No TSH on file', score: 0, word: 'not enough data' },
]);
const meterTone = (w) => (w === 'weak' ? 'danger' : w === 'strong' ? 'success' : 'neutral');

// The Analysis tab in the Analyze Health order (Figma 5.2, Nov 26, 2026): the dangerous value, an overview, what
// changed since the last analysis, the key markers and the HbA1c trend, how findings connect, body systems, likely
// causes and next steps, then the AI line. `state` shows the first analysis (nothing to compare yet) or an analysis
// being updated after new uploads (Figma 5.2 states; ?screen=patient-first and ?screen=patient-updating).
const ANALYSIS = typesetDeep({
  overview: 'Robert’s first potassium result is high at 6.2 mmol/L, and his eGFR has slipped to 52. Together with ramipril, reduced kidney function is the likely cause, so the potassium needs a repeat test and an ECG today. HbA1c and fasting glucose rose above the lab range; LDL-C reached its target on ezetimibe.',
  overviewFirst: 'Robert’s potassium is high at 6.2 mmol/L and his eGFR is 52. With ramipril, reduced kidney function is the likely cause, so the potassium needs a repeat test and an ECG today. HbA1c and fasting glucose are above the lab range; LDL-C is at its target on ezetimibe.',
  changed: [
    { l: 'Potassium', d: 'First result: 6.2 mmol/L on Nov 10', v: 'New' },
    { l: 'HbA1c', d: '6.1% on Sep 2 → 6.6% on Nov 10', v: 'Worse' },
    { l: 'Fasting glucose', d: '6.4 → 7.1 mmol/L', v: 'Worse' },
    { l: 'eGFR', d: '54 → 52 mL/min/1.73 m²', v: 'Still off' },
    { l: 'LDL-C', d: '3.4 → 2.1 mmol/L', v: 'Improved' },
  ],
  connect: [
    { l: 'Kidneys and potassium', d: 'An eGFR of 52 clears less potassium, and ramipril holds more back. Reviewing ramipril should bring potassium down; the kidney cause needs its own follow-up.' },
    { l: 'Blood sugar and kidneys', d: 'HbA1c 6.6% with fasting glucose 7.1 mmol/L points to diabetes, a likely driver of the falling eGFR.' },
  ],
  causes: [
    { l: 'Ramipril with reduced kidney function', d: 'eGFR 52, on ramipril since 2024', v: 'Most likely' },
    { l: 'Hemolyzed sample', d: 'Rules in or out with the repeat test', v: 'Possible' },
    { l: 'Potassium-rich diet or supplements', d: 'Not in the records; ask the patient', v: 'Cannot tell' },
  ],
  next: [
    { l: 'Repeat potassium and an ECG today', d: 'Is the potassium real, and is the heart affected?' },
    { l: 'Urine albumin-to-creatinine ratio', d: 'Is there kidney damage beyond the eGFR?' },
    { l: 'HbA1c and fasting glucose in 3 months', d: 'Does metformin alone bring glucose back into range?' },
    { l: 'Limit high-potassium foods until the repeat test', d: 'Bananas, potatoes, tomatoes, salt substitutes' },
  ],
});

function AnalysisPanel({ state }) {
  const first = state === 'first';
  return (
    <div className="srn-patient-panel">
      <p className="text-body-small srn-text-secondary motion-load-fade" style={{ '--i': 0 }}>{typeset(first ? 'First analysis of 14 files, Nov 12, 2026 at 9:14am' : 'Analysis of 14 files, updated Nov 12, 2026 at 9:14am')}</p>
      {state === 'updating' && (
        <div className="motion-load-fade" style={{ '--i': 1 }}>
          <Banner tone="info" icon="refresh" label="Updating the analysis with 2 new files"
            description={typeset('LifeLabs results.pdf and Discharge letter.pdf, uploaded by Megan Taylor at 3:40pm. What you see below is the analysis of Nov 12 until the update is ready.')} />
        </div>
      )}
      <div className="motion-load-fade srn-solve-danger" style={{ '--i': 1 }}>
        <Banner tone="danger" icon="close-circle" label={typeset('Potassium 6.2 mmol/L is in a dangerous range')}
          description={typeset('LifeLabs, Nov 10, 2026, 1.2x the upper limit of 5.0. Evaluate promptly: repeat the test and get an ECG today.')} />
      </div>
      <section className="srn-patient-block motion-load-fade" style={{ '--i': 2 }} aria-labelledby="overview-title">
        <h2 id="overview-title" className="text-subtitle-small">Overview</h2>
        <p className="text-body-large srn-analysis-overview">{first ? ANALYSIS.overviewFirst : ANALYSIS.overview}</p>
      </section>
      {first ? (
        <section className="srn-patient-block motion-load-fade" style={{ '--i': 2 }} aria-labelledby="changed-title">
          <h2 id="changed-title" className="text-subtitle-small">What changed</h2>
          <p className="text-body-large srn-text-secondary srn-analysis-overview">{typeset('This is Robert’s first analysis, so there is nothing to compare yet. From the next upload on, the analysis starts with what changed.')}</p>
        </section>
      ) : <Block title={`What changed since Sep${N}2`} rows={ANALYSIS.changed} i={2} />}
      <section className="srn-patient-block" aria-labelledby="markers-title">
        <h2 id="markers-title" className="text-subtitle-small motion-load-fade" style={{ '--i': 2 }}>Key markers</h2>
        <div className="srn-tiles">{MARKERS.map((m, i) => <MarkerTile key={m.id} m={m} i={i} />)}</div>
      </section>
      <HbA1cChart />
      <Block title="How findings connect" rows={ANALYSIS.connect} i={7} />
      <section className="srn-patient-block" aria-labelledby="systems-title">
        <h2 id="systems-title" className="text-subtitle-small">Body systems</h2>
        <ul className="srn-systems">
          {SYSTEMS.map((s) => (
            <li key={s.name}>
              <span className="srn-systems-text"><span className="text-label-medium">{s.name}</span><span className="text-body-small srn-text-secondary">{s.detail}</span></span>
              <span className="srn-meter" role="meter" aria-label={s.name} aria-valuemin={0} aria-valuemax={5} aria-valuenow={s.score} aria-valuetext={`${s.score} ${s.word}`}>
                <span className="text-label-medium">{s.score} {s.word}</span>
                <span className="srn-meter-track"><span className={`srn-meter-fill srn-meter-fill--${meterTone(s.word)}`} style={{ width: `${(s.score / 5) * 100}%` }} /></span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Block title="Likely causes of the high potassium" rows={ANALYSIS.causes} i={8} />
      <Block title="Next steps" rows={ANALYSIS.next} i={9} />
      <p className="text-body-small srn-text-secondary">AI-generated from the data listed, for the clinician’s review; the clinician decides.</p>
    </div>
  );
}

// The other tabs (Figma 5.3 to 5.7, Nov 12, 2026). Rows follow the GridListItem recipe of the Projects list: label,
// description, a value label or a chevron on the right, bleeding 12 px past the column (SR-285).
const D = (m, d, y) => (y ? `${m}${N}${d},${N}${y}` : `${m}${N}${d}`);
function Rows({ rows, label }) {
  return (
    <ul className="srn-project-chats srn-patient-rows" aria-label={label}>
      {rows.map((r, i) => (
        <li key={`${r.l}-${i}`} className="srn-project-chat-row srn-project-row">
          {r.chev ? (
            <Link href="#" onPress={() => {}} className={({ isFocusVisible }) => cx('srn-project-chat', 'srn-project-link', 'srn-patient-link', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
              <RowText r={r} />
              {r.v && <span className="text-label-medium srn-patient-status">{r.v}</span>}
              <Icon name="chevron-right" className="srn-icon srn-icon--s srn-text-secondary" />
            </Link>
          ) : (
            <div className="srn-project-chat srn-patient-link srn-patient-row-static">
              <RowText r={r} />
              {r.v && <span className="text-label-medium srn-patient-status">{r.v}</span>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
const RowText = ({ r }) => (
  <span className="srn-project-row-text">
    <span className="text-label-medium srn-project-chat-title">{r.l}</span>
    {r.d && <span className="text-body-small srn-text-secondary">{r.d}</span>}
  </span>
);
function Block({ title, sub, rows, i = 0 }) {
  const id = `blk-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section className="srn-patient-block motion-load-fade" style={{ '--i': i }} aria-labelledby={id}>
      <h2 id={id} className="text-subtitle-small">{title}</h2>
      {sub && <p className="text-body-small srn-text-secondary srn-patient-sub">{sub}</p>}
      <Rows rows={rows} label={title} />
    </section>
  );
}
const Run = ({ children }) => <p className="text-body-small srn-text-secondary motion-load-fade" style={{ '--i': 0 }}>{typeset(children)}</p>;
const AI = () => <p className="text-body-small srn-text-secondary">AI-generated from the data listed, for the clinician’s review; the clinician decides.</p>;

const PROTOCOLS = typesetDeep([
  { title: 'General medicine', sub: 'Dr. Emily Carter, family physician (you) · waiting for your approval', rows: [
    { l: 'Repeat potassium and an ECG today', d: 'Potassium 6.2 mmol/L, 1.2x the upper limit', v: 'Test' },
    { l: 'HbA1c and fasting glucose in 3 months', d: 'Answers whether metformin alone is enough', v: 'Test' },
    { l: 'Metformin, keep', d: 'First-line glucose control; the dose stays with the prescriber', v: 'Medication' },
    { l: 'Ramipril, review', d: 'Can raise potassium; the prescriber decides', v: 'Medication' },
  ] },
  { title: 'Functional medicine', sub: 'Dr. Rachel Brooks, naturopathic doctor · approved Nov 12', rows: [
    { l: 'Berberine, Thorne Berberine-500, 500 mg twice a day', d: 'Phase 1, weeks 1 to 12 · interacts with metformin', v: 'Supplement' },
    { l: 'Vitamin D3, 2,000 IU a day', d: '25-OH vitamin D 58 nmol/L, under the optimal 100', v: 'Supplement' },
    { l: 'Mediterranean pattern, 25 to 30 g of fibre a day', d: 'Phase 1, weeks 1 to 12', v: 'Diet' },
  ] },
  { title: 'Hormone and longevity', sub: 'Dr. James Walker, US physician · waiting for his approval', rows: [
    { l: 'Total and free testosterone, SHBG', d: 'Answers whether the fatigue has a hormonal cause', v: 'Test' },
    { l: 'Resistance training 3 times a week', d: 'Phase 1 · muscle mass and insulin sensitivity', v: 'Lifestyle' },
  ] },
]);
function ProtocolsPanel() {
  return (
    <div className="srn-patient-panel">
      <Run>3 protocols from the analysis of Nov 12, 2026 at 9:14am. Everyone reads them; only the owner changes one.</Run>
      <div className="motion-load-fade" style={{ '--i': 1 }}>
        <Banner tone="warning" icon="alert-triangle" label="Berberine and metformin both lower glucose"
          description={typeset('Functional medicine suggests berberine; General medicine keeps metformin. Dr. Rachel Brooks and Dr. Emily Carter are notified.')} />
      </div>
      {PROTOCOLS.map((b, i) => <Block key={b.title} {...b} i={2 + i} />)}
      <AI />
    </div>
  );
}

// Data (Figma 5.4): a section header (Subtitle/XSmall, search, filter and download as quiet icon buttons), then the
// Serenity Table straight on the page, rows size s; at 390 the table becomes a list of rows (ListBoxItem size l).
const VALUES = typesetDeep([
  ['HbA1c', '6.6', '%', 'under 6.0', '4.8 to 5.4', 'Nov 10, 2026'], ['Potassium', '6.2', 'mmol/L', '3.5 to 5.0', '4.0 to 4.5', 'Nov 10, 2026'],
  ['eGFR', '52', 'mL/min/1.73 m²', 'over 60', 'over 90', 'Nov 10, 2026'], ['Creatinine', '118', 'µmol/L', '60 to 110', '70 to 95', 'Nov 10, 2026'],
  ['Fasting glucose', '7.1', 'mmol/L', '3.6 to 6.0', '4.2 to 5.0', 'Nov 10, 2026'], ['LDL-C', '2.1', 'mmol/L', 'under 3.5', 'under 2.0', 'Nov 10, 2026'],
  ['Triglycerides', '1.9', 'mmol/L', 'under 1.7', 'under 1.0', 'Nov 10, 2026'], ['ALT', '24', 'U/L', 'under 40', '10 to 26', 'Nov 10, 2026'],
  ['25-OH vitamin D', '58', 'nmol/L', '75 to 250', '100 to 150', 'Sep 2, 2026'], ['Ferritin', '310', 'µg/L', '30 to 400', '50 to 150', 'Sep 2, 2026'],
]);
const COLS = ['Marker', 'Value', 'Unit', 'Lab range', 'Optimal range', 'Collected'];
function DataPanel() {
  const [q, setQ] = useState(null);
  const query = (q ?? '').trim().toLowerCase();
  const rows = query ? VALUES.filter((r) => r[0].toLowerCase().includes(query)) : VALUES;
  return (
    <div className="srn-patient-panel">
      <Run>38 values read from 14 files, all from LifeLabs. Each value links to its file.</Run>
      <section className="srn-patient-block motion-load-fade" style={{ '--i': 1 }} aria-labelledby="values-title">
        <div className="srn-section-header">
          <h2 id="values-title" className="text-subtitle-xsmall">Values</h2>
          <div className="srn-section-toolbar" role="toolbar" aria-label="Values">
            <ButtonIcon icon="search" label="Search markers" size="s" onPress={() => setQ(q === null ? '' : null)} />
            <ButtonIcon icon="filter" label="Filter" size="s" onPress={() => {}} />
            <ButtonIcon icon="download" label="Download values" size="s" onPress={() => {}} />
          </div>
        </div>
        {q !== null && (
          <SearchField aria-label="Search markers" value={q} onChange={setQ} autoFocus className="srn-field" onKeyDown={(e) => e.key === 'Escape' && setQ(null)}>
            <div className="srn-field-group srn-field-group--m effect-field-default">
              <Icon name="search" className="srn-icon srn-icon--s srn-text-secondary" />
              <Input className="srn-field-input text-body-medium" placeholder="Search markers" />
            </div>
          </SearchField>
        )}
        <div className="srn-table-wrap">
          <table className="srn-table" aria-labelledby="values-title">
            <thead><tr>{COLS.map((c, i) => <th key={c} scope="col" className={cx('text-caption-medium', i === 1 && 'srn-num')}>{c}</th>)}</tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r[0]} className="motion-feedback-hover">{r.map((v, i) => i === 0
                ? <th key={i} scope="row" className="text-body-medium">{v}</th>
                : <td key={i} className={cx(i === 1 ? 'text-number-small srn-num' : 'text-body-medium')}>{v}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
        <ul className="srn-table-list" aria-label="Values">
          {rows.map((r) => (
            <li key={r[0]}><Link href="#" onPress={() => {}} className={({ isFocusVisible }) => cx('srn-table-list-item', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
              <span className="srn-project-row-text"><span className="text-label-large">{`${r[0]} ${r[1]}${r[2] === '%' ? '' : N}${r[2]}`}</span><span className="text-body-medium srn-text-secondary">{`Lab range ${r[3]}, ${r[5]}`}</span></span>
              <Icon name="chevron-right" className="srn-icon srn-icon--s srn-text-secondary" />
            </Link></li>
          ))}
        </ul>
        {!rows.length && <p className="text-body-medium srn-text-secondary">{`No markers match “${q.trim()}”.`}</p>}
      </section>
    </div>
  );
}

const HISTORY = typesetDeep([
  { title: D('Nov', 12, 2026), rows: [{ l: 'Analysis', d: '14 files · ran at 9:14am', v: 'Current', chev: true }, { l: 'Protocols', d: 'General medicine, Functional medicine, Hormone and longevity', chev: true }] },
  { title: D('Nov', 10, 2026), rows: [{ l: 'LifeLabs results.pdf', d: 'Uploaded by Megan Taylor, coordinator · 22 values read', chev: true }, { l: 'ECG, Toronto Heart Clinic.pdf', d: 'Uploaded by Megan Taylor, coordinator · no values read', chev: true }] },
  { title: D('Sep', 2, 2026), rows: [{ l: 'Analysis', d: '11 files · ran at 4:02pm', chev: true }, { l: 'LifeLabs results.pdf', d: 'Uploaded by Megan Taylor, coordinator · 16 values read', chev: true }] },
]);
const HistoryPanel = () => (
  <div className="srn-patient-panel">
    <Run>Every upload, analysis and protocol, newest first. Nothing is deleted; each opens in full.</Run>
    {HISTORY.map((b, i) => <Block key={b.title} {...b} i={1 + i} />)}
  </div>
);

const INSTRUCTIONS = typesetDeep([
  { l: 'No statins; use ezetimibe instead', d: 'Dr. Emily Carter, family physician · Oct 20, 2026 · Reason: muscle pain on atorvastatin in 2024' },
  { l: 'Leave out iron', d: 'Dr. Rachel Brooks, naturopathic doctor · Sep 4, 2026 · Reason: ferritin already 310 µg/L' },
  { l: 'Use the 2024 thyroid ultrasound as the baseline', d: 'Dr. James Walker, US physician · Aug 28, 2026 · Reason: the 2021 scan was from another clinic' },
]);
const InstructionsPanel = () => (
  <div className="srn-patient-panel">
    <Run>Corrections from the team. Each one is applied every time the analysis or a protocol runs again.</Run>
    <Block title="3 instructions" rows={INSTRUCTIONS} i={1} />
  </div>
);

const THREADS = typesetDeep([
  { l: 'Potassium 6.2: ramipril or the kidneys?', d: 'Today, 9:40am', chev: true },
  { l: 'Metformin with an eGFR of 52', d: 'Nov 3, 2026', chev: true },
  { l: 'Fatigue since the summer', d: 'Sep 5, 2026', chev: true },
]);
const ThreadsPanel = ({ field, name }) => (
  <div className="srn-patient-panel srn-patient-panel--threads">
    <div className="motion-load-fade" style={{ '--i': 0 }}>{field}</div>
    <Run>{`Only you see your threads. Each one draws on all of ${name.split(' ')[0]}’s data.`}</Run>
    <Block title="Your threads" rows={THREADS} i={1} />
  </div>
);

const TABS = ['Analysis', 'Protocols', 'Data', 'History', 'Instructions', 'Threads'];

// Serenity Tabs (React Aria Tabs pattern): arrow keys move between tabs, Home and End jump, the selected tab has the
// 2 px indicator over the TabList line.
function Tabs({ selected, onSelect }) {
  const refs = useRef([]);
  const move = (e, i) => {
    const n = TABS.length; let j = null;
    if (e.key === 'ArrowRight') j = (i + 1) % n; else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
    if (j !== null) { e.preventDefault(); onSelect(TABS[j]); refs.current[j]?.focus(); }
  };
  return (
    <div role="tablist" aria-label="Patient" className="srn-tabs motion-load-fade" style={{ '--i': 1 }}>
      {TABS.map((t, i) => (
        <button key={t} ref={(el) => (refs.current[i] = el)} type="button" role="tab" id={`tab-${t}`} aria-controls={`panel-${t}`}
          aria-selected={selected === t} tabIndex={selected === t ? 0 : -1} data-selected={selected === t || undefined}
          className="srn-tab text-label-medium motion-feedback-hover" onClick={() => onSelect(t)} onKeyDown={(e) => move(e, i)}>{t}</button>
      ))}
    </div>
  );
}

// 5.2 Patient profile (dashboard proposal, chosen by Marcin on Nov 12, 2026): the PageHeader with the name, age and
// date of birth, Add data and Export; Tabs; the Analysis tab as the dashboard and the other tabs from 5.3 to 5.7.
export function PatientPage({ id, field, initialTab = 'Analysis', analysisState }) {
  const p = PATIENTS.find((x) => x.id === id) ?? PATIENTS[0];
  const [tab, setTab] = useState(initialTab);
  return (
    <section className="srn-start srn-project srn-projects srn-patient motion-navigate-fade" aria-labelledby="patient-title">
      <div className="srn-column srn-project-column">
        <div className="srn-patient-head motion-load-fade" style={{ '--i': 0 }}>
          <div className="srn-patient-titles">
            <Heading level={1} id="patient-title" className="text-subtitle-medium srn-project-title">{p.name}</Heading>
            <p className="text-body-medium srn-text-secondary">{p.meta}</p>
          </div>
          <div className="srn-patient-actions">
            <Button variant="outlined" tone="secondary" size="s">Add data</Button>
            <Button variant="outlined" tone="secondary" size="s" iconLeading="upload">Export</Button>
          </div>
        </div>
        <Tabs selected={tab} onSelect={setTab} />
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} key={tab} className="srn-tabpanel">
          {tab === 'Analysis' && <AnalysisPanel state={analysisState} />}
          {tab === 'Protocols' && <ProtocolsPanel />}
          {tab === 'Data' && <DataPanel />}
          {tab === 'History' && <HistoryPanel />}
          {tab === 'Instructions' && <InstructionsPanel />}
          {tab === 'Threads' && <ThreadsPanel field={field} name={p.name} />}
        </div>
      </div>
    </section>
  );
}
