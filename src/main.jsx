import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css'; // generated from the Serenity token JSON; never edited by hand
import './styles/motion.css'; // one class per Serenity motion pattern; never edited by hand
import './styles/base.css';
import './styles/components.css';
import { App } from './App.jsx';
import { DemoRoot, projectsShown } from './DemoBar.jsx';

// ?theme=dark shows the Dark mode, ?screen=<id> opens one screen (the QA script uses both)
const params = new URLSearchParams(location.search);
if (params.get('theme') && params.get('theme') !== 'system') document.documentElement.dataset.theme = params.get('theme');
// The demo bar is hidden by default (Marcin, Nov 26, 2026); ?bar=1 shows it for a presentation. ?bar=0 keeps it off.
const withBar = params.get('bar') === '1';
createRoot(document.getElementById('root')).render(withBar ? <DemoRoot /> : <App initial={params.get('screen')} showProjects={projectsShown(params)} />);
