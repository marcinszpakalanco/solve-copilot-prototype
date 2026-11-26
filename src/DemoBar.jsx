import React, { useState } from 'react';
import { App } from './App.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// The states shown at a presentation (Marcin, Nov 12, 2026); the ids are the ?screen= ids in App.jsx.
const STATES = [
  ['stopped', 'Stopped by user'], ['interrupted', 'Answer stopped'], ['offline', 'Offline'], ['not-sent', 'Not sent'],
  ['rate-limit', 'Rate limit'], ['file-errors', 'File errors'], ['feedback-sent', 'Feedback sent'],
];
const PROJECT_SCREENS = ['projects', 'projects-empty', 'new-project', 'project', 'project-chats', 'projects-edit', 'projects-delete', 'project-delete'];

// Projects are outside v1 (PRD): hidden unless ?projects=1, or a project screen is opened directly (?screen=projects).
export const projectsShown = (q) => q.get('projects') === '1' || PROJECT_SCREENS.includes(q.get('screen'));

// Serenity Switch, size s: track 36 × 16 (Fill/Control off, Fill/Inverse on), handle a pill 20 × 12 inset Gap/2,
// Label/Small. React Aria renders it as a label around a visually hidden input with role="switch".
function Switch({ label, isSelected, onChange }) {
  return (
    <label className="srn-switch srn-switch--s" data-selected={isSelected || undefined}>
      <input type="checkbox" role="switch" className="srn-visually-hidden" checked={isSelected} onChange={(e) => onChange(e.target.checked)} />
      <span className="srn-switch-track" aria-hidden="true"><span className="srn-switch-handle" /></span>
      <span className="text-label-small">{label}</span>
    </label>
  );
}

// The demo bar under the prototype: the Projects switch on the left, the presentation states on the right as a
// TagGroup with single selection (Tag size m, isRounded); pressing the selected Tag again goes back to a new chat.
// Serenity picks a TagGroup over a ToggleButtonGroup past seven options on desktop (chapter 15). A prototype tool,
// not product UI. Hidden by default; ?bar=1 shows it.
export function DemoRoot() {
  const q = new URLSearchParams(location.search);
  const [projects, setProjects] = useState(() => projectsShown(q));
  const [screen, setScreen] = useState(() => q.get('screen') || 'new');
  const [run, setRun] = useState(0);
  const go = (next, nextProjects = projects) => {
    const target = !nextProjects && PROJECT_SCREENS.includes(next) ? 'new' : next;
    const u = new URLSearchParams(location.search);
    u.set('screen', target); if (nextProjects) u.set('projects', '1'); else u.delete('projects');
    try { history.replaceState(null, '', `${location.pathname}?${u}`); } catch (e) { /* the artifact may not allow it */ }
    setScreen(target); setProjects(nextProjects); setRun((n) => n + 1);
  };
  return (
    <div className="srn-demo-root">
      <div className="srn-demo-stage"><App key={`${screen}-${projects}-${run}`} initial={screen} showProjects={projects} /></div>
      <div className="srn-demo-bar" aria-label="Prototype controls" role="region">
        <Switch label="Projects" isSelected={projects} onChange={(on) => go(screen, on)} />
        <div role="group" aria-label="Show a state" className="srn-tag-group">
          {STATES.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={screen === id} data-selected={screen === id || undefined}
              className={cx('srn-tag', 'srn-tag--m', 'srn-rounded', 'text-label-small', 'motion-feedback-hover', 'motion-feedback-press')}
              onClick={() => go(screen === id ? 'new' : id)}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
