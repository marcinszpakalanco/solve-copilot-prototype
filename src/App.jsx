import { flushSync } from 'react-dom';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ModalOverlay, Modal, Dialog, Heading } from 'react-aria-components';
import { Sidebar } from './serenity/Sidebar.jsx';
import { SettingsPage } from './serenity/Settings.jsx';
import { INITIAL_PROJECTS, ProjectPage, ProjectsPage, ProjectMenu, DeleteProjectDialog, DeleteChatDialog, NewProjectDialog, EditProjectDialog } from './serenity/Project.jsx';
import { PromptField } from './serenity/PromptField.jsx';
import { Message, MessageResponse, LoaderDots } from './serenity/Message.jsx';
import { FileMessage, SAMPLE_FILES, Toast, SourcesPanel, ShareDialog } from './serenity/Extras.jsx';
import { Button } from './serenity/Button.jsx';
import { ButtonIcon } from './serenity/ButtonIcon.jsx';
import { LogoSolve } from './serenity/Icon.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Serenity Scroll to latest (Message recipe): a round glass Button: Icon above the prompt while the newest message is
// off screen. While the model works it holds the loading dots instead of the arrow (Marcin, Nov 9, 2026, after Claude).
// In with Enter/Pop, out with Exit/Fade; a tap scrolls to the newest message.
function ScrollToLatest({ isShown, isWorking, onPress }) {
  const [mounted, setMounted] = useState(isShown);
  useEffect(() => { if (isShown) setMounted(true); }, [isShown]);
  if (!mounted) return null;
  return (
    <div className="srn-scroll-latest">
      <div className="motion-enter-pop motion-exit-fade" data-exiting={!isShown || undefined}
        onAnimationEnd={(e) => { if (!isShown && e.target === e.currentTarget) setMounted(false); }}>
        <ButtonIcon label={isWorking ? 'Scroll to latest, Solve is answering' : 'Scroll to latest'} size="m" tooltip={false}
          className="srn-button-icon--glass effect-blur-subtle effect-elevation-floating" onPress={onPress}
          icon={isWorking ? <LoaderDots /> : 'chevron-down-double'} />
      </div>
    </div>
  );
}

// One full run of the loading dots (loader-kropki-v1: 25.6 s); the model thinks for one run.
// Tests set window.__SOLVE_THINK_MS to keep their runs short.
const LOADER_RUN_MS = 25600;
const WORD_MS = 27; // one streamed word every 27 ms (twice the first speed, Marcin, Nov 9, 2026)
const THINK_MS = () => (typeof window !== 'undefined' && window.__SOLVE_THINK_MS) || LOADER_RUN_MS;

const INITIAL_CHATS = [
  { id: 'fasting', title: 'Fasting and blood pressure' },
  { id: 'vitd', title: 'Vitamin D dosage claims' },
  { id: 'tiktok', title: 'TikTok sleep hack check' },
  { id: 'statins', title: 'Statins and memory' },
  { id: 'labs', title: 'Lab report summary' },
  { id: 'keto', title: 'Keto and cholesterol' },
];
const STARTERS = ['Research a topic', 'Check a claim', 'Analyze a document', 'Check a video'];
// The hints that rotate in the empty field of a new chat (Grok-style), one idea of what Solve can do at a time.
const HINTS = ['Ask anything about health and science', 'Type @ to add context', 'Type / to use commands', 'Drop a lab report or a study to check it', 'Paste a link to fact-check a video'];

// The scripted answer the prototype plays for any prompt.
const ANSWER = {
  heading: 'A small drop, mostly from weight loss',
  // Long on purpose: it streams for about half a minute, so the thread can be scrolled while the model works.
  text: 'In trials of 8 to 12 weeks, time-restricted eating lowered systolic blood pressure by about 3 to 5 mmHg. Most of the effect came from weight loss, so people who kept their weight saw little change. Ask your doctor before you fast if you take blood pressure medicine.\n\nWhat the trials tested. Most studies compared an eating window of 8 to 10 hours a day with eating as usual. A few tested alternate-day fasting, where people eat very little every second day. The groups were small, usually 20 to 140 adults, and most people taking part had overweight or obesity. Only two trials ran longer than six months, so we know little about what happens after a year.\n\nHow big the effect is. A drop of 3 to 5 mmHg in systolic pressure is modest, about what you would expect from losing 4 to 6 kg in any other way. It is smaller than the effect of most blood pressure medicines, which lower systolic pressure by roughly 8 to 10 mmHg each. Diastolic pressure fell less, by about 1 to 3 mmHg, and in three of the six trials the change was too small to tell apart from chance.\n\nWhy weight matters. When the researchers adjusted for weight loss, most of the difference between the groups disappeared. In the one trial that kept calories the same in both groups, blood pressure fell by about the same amount whether people ate in a short window or across the whole day. That suggests the timing itself does little, and eating less does most of the work.\n\nWho might benefit more. People who start with higher blood pressure tend to see larger drops, which is common to most lifestyle changes. Two small trials in people with type 2 diabetes reported drops of 6 to 9 mmHg, but both also reported more weight loss. There is not enough evidence yet for older adults over 70, for pregnant people or for anyone with a history of eating disorders, and fasting is generally not advised for them without medical supervision.\n\nSafety. Side effects in the trials were mild: hunger, headaches and tiredness in the first two weeks, which usually faded. The bigger risk is for people on medicines. Diuretics and some other blood pressure drugs can cause dizziness or low blood pressure when you eat and drink less, and insulin or sulfonylureas can cause low blood sugar. A doctor may need to change the dose or the timing before you start.\n\nHow strong the evidence is. The Cochrane review from 2024 rated the certainty as low. The trials were short, small and often not blinded, and one of the six had no proper control group, so I left it out of the numbers above. Newer, larger trials are running in Europe and the United States and should report in the next two years.\n\nWhat this means for you. If you want to try time-restricted eating, it seems safe for most healthy adults and may help you eat a little less. Expect a small change in blood pressure, mostly through weight loss. If your blood pressure is high, the approaches with the strongest evidence are still a lower salt intake, regular activity, less alcohol and, when your doctor advises it, medicine. Measure your blood pressure at home for a few weeks before and after, at the same time of day, so you can see whether it changes for you.',
  citation: 'Miller et al., 2025',
  steps: [
    { icon: 'search-ai', text: 'Searched PubMed and Cochrane for trials of time-restricted eating and blood pressure.', sources: ['PubMed'] },
    { icon: 'file-text', text: 'Read 6 trials from 2019 to 2025 and checked how each measured blood pressure.', sources: ['Miller et al., 2025', 'Cochrane review, 2024'] },
    { icon: 'chart-bar', text: 'Compared the trials and flagged one with no control group.', sources: [] },
  ],
};
// The other scripted answers, one per Figma state (2.4 Files, 2.5 Code, 2.6 Image loading, 2.11 Couldn't answer).
// A prompt is routed by its words (or its files) to one of them; anything else gets the fasting answer.
const SCENARIOS = {
  fasting: { thinking: ['Searching 3 medical databases', 'Reading 6 trials'], writing: 'Writing the answer', done: (s) => `Checked 6 sources in ${s} s`,
    heading: ANSWER.heading, text: ANSWER.text, citation: ANSWER.citation, steps: ANSWER.steps },
  files: { thinking: ['Reading Lipid panel results.pdf', 'Comparing with the usual ranges'], writing: 'Writing the answer', done: (s) => `Read 1 file in ${s} s`,
    heading: 'LDL a little high, the rest in range',
    text: 'Your LDL cholesterol is 3.4 mmol/L (131 mg/dL), a little above the 3.0 mmol/L most guidelines aim for. HDL is 1.5 mmol/L, which is good, and triglycerides are normal at 1.2 mmol/L. Your ratio of total cholesterol to HDL is 3.8, in the healthy range.\n\nA slightly high LDL on its own is common and usually starts with food and activity: less saturated fat, more fibre and regular exercise. Ask your doctor whether your other risks, such as blood pressure, smoking or family history, change what they would advise.',
    citation: 'Lipid panel results.pdf', steps: [{ icon: 'file-text', text: 'Read the four values in Lipid panel results.pdf.', sources: ['Lipid panel results.pdf'] }, { icon: 'chart-bar', text: 'Compared each value with the usual adult ranges.', sources: [] }] },
  code: { thinking: ['Thinking', 'Writing the script'], writing: 'Writing the answer', done: (s) => `Thought for ${s} s`,
    text: 'Here is a short Python script. Export your sleep diary as diary.csv with a date and an hours column first.',
    code: { language: 'Python', code: [
      'import pandas as pd',
      '',
      '# Read the sleep diary and keep the last 30 nights',
      "diary = pd.read_csv('diary.csv', parse_dates=['date'])",
      "recent = diary[diary['date'] >= diary['date'].max() - pd.Timedelta(days=30)]",
      '',
      'def average_hours(nights):',
      '    """Average hours of sleep, rounded to one decimal."""',
      "    return round(nights['hours'].mean(), 1)",
      '',
      "short = (recent['hours'] < 6).sum()",
      "print(f'Average: {average_hours(recent)} h a night')",
      "print(f'Nights under 6 h: {short}')",
    ].join('\n') },
    outro: 'It prints your average for the last 30 nights, for example 6.8 hours, and how many nights were under 6 hours.', steps: [{ icon: 'thought', text: 'Picked pandas, which reads a CSV in one line.', sources: [] }] },
  image: { thinking: ['Thinking', 'Finding Figure 2'], writing: 'Writing the answer', done: (s) => `Thought for ${s} s`,
    text: 'This is Figure 2 of Miller et al., 2025: systolic blood pressure over 12 weeks of time-restricted eating.',
    figure: { loading: 'Loading Figure 2…', caption: 'Figure 2. Systolic blood pressure (mmHg) over 12 weeks: time-restricted eating (blue) and usual eating (grey).' },
    citation: ANSWER.citation, steps: [{ icon: 'search-ai', text: 'Found Figure 2 in Miller et al., 2025.', sources: ['Miller et al., 2025'] }] },
  fail: { thinking: ['Searching 3 medical databases'], fail: true },
};
const routeOf = (text, files) => (files?.length ? 'files' : /script|code|python|average/i.test(text) ? 'code' : /chart|figure|graph|image/i.test(text) ? 'image' : /couldn|fail/i.test(text) ? 'fail' : 'fasting');

const chunk = (t) => t.match(/\S+\s*/g) ?? [];

const answerOf = (id, status = 'done') => { const c = SCENARIOS[id]; return { role: 'assistant', scenario: id, status, activityLabel: status === 'done' ? c.done(14) : c.thinking[0], heading: c.heading, chunks: status === 'done' ? chunk(c.text) : [], citation: c.citation, steps: c.steps ?? [], code: c.code, outro: c.outro, figure: c.figure }; };
const doneAnswer = () => answerOf('fasting');
const FASTING = [{ role: 'user', text: 'Does intermittent fasting lower blood pressure?' }, doneAnswer()];
const LIPIDS = SAMPLE_FILES[1];
const FILES = [{ role: 'user', file: LIPIDS }, { role: 'user', text: 'What do these results say about my cholesterol?' }];
const CODE = [{ role: 'user', text: 'Write a script that averages my sleep diary' }];
const IMAGE = [{ role: 'user', text: 'Show me the blood pressure chart from Miller et al.' }];

// The screen map: every state is reachable by a control or by ?screen=<id>.
const SCREENS = {
  new: { chat: null, messages: [] },
  answered: { chat: 'fasting', messages: FASTING },
  thinking: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'thinking', activityLabel: 'Searching 3 medical databases', chunks: [] }], hold: true },
  streaming: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'streaming', activityLabel: 'Reading 6 trials', chunks: chunk(ANSWER.text).slice(0, 14) }], hold: true },
  stopped: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'stopped', activityLabel: 'Stopped', chunks: chunk(ANSWER.text).slice(0, 14), citation: null }] },
  nav: { chat: null, messages: [], nav: true },
  voice: { chat: 'fasting', messages: FASTING, recording: true },
  files: { chat: 'labs', messages: [...FILES, { ...answerOf('files', 'streaming'), activityLabel: 'Reading Lipid panel results.pdf', chunks: chunk(SCENARIOS.files.text).slice(0, 4) }], hold: true },
  'files-done': { chat: 'labs', messages: [...FILES, answerOf('files')] },
  'files-attached': { chat: null, messages: [], attachments: SAMPLE_FILES, prompt: 'Check the claims in these two documents' },
  code: { chat: 'tiktok', messages: [...CODE, answerOf('code')] },
  image: { chat: 'keto', messages: [...IMAGE, answerOf('image')] },
  sources: { chat: 'fasting', messages: FASTING, sources: true },
  share: { chat: 'fasting', messages: FASTING, share: true },
  failed: { chat: 'fasting', messages: [FASTING[0], { ...answerOf('fail', 'thinking'), status: 'failed' }] },
  settings: { settings: 'account' },
  personalization: { settings: 'personalization' },
  project: { project: 'nutrition' },
  'project-chats': { project: 'cardio' },
  'project-delete': { project: 'cardio', deleteProject: true },
  'new-project': { projects: true, newProject: true },
  projects: { projects: true },
  'projects-empty': { projects: true, noProjects: true },
  'projects-edit': { projects: true, editProject: 'clinic' },
  'projects-delete': { projects: true, project: 'clinic', deleteProject: true },
};

function useWide(query = '(min-width: 1024px)') {
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => { const m = window.matchMedia(query); const on = () => setWide(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, [query]);
  return wide;
}

export function App({ initial }) {
  const start = SCREENS[initial] ?? SCREENS.new;
  const wide = useWide();
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [chatId, setChatId] = useState(start.chat);
  const [messages, setMessages] = useState(start.messages);
  const [prompt, setPrompt] = useState(start.prompt ?? '');
  const [attachments, setAttachments] = useState(start.attachments ?? []);
  const [recording, setRecording] = useState(!!start.recording);
  const [transcribing, setTranscribing] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(!!start.sources);
  const [sourcesRun, setSourcesRun] = useState(0); // a new opening replays the rows' Enter/Item
  useEffect(() => { if (sourcesOpen) setSourcesRun((n) => n + 1); }, [sourcesOpen]);
  const [shareOpen, setShareOpen] = useState(!!start.share);
  const [toast, setToast] = useState(start.toast ?? null);
  const lastSent = useRef('Does intermittent fasting lower blood pressure?');
  const roomy = useWide('(min-width: 1440px)'); // the Sources pane sits beside the thread from 1440
  const [model, setModel] = useState('solve-1.5');
  const [webSearch, setWebSearch] = useState(false); // off by default (Marcin, Nov 9, 2026)
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Settings: the account menu opens it (or ⌘,); the Sidebar shows the Settings navigation; Back to app returns to the chat.
  const [settingsPage, setSettingsPage] = useState(start.settings ?? null);
  // Projects (Figma 4.3 to 4.8): open one from the Sidebar; start a chat in it, edit its instructions, rename or delete it.
  const [projects, setProjects] = useState(start.noProjects ? [] : INITIAL_PROJECTS);
  const [projectId, setProjectId] = useState(start.project ?? null);
  // 4.0 to 4.2 Projects: the list of every project, opened from Projects in the Sidebar.
  const [projectsPage, setProjectsPage] = useState(!!start.projects);
  const [renaming, setRenaming] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(!!start.deleteProject);
  const project = projects.find((p) => p.id === projectId) ?? null;
  const patchProject = (id, f) => setProjects((ps) => ps.map((p) => (p.id === id ? f(p) : p)));
  const [newProjectOpen, setNewProjectOpen] = useState(!!start.newProject);
  // 4.8 Edit details: the project whose name and instructions are being edited.
  const [editId, setEditId] = useState(start.editProject ?? null);
  const editProject = projects.find((p) => p.id === editId) ?? null;
  const saveDetails = (name, instructions) => { patchProject(editId, (p) => ({ ...p, name, instructions })); setToast('saved'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 2400); };
  const [chatToDelete, setChatToDelete] = useState(null);
  // A Toast with Undo for what acts at once (move, remove; SR-061); the last text stays while it slides out.
  const [undo, setUndo] = useState(null);
  const undoText = useRef('');
  const undoTimer = useRef();
  const offerUndo = (text, revert) => { undoText.current = text; setUndo({ text, revert }); clearTimeout(undoTimer.current); undoTimer.current = setTimeout(() => setUndo(null), 5000); };
  const createProject = (name, instructions) => { const id = `proj-${Date.now()}`; setProjects((ps) => [{ id, name, instructions, pinned: false, updated: 'Updated just now', chats: [] }, ...ps]); openProject(id); };
  // Pin or unpin a project: it joins or leaves Pinned in the Sidebar at once (SR-061: reversible, no confirmation).
  const togglePin = (id) => setProjects((ps) => ps.map((p) => (p.id === id ? { ...p, pinned: !p.pinned, pinNew: !p.pinned } : p)));
  const openProjects = () => { reset(); setSettingsPage(null); setProjectId(null); setChatId(null); setMessages([]); setRenaming(false); setProjectsPage(true); setNavOpen(false); setViewKey((k) => k + 1); };
  const snapshot = () => projects;
  const chatRename = (c, v) => { patchProject(projectId, (p) => ({ ...p, chats: p.chats.map((x) => (x.id === c.id ? { ...x, title: v } : x)) })); setChats((cs) => cs.map((x) => (x.id === c.id ? { ...x, title: v } : x))); };
  const chatMove = (c, target) => { const before = snapshot(); setProjects((ps) => ps.map((p) => (p.id === projectId ? { ...p, chats: p.chats.filter((x) => x.id !== c.id) } : p.id === target.id ? { ...p, chats: [{ ...c, isNew: false }, ...p.chats] } : p))); offerUndo(`Moved to ${target.name}`, () => setProjects(before)); };
  const chatRemove = (c) => { const before = snapshot(); patchProject(projectId, (p) => ({ ...p, chats: p.chats.filter((x) => x.id !== c.id) })); offerUndo('Removed from project', () => setProjects(before)); };
  const chatDelete = (c) => { patchProject(projectId, (p) => ({ ...p, chats: p.chats.filter((x) => x.id !== c.id) })); setChats((cs) => cs.filter((x) => x.id !== c.id && x.title !== c.title)); setToast('chat-deleted'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 3000); };
  // Theme (Settings › Personalization): System follows the device; Light and Dark set data-theme on the root, kept in
  // localStorage for the next visit (a convenience: the page works without it). ?theme= still wins for QA.
  const [theme, setTheme] = useState(() => {
    const q = new URLSearchParams(location.search).get('theme'); if (q) return q;
    try { return localStorage.getItem('solve-theme') || 'system'; } catch (e) { return 'system'; }
  });
  const applyTheme = (t) => {
    const root = document.documentElement;
    if (t === 'system') delete root.dataset.theme; else root.dataset.theme = t;
    try { localStorage.setItem('solve-theme', t); } catch (e) { /* private window: the choice lasts this visit */ }
  };
  useEffect(() => { applyTheme(theme); }, []); // first paint
  // A new theme fades in over the old one (Duration/Enter/L, Easing/Default) with a View Transition of the whole page;
  // where View Transitions are missing the colours cross-fade instead; with reduced motion it switches at once.
  const changeTheme = (next) => {
    if (next === theme) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = () => { flushSync(() => setTheme(next)); applyTheme(next); };
    if (reduce) return go();
    if (document.startViewTransition) { document.documentElement.classList.add('srn-theme-fade'); const vt = document.startViewTransition(go); vt.finished.finally(() => document.documentElement.classList.remove('srn-theme-fade')); return; }
    const root = document.documentElement; root.classList.add('srn-theme-changing'); go(); setTimeout(() => root.classList.remove('srn-theme-changing'), 450);
  };
  const openSettings = (pg = 'account') => { setProjectsPage(false); setSettingsPage(pg); setProjectId(null); setNavOpen(false); setSourcesOpen(false); };
  const backToApp = () => { setSettingsPage(null); setNavOpen(false); };
  const [navOpen, setNavOpen] = useState(!!start.nav);
  const [viewKey, setViewKey] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [atLatest, setAtLatest] = useState(true);
  const followLatest = useRef(true); // the thread follows the stream only while the person is at the bottom
  const timers = useRef([]);
  const threadRef = useRef(null);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => clearTimers, []);

  const last = messages[messages.length - 1];
  const isPending = last?.role === 'assistant' && (last.status === 'thinking' || last.status === 'streaming');

  const patchLast = (fn) => setMessages((ms) => { const c = ms.slice(); c[c.length - 1] = fn(c[c.length - 1]); return c; });

  // Plays the answer of a scenario: thinking, then streaming word by word, then done.
  // Thinking lasts one full run of the loading dots (Marcin, Nov 9, 2026), so the whole loader always plays once.
  // A failed answer turns into a Banner (subtle, danger) with Try again in place of the answer (2.11, Message: Response).
  const play = useCallback((id = 'fasting') => {
    clearTimers();
    const c = SCENARIOS[id];
    const think = THINK_MS();
    if (c.thinking[1]) later(() => patchLast((m) => ({ ...m, activityLabel: c.thinking[1] })), Math.round(think / 2));
    if (c.fail) { later(() => patchLast((m) => ({ ...m, status: 'failed' })), think); return; }
    const words = chunk(c.text);
    const end = think + 200 + words.length * WORD_MS;
    later(() => patchLast((m) => ({ ...m, status: 'streaming', activityLabel: c.writing })), think);
    words.forEach((w, i) => later(() => patchLast((m) => (m.status === 'streaming' ? { ...m, chunks: [...m.chunks, w] } : m)), think + 100 + i * WORD_MS));
    later(() => patchLast((m) => (m.status === 'streaming' ? { ...m, status: 'done', activityLabel: c.done(Math.round(end / 1000)) } : m)), end);
  }, []);

  const send = (raw) => {
    const files = attachments;
    const text = raw || (files.length ? 'What do these results say about my cholesterol?' : '');
    if (!text) return;
    const id = routeOf(text, files);
    lastSent.current = text;
    setToast(null);
    const pending = answerOf(id, 'thinking');
    setMessages((ms) => [...ms, ...files.map((f) => ({ role: 'user', file: f })), { role: 'user', text }, pending]);
    setAttachments([]);
    if (!chatId) {
      const id = `chat-${Date.now()}`;
      setChats((cs) => [{ id, isNew: true, title: text.length > 32 ? `${text.slice(0, 32).trim()}…` : text }, ...cs]);
      setChatId(id);
      // the row only enters once: drop the flag after Enter/Item so reopening the menu does not replay it
      setTimeout(() => setChats((cs) => cs.map((c) => (c.id === id ? { ...c, isNew: false } : c))), 600);
    }
    setPrompt('');
    followLatest.current = true;
    forceLatest.current = true;
    play(id);
  };
  // Try again: the answer is written again in the same place (the prototype then succeeds with the fasting answer).
  const retry = () => { patchLast((m) => ({ ...answerOf('fasting', 'thinking'), version: (m.version ?? 0) + 1 })); play('fasting'); };

  const stop = () => { clearTimers(); patchLast((m) => ({ ...m, status: 'stopped', activityLabel: 'Stopped', citation: null })); };

  // The new answer replaces the old one in place and enters again (Message: Response, Motion: new answer, Enter/Item).
  const regenerate = () => { const id = last?.scenario ?? 'fasting'; patchLast((m) => ({ ...answerOf(id, 'thinking'), version: (m.version ?? 0) + 1 })); play(id); };

  const reset = () => { clearTimers(); setSourcesOpen(false); setToast(null); setRecording(false); setTranscribing(false); setAttachments([]); };
  const openProject = (id) => { setProjectsPage(false); reset(); setSettingsPage(null); setChatId(null); setMessages([]); setPrompt(''); setRenaming(false); setProjectId(id); setNavOpen(false); setViewKey((k) => k + 1); };
  // A prompt sent from a project starts a new chat and lists it in the project (Enter/Item when the project opens again).
  const startInProject = (text) => {
    const pid = projectId; const title = text.length > 32 ? `${text.slice(0, 32).trim()}…` : text;
    patchProject(pid, (p) => ({ ...p, chats: [{ id: `p-${Date.now()}`, title, when: 'Just now', isNew: true }, ...p.chats] }));
    setProjectId(null); setViewKey((k) => k + 1); send(text);
  };
  // Edit on the person's message puts its text back in the field, focused at the end, to change and send again.
  const editMessage = (text) => { setPrompt(text); requestAnimationFrame(() => { const t = document.querySelector('.srn-pane .srn-prompt textarea'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }); };
  const openProjectChat = (c) => { const known = chats.find((x) => x.id === c.id || x.title === c.title); if (known) openChat(known.id); else { setProjectId(null); setChatId(null); setMessages([]); setViewKey((k) => k + 1); send(c.title); } };
  const deleteProject = () => { setProjects((ps) => ps.filter((p) => p.id !== projectId)); if (projectsPage) setProjectId(null); else newChat(); setToast('deleted'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 3000); };
  const newChat = () => { setProjectsPage(false); reset(); setProjectId(null); setSettingsPage(null); setChatId(null); setMessages([]); setPrompt(''); setNavOpen(false); setViewKey((k) => k + 1); };
  // A few chats in the Sidebar open the other states, so every Figma screen is a click away.
  const CHAT_STATES = { fasting: FASTING, labs: [...FILES, answerOf('files')], tiktok: [...CODE, answerOf('code')], keto: [...IMAGE, answerOf('image')] };
  const openChat = (id) => { setProjectsPage(false); reset(); setProjectId(null); setSettingsPage(null); setChatId(id); setMessages(CHAT_STATES[id] ?? [{ role: 'user', text: chats.find((c) => c.id === id)?.title ?? '' }, doneAnswer()]); setNavOpen(false); setViewKey((k) => k + 1); };
  // Dictate: the recording row. The microphone pressed again, or send, stops and transcribes (send pending), then puts the
  // text in the field; it goes to the chat only with the next Send (Marcin, Nov 9, 2026).
  const SPOKEN = 'Does intermittent fasting lower blood pressure?';
  const TRANSCRIBE_MS = 900;
  const recordTranscribe = () => { setTranscribing(true); later(() => { setTranscribing(false); setRecording(false); setPrompt((p) => (p.trim() ? `${p.trim()} ${SPOKEN}` : SPOKEN)); }, TRANSCRIBE_MS); };
  const recordSend = recordTranscribe;
  const attach = () => setAttachments(SAMPLE_FILES);
  const copyLink = () => { try { navigator.clipboard.writeText(window.location.href); } catch (e) {} setShareOpen(false); setToast('copied'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast((t) => (t === 'copied' ? null : t)), 3000); };
  const toastTimer = useRef();

  // ⌘B (Ctrl+B) collapses and expands the Sidebar; ⌘, (Ctrl+,) opens Settings (Sidebar keyboard shortcuts).
  useEffect(() => { const on = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); setSidebarOpen((o) => !o); }
    if ((e.metaKey || e.ctrlKey) && e.key === ',') { e.preventDefault(); setSettingsPage((pg) => pg ?? 'account'); }
  }; window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on); }, []);
  // Esc stops a streaming answer anywhere on the page.
  useEffect(() => { const on = (e) => { if (e.key === 'Escape' && isPending) stop(); }; window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on); }, [isPending]);
  // Keep the newest message in view.
  // Enter/Stream never scrolls the page while the person has scrolled up (chapter 07): follow only from the bottom.
  // It measures before it follows: a new word adds at most a line, so further than that from the bottom means the person
  // has scrolled up, even if the scroll event has not arrived yet. A message the person sends always scrolls into view.
  const forceLatest = useRef(false);
  useEffect(() => {
    const t = threadRef.current; if (!t) return;
    const fromBottom = t.scrollHeight - t.scrollTop - t.clientHeight;
    if (forceLatest.current || (followLatest.current && fromBottom < 120)) t.scrollTo({ top: t.scrollHeight, behavior: 'instant' });
    forceLatest.current = false;
  }, [messages]);
  const onThreadScroll = (e) => {
    const t = e.currentTarget;
    const fromBottom = t.scrollHeight - t.scrollTop - t.clientHeight;
    setScrolled(t.scrollTop > 0);
    followLatest.current = fromBottom < 48;
    setAtLatest(fromBottom < 48);
  };
  // Scroll to latest: back to the newest message, smoothly (the thread jumps with reduced motion)
  const scrollToLatest = () => {
    const t = threadRef.current; if (!t) return;
    followLatest.current = true;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollTo({ top: t.scrollHeight, behavior: reduce ? 'instant' : 'smooth' });
  };
  // Scroll/Lift: the header gains its divider while the conversation scrolls under it.
  useEffect(() => { if (messages.length === 0) setScrolled(false); }, [messages.length]);

  const sidebar = (inSheet) => (
    <Sidebar projects={projects} currentProject={settingsPage || projectsPage ? null : projectId} onOpenProject={openProject} onOpenProjects={openProjects} isProjectsPage={projectsPage && !settingsPage} chats={chats} currentChat={projectId || settingsPage || projectsPage ? null : chatId} onNewChat={newChat} onOpenChat={openChat}
      inSheet={inSheet} collapseLabel={inSheet ? 'Close menu' : 'Collapse sidebar'}
      onCollapse={() => (inSheet ? setNavOpen(false) : setSidebarOpen(false))} onExpand={() => setSidebarOpen(true)} isExpanded={inSheet || sidebarOpen}
      settingsPage={settingsPage} onOpenSettings={() => openSettings()} onOpenSettingsPage={(pg) => { setSettingsPage(pg); setNavOpen(false); }} onBackToApp={backToApp} />
  );
  const showSidebar = wide; // from 1024 the Sidebar is always there: expanded or as the rail
  const field = (
    <PromptField value={prompt} onChange={setPrompt} onSubmit={send} onStop={stop} isPending={isPending}
      size={wide ? 'l' : 'm'} placeholder={wide ? undefined : 'Ask anything'} hints={messages.length === 0 && !chatId ? HINTS : undefined} model={model} onModelChange={setModel}
      webSearch={webSearch} onWebSearchChange={setWebSearch} autoFocus={false}
      attachments={attachments} onAttach={attach} onRemoveAttachment={(fid) => setAttachments((a) => a.filter((f) => f.id !== fid))}
      isRecording={recording} isTranscribing={transcribing} onRecord={() => setRecording(true)} onRecordCancel={() => setRecording(false)} onRecordSend={recordSend} onRecordTranscribe={recordTranscribe} />
  );

  return (
    <div className={cx('srn-shell', showSidebar && 'has-sidebar', sourcesOpen && roomy && 'has-sources')}>
      {wide && <div className={cx('srn-sidebar-slot', 'motion-expand-width')} data-expanded={sidebarOpen || undefined}>{sidebar(false)}</div>}
      {settingsPage ? (
        <main className="srn-pane" aria-label="Settings">
          <SettingsPage pageId={settingsPage} theme={theme} onThemeChange={changeTheme} onSaved={() => { setToast('saved'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 2400); }}
            header={!wide && (
              <header className="srn-header">
                <div className="srn-header-start"><ButtonIcon icon="menu" label="Open menu" onPress={() => setNavOpen(true)} /></div>
              </header>
            )} />
        </main>
      ) : projectsPage ? (
        <main className="srn-pane" aria-label="Projects">
          <ProjectsPage key={`projects-${viewKey}`} projects={projects} isWide={wide} onMenu={() => setNavOpen(true)} onOpen={openProject} onNew={() => setNewProjectOpen(true)} onTogglePin={togglePin} onEdit={setEditId}
            onAskDelete={(id) => { setProjectId(id); setDeleteOpen(true); }} />
        </main>
      ) : project ? (
        <main className="srn-pane" aria-label="Project">
          <ProjectPage project={project} renaming={renaming} setRenaming={setRenaming}
            onRename={(v) => patchProject(project.id, (p) => ({ ...p, name: v }))}
            onInstructions={(v) => patchProject(project.id, (p) => ({ ...p, instructions: v }))}
            onOpenChat={openProjectChat} otherProjects={projects.filter((p) => p.id !== project.id)}
            onChatRename={chatRename} onChatMove={chatMove} onChatRemove={chatRemove} onChatDelete={(c) => setChatToDelete(c)}
            field={<PromptField value={prompt} onChange={setPrompt} onSubmit={startInProject} onStop={stop} isPending={false}
              size={wide ? 'l' : 'm'} placeholder="Start a chat in this project" model={model} onModelChange={setModel}
              webSearch={webSearch} onWebSearchChange={setWebSearch} attachments={attachments} onAttach={attach}
              onRemoveAttachment={(fid) => setAttachments((a) => a.filter((f) => f.id !== fid))}
              isRecording={recording} isTranscribing={transcribing} onRecord={() => setRecording(true)} onRecordCancel={() => setRecording(false)} onRecordSend={recordSend} onRecordTranscribe={recordTranscribe} />}
            header={(
              <header className="srn-header srn-project-header">
                {!wide && <div className="srn-header-start"><ButtonIcon icon="menu" label="Open menu" onPress={() => setNavOpen(true)} /></div>}
                <span className="srn-header-spacer" />
                <ProjectMenu isPinned={project.pinned} onTogglePin={() => togglePin(project.id)} onEdit={() => setEditId(project.id)} onDelete={() => setDeleteOpen(true)} />
              </header>
            )} />
        </main>
      ) : (
      <main className="srn-pane" aria-label="Chat">
        <header className={cx('srn-header', 'motion-scroll-lift')} data-scrolled={scrolled || undefined}>
          {!wide && (
            <div className="srn-header-start motion-enter-fade">
              <ButtonIcon icon={wide ? 'sidebar' : 'menu'} label={wide ? 'Open sidebar' : 'Open menu'} onPress={() => (wide ? setSidebarOpen(true) : setNavOpen(true))} />
              {wide && <ButtonIcon icon="plus" label="New chat" onPress={newChat} />}
            </div>
          )}
          <span className="srn-header-spacer" />
          {messages.length > 0 && <ButtonIcon icon="share" label="Share chat" onPress={() => setShareOpen(true)} />}
          <ButtonIcon icon="more" label="More actions" />
          {!wide && <ButtonIcon icon="plus" label="New chat" onPress={newChat} />}
        </header>

        {messages.length === 0 ? (
          <section key={`start-${viewKey}`} className="srn-start motion-navigate-fade" aria-labelledby="start-title">
            {/* First render only: the greeting, the field and the starters arrive in turn (Load/Fade); a new chat later
                changes the view with Navigate/Fade. */}
            <div className={cx('srn-column', 'srn-start-column', viewKey > 0 && 'motion-seen')}>
              <Heading level={1} id="start-title" className="text-subtitle-large srn-start-title motion-load-fade" style={{ '--i': 0 }}>How can I help you?</Heading>
              <div className="srn-start-field motion-load-fade" style={{ '--i': 1 }}>{field}</div>
              <div role="group" aria-label="Suggested prompts" className="srn-starters motion-load-fade" style={{ '--i': 2 }}>
                {/* Analyze a document needs the document: it attaches the sample files and waits for the prompt (PromptField recipe). */}
                {STARTERS.map((s) => <Button key={s} variant="outlined" tone="secondary" size="s" onPress={() => (s === 'Analyze a document' ? (attach(), setPrompt('Check the claims in these two documents')) : send(s))}>{s}</Button>)}
              </div>
            </div>
          </section>
        ) : (
          <>
            <section key={`thread-${viewKey}`} ref={threadRef} className="srn-thread motion-navigate-fade" aria-label="Conversation" aria-live="polite"
              onScroll={onThreadScroll}>
              <div className="srn-column srn-thread-column">
                {messages.map((m, i) => (m.role === 'user'
                  ? (m.file ? <FileMessage key={i} file={m.file} /> : <Message key={i} onEdit={editMessage}>{m.text}</Message>)
                  : <MessageResponse key={`${i}-${m.version ?? 0}`} {...m} isLatest={i === messages.length - 1} onRegenerate={regenerate} onRetry={retry} onOpenSources={() => setSourcesOpen(true)} />))}
              </div>
            </section>
            <footer className="srn-footer">
              <ScrollToLatest isShown={!atLatest} isWorking={isPending} onPress={scrollToLatest} />
              <div className="srn-column">{field}</div>
              <p className="text-caption-medium srn-text-secondary srn-disclaimer">Solve can make mistakes. Check the sources.</p>
            </footer>
          </>
        )}
      </main>
      )}

      {/* Sources from 1440: a pane beside the thread. */}
      {roomy && (
        <div className="srn-sources-slot motion-expand-width" data-expanded={sourcesOpen || undefined} aria-hidden={!sourcesOpen || undefined} inert={!sourcesOpen ? '' : undefined}>
          <aside className="srn-sources-pane" aria-label="Sources"><SourcesPanel key={sourcesRun} onClose={() => setSourcesOpen(false)} /></aside>
        </div>
      )}
      {/* Below 1440: a Sheet position=end over the Scrim (Sources pattern: Sheet position=end). */}
      <ModalOverlay isOpen={!roomy && sourcesOpen} onOpenChange={setSourcesOpen} isDismissable className="srn-scrim motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-sheet motion-enter-sheet motion-exit-sheet" data-motion-edge="end">
          <Dialog aria-label="Sources" className="srn-sheet-dialog"><SourcesPanel onClose={() => setSourcesOpen(false)} /></Dialog>
        </Modal>
      </ModalOverlay>
      {/* Share chat: a Dialog in a centred Modal width=m, the full width minus Gap/16 at 390 (SR-058, SR-276). */}
      <ModalOverlay isOpen={shareOpen} onOpenChange={setShareOpen} isDismissable className="srn-modal-overlay motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-modal effect-elevation-overlay motion-enter-dialog motion-exit-dialog">
          <Dialog aria-label="Share chat" className="srn-dialog-wrap">{({ close }) => <ShareDialog close={close} onCopyLink={copyLink} />}</Dialog>
        </Modal>
      </ModalOverlay>
      <Toast isOpen={toast === 'copied'} tone="neutral">Link copied</Toast>
      <Toast isOpen={toast === 'saved'} tone="neutral">Changes saved</Toast>
      <Toast isOpen={toast === 'deleted'} tone="neutral" icon="delete">Project deleted</Toast>
      <Toast isOpen={toast === 'chat-deleted'} tone="neutral">Chat deleted</Toast>
      <Toast isOpen={!!undo} tone="neutral" actionLabel="Undo" onAction={() => { undo?.revert(); setUndo(null); }}>{undo?.text ?? undoText.current}</Toast>
      <ModalOverlay isOpen={!!chatToDelete} onOpenChange={(o) => { if (!o) setChatToDelete(null); }} isDismissable className="srn-modal-overlay motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-modal srn-modal--s effect-elevation-overlay motion-enter-dialog motion-exit-dialog">
          <Dialog role="alertdialog" aria-label="Delete chat" className="srn-dialog-wrap">{({ close }) => <DeleteChatDialog chat={chatToDelete} close={close} onDelete={() => chatDelete(chatToDelete)} />}</Dialog>
        </Modal>
      </ModalOverlay>
      <ModalOverlay isOpen={!!editProject} onOpenChange={(o) => { if (!o) setEditId(null); }} isDismissable className="srn-modal-overlay motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-modal srn-modal--s effect-elevation-overlay motion-enter-dialog motion-exit-dialog">
          <Dialog aria-label="Edit details" className="srn-dialog-wrap">{({ close }) => <EditProjectDialog key={editId} project={editProject} close={close} onSave={saveDetails} />}</Dialog>
        </Modal>
      </ModalOverlay>
      <ModalOverlay isOpen={newProjectOpen} onOpenChange={setNewProjectOpen} isDismissable className="srn-modal-overlay motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-modal srn-modal--s effect-elevation-overlay motion-enter-dialog motion-exit-dialog">
          <Dialog aria-label="New project" className="srn-dialog-wrap">{({ close }) => <NewProjectDialog close={close} onCreate={createProject} />}</Dialog>
        </Modal>
      </ModalOverlay>
      {/* Delete project: Dialog in Modal width=s, centred (SR-060). */}
      <ModalOverlay isOpen={deleteOpen && !!project} onOpenChange={setDeleteOpen} isDismissable className="srn-modal-overlay motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-modal srn-modal--s effect-elevation-overlay motion-enter-dialog motion-exit-dialog">
          <Dialog role="alertdialog" aria-label="Delete project" className="srn-dialog-wrap">{({ close }) => <DeleteProjectDialog project={project} close={close} onDelete={deleteProject} />}</Dialog>
        </Modal>
      </ModalOverlay>

      {/* Below 1024 the Sidebar opens as a Sheet position=start over a modal Scrim (Enter/Sheet, Enter/Scrim). */}
      <ModalOverlay isOpen={!wide && navOpen} onOpenChange={setNavOpen} isDismissable className="srn-scrim motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-sheet motion-enter-sheet motion-exit-sheet" data-motion-edge="start">
          <Dialog aria-label="Chats and projects" className="srn-sheet-dialog">{sidebar(true)}</Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
