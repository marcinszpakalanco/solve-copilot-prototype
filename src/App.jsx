import { flushSync } from 'react-dom';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ModalOverlay, Modal, Dialog, Heading } from 'react-aria-components';
import { Sidebar } from './serenity/Sidebar.jsx';
import { SettingsPage } from './serenity/Settings.jsx';
import { PatientsPage, PatientPage, PATIENTS } from './serenity/Patients.jsx';
import { INITIAL_PROJECTS, ProjectPage, ProjectsPage, ProjectMenu, ChatMenu, DeleteProjectDialog, DeleteChatDialog, NewProjectDialog, EditProjectDialog, RenameChatDialog } from './serenity/Project.jsx';
import { PromptField, ModelMenu } from './serenity/PromptField.jsx';
import { Message, MessageResponse, LoaderDots } from './serenity/Message.jsx';
import { FileMessage, SAMPLE_FILES, FAILED_FILES, Toast, SourcesPanel } from './serenity/Extras.jsx';
import { TopBar, BannerTop } from './serenity/TopBar.jsx';
import { Button } from './serenity/Button.jsx';
import { ButtonIcon } from './serenity/ButtonIcon.jsx';
import { Icon, LogoSolve } from './serenity/Icon.jsx';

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
  { id: 'fasting', title: 'Time-restricted eating and BP' },
  { id: 'vitd', title: 'eGFR calculation script' },
  { id: 'ferritin', title: 'Ferritin and fatigue' },
  { id: 'statins', title: 'Statins and cognitive decline' },
  { id: 'labs', title: 'Lipid panel review' },
  { id: 'keto', title: 'Miller 2025, Figure 2' },
  // Fifty more sample chats so the Sidebar list scrolls on its own (Marcin, Nov 12, 2026).
  { id: 'more-1', title: 'SGLT2 inhibitors in HFpEF' },
  { id: 'more-2', title: 'Metformin before contrast CT' },
  { id: 'more-3', title: 'Vitamin D and fracture risk' },
  { id: 'more-4', title: 'Apixaban dosing in CKD 4' },
  { id: 'more-5', title: 'GLP-1 agonists and pancreatitis' },
  { id: 'more-6', title: 'Hypertension in pregnancy: first line' },
  { id: 'more-7', title: 'Colchicine after MI' },
  { id: 'more-8', title: 'HbA1c targets over 75' },
  { id: 'more-9', title: 'Ferritin cut-offs in women' },
  { id: 'more-10', title: 'Aspirin for primary prevention' },
  { id: 'more-11', title: 'Statins in CKD on dialysis' },
  { id: 'more-12', title: 'PPI and C. difficile risk' },
  { id: 'more-13', title: 'Gout flares and urate targets' },
  { id: 'more-14', title: 'Thyroid nodule work-up' },
  { id: 'more-15', title: 'Antibiotics for sinusitis' },
  { id: 'more-16', title: 'Bisphosphonate drug holidays' },
  { id: 'more-17', title: 'Iron infusion side effects' },
  { id: 'more-18', title: 'D-dimer age-adjusted cut-off' },
  { id: 'more-19', title: 'Asthma step-down' },
  { id: 'more-20', title: 'COPD triple therapy' },
  { id: 'more-21', title: 'Insomnia: CBT-I vs zolpidem' },
  { id: 'more-22', title: 'ADHD stimulants in adults' },
  { id: 'more-23', title: 'Lp(a) testing' },
  { id: 'more-24', title: 'Testosterone in older men' },
  { id: 'more-25', title: 'B12 deficiency and metformin' },
  { id: 'more-26', title: 'Shingles vaccine after 50' },
  { id: 'more-27', title: 'Hepatitis B screening' },
  { id: 'more-28', title: 'Lyme disease prophylaxis' },
  { id: 'more-29', title: 'Migraine: CGRP antibodies' },
  { id: 'more-30', title: 'Low back pain imaging' },
  { id: 'more-31', title: 'Prostate cancer screening' },
  { id: 'more-32', title: 'Cervical screening intervals' },
  { id: 'more-33', title: 'Atrial fibrillation: rate vs rhythm' },
  { id: 'more-34', title: 'Anticoagulation after GI bleed' },
  { id: 'more-35', title: 'Heart failure: SGLT2 start' },
  { id: 'more-36', title: 'Potassium binders' },
  { id: 'more-37', title: 'Hyponatremia work-up' },
  { id: 'more-38', title: 'Depression in primary care' },
  { id: 'more-39', title: 'Smoking cessation: varenicline' },
  { id: 'more-40', title: 'Obesity: tirzepatide data' },
  { id: 'more-41', title: 'NAFLD fibrosis scores' },
  { id: 'more-42', title: 'Celiac serology' },
  { id: 'more-43', title: 'Anaemia in CKD' },
  { id: 'more-44', title: 'PSA velocity' },
  { id: 'more-45', title: 'Peripheral artery disease' },
  { id: 'more-46', title: 'Syncope red flags' },
  { id: 'more-47', title: 'Chest pain: HEART score' },
  { id: 'more-48', title: 'Pneumonia: CURB-65' },
  { id: 'more-49', title: 'UTI in older women' },
  { id: 'more-50', title: 'Sore throat: Centor score' },
];
const STARTERS = [['Check the evidence', 'article'], ['Fact-check a claim', 'check-circle'], ['Review lab results', 'list'], ['Research a topic', 'search']];
// The hints that rotate in the empty field of a new chat (Grok-style), one idea of what Solve can do at a time.
const HINTS = ['Ask about a patient, a drug or a study', 'Type @ to add context', 'Type / to use commands', 'Drop lab results or a study to review them'];

// The scripted answer the prototype plays for any prompt.
const ANSWER = {
  heading: 'A modest effect, mostly through weight loss',
  // Long on purpose: it streams for about half a minute, so the thread can be scrolled while the model works.
  text: 'In RCTs of 8 to 12 weeks, time-restricted eating (TRE) lowered office systolic BP by 3 to 5 mmHg versus usual eating. Most of the effect was mediated by weight loss; in isocaloric comparisons the difference largely disappeared. Patients on antihypertensives need a medication review before they start.\n\nTrials included. Six RCTs compared an 8 to 10 hour eating window with usual eating; two also tested alternate-day fasting. Samples were small (n = 20 to 140), mostly adults with overweight or obesity and a baseline SBP of 130 to 145 mmHg. Only two trials followed patients beyond six months, so durability past one year is unknown.\n\nEffect size. A 3 to 5 mmHg reduction in SBP is comparable to losing 4 to 6 kg by other means, and smaller than a standard dose of a single antihypertensive agent, roughly 8 to 10 mmHg. DBP fell by 1 to 3 mmHg and did not reach significance in three of the six trials.\n\nRole of weight loss. After adjustment for weight change, most between-group differences were no longer significant. In the one isocaloric trial, SBP fell by a similar amount in both arms, which suggests meal timing adds little beyond the energy deficit.\n\nSubgroups. Reductions were larger with a higher baseline SBP, as with most lifestyle interventions. Two small trials in type 2 diabetes reported reductions of 6 to 9 mmHg, with greater weight loss in both. Evidence is insufficient for adults over 70, pregnancy and patients with a history of eating disorders, and TRE is not advised in these groups without supervision.\n\nSafety. Adverse events were mild and transient: hunger, headache and fatigue in the first two weeks. The main risk is pharmacological. Diuretics and other antihypertensives can cause orthostatic hypotension when intake drops, and insulin or sulfonylureas raise the risk of hypoglycemia, so dose or timing may need adjusting.\n\nCertainty of evidence. The 2024 Cochrane review rated certainty as low (GRADE): short follow-up, small samples and frequent lack of blinding. One of the six trials had no adequate control group and is excluded from the estimates above. Larger RCTs in Europe and the US are expected to report within two years.\n\nClinical takeaway. TRE is a reasonable option for patients who find it easier than counting calories, with an expected SBP effect of a few mmHg, mostly through weight loss. For stage 1 hypertension, sodium reduction, physical activity, less alcohol and, where indicated, pharmacotherapy remain better supported. Ask patients to log home BP readings for two to four weeks before and after they start.',
  citation: 'Miller et al., 2025',
  steps: [
    { icon: 'search-ai', text: 'Searched PubMed and the Cochrane Library for RCTs of time-restricted eating and blood pressure.', sources: ['PubMed'] },
    { icon: 'file-text', text: 'Read 6 RCTs from 2019 to 2025 and checked how each measured office and home BP.', sources: ['Miller et al., 2025', 'Cochrane review, 2024'] },
    { icon: 'chart-bar', text: 'Compared effect sizes and excluded one trial with no adequate control group.', sources: [] },
  ],
};
// The other scripted answers, one per Figma state (2.4 Files, 2.5 Code, 2.6 Image loading, 2.11 Couldn't answer).
// A prompt is routed by its words (or its files) to one of them; anything else gets the fasting answer.
const SCENARIOS = {
  fasting: { thinking: ['Searching 3 medical databases', 'Reading 6 RCTs'], writing: 'Writing the answer', done: (s) => `Checked 6 sources in ${s} s`,
    heading: ANSWER.heading, text: ANSWER.text, citation: ANSWER.citation, steps: ANSWER.steps },
  files: { thinking: ['Reading Lipid panel results.pdf', 'Comparing with reference ranges'], writing: 'Writing the answer', done: (s) => `Read 1 file in ${s} s`,
    heading: 'LDL-C above target, the rest in range',
    text: 'LDL-C is 3.4 mmol/L, above the 3.0 mmol/L target for adults at low to moderate risk. HDL-C is 1.5 mmol/L and triglycerides are 1.2 mmol/L, both within range. The total cholesterol to HDL-C ratio is 3.8.\n\nWhether this calls for a statin depends on the 10-year Framingham risk, which needs blood pressure, smoking status, diabetes and family history. None of these are in the document. If the risk is below 10%, lifestyle measures and a repeat panel in 3 to 6 months are a reasonable first step.',
    citation: 'Lipid panel results.pdf', steps: [{ icon: 'file-text', text: 'Read the four values in Lipid panel results.pdf.', sources: ['Lipid panel results.pdf'] }, { icon: 'chart-bar', text: 'Compared each value with adult reference ranges and lipid targets.', sources: [] }] },
  code: { thinking: ['Thinking', 'Writing the script'], writing: 'Writing the answer', done: (s) => `Thought for ${s} s`,
    text: 'Here is a short Python script for the 2021 CKD-EPI creatinine equation, without the race coefficient.',
    code: { language: 'Python', code: [
      '# CKD-EPI 2021 creatinine equation, without race',
      'def egfr_ckd_epi_2021(scr_umol, age, female):',
      '    """eGFR in mL/min/1.73 m², creatinine in µmol/L (SI)."""',
      '    scr = scr_umol / 88.4  # the equation is defined in mg/dL',
      '    k = 0.7 if female else 0.9',
      '    a = -0.241 if female else -0.302',
      '    egfr = 142 * min(scr / k, 1) ** a * max(scr / k, 1) ** -1.2',
      '    egfr *= 0.9938 ** age',
      '    if female:',
      '        egfr *= 1.012',
      '    return round(egfr)',
      '',
      '# A 62-year-old woman with creatinine 115 µmol/L',
      'print(egfr_ckd_epi_2021(scr_umol=115, age=62, female=True))',
    ].join('\n') },
    outro: 'It prints 46 mL/min/1.73 m², which is CKD stage G3a. Canadian labs report creatinine in µmol/L, so the script converts it before applying the equation.', steps: [{ icon: 'thought', text: 'Used the 2021 CKD-EPI equation, which Canadian labs now report.', sources: [] }] },
  image: { thinking: ['Thinking', 'Finding Figure 2'], writing: 'Writing the answer', done: (s) => `Thought for ${s} s`,
    text: 'Figure 2 of Miller et al., 2025 shows mean office SBP over 12 weeks in the TRE and usual eating arms.',
    figure: { loading: 'Loading Figure 2…', caption: 'Figure 2. Mean office SBP (mmHg) over 12 weeks: time-restricted eating (blue) and usual eating (gray).' },
    citation: ANSWER.citation, steps: [{ icon: 'search-ai', text: 'Found Figure 2 in Miller et al., 2025.', sources: ['Miller et al., 2025'] }] },
  fail: { thinking: ['Searching 3 medical databases'], fail: true },
  // 2.16 Rate limit: refused at once, before any thinking; the question goes back into the field.
  rate: { thinking: ['Searching 3 medical databases'], rate: true },
};
const routeOf = (text, files) => (files?.length ? 'files' : /script|code|python|average/i.test(text) ? 'code' : /chart|figure|graph|image/i.test(text) ? 'image' : /couldn|fail/i.test(text) ? 'fail' : /too many|rate limit/i.test(text) ? 'rate' : 'fasting');

const chunk = (t) => t.match(/\S+\s*/g) ?? [];

const answerOf = (id, status = 'done') => { const c = SCENARIOS[id]; return { role: 'assistant', scenario: id, status, activityLabel: status === 'done' ? c.done(14) : c.thinking[0], heading: c.heading, chunks: status === 'done' ? chunk(c.text) : [], citation: c.citation, steps: c.steps ?? [], code: c.code, outro: c.outro, figure: c.figure }; };
const doneAnswer = () => answerOf('fasting');
const FASTING = [{ role: 'user', text: 'Does time-restricted eating lower blood pressure in stage 1 hypertension?' }, doneAnswer()];
const LIPIDS = SAMPLE_FILES[1];
const FILES = [{ role: 'user', file: LIPIDS }, { role: 'user', text: 'Summarize this lipid panel and flag anything out of range.' }];
const CODE = [{ role: 'user', text: 'Write a script that calculates eGFR from creatinine' }];
const IMAGE = [{ role: 'user', text: 'Show the blood pressure figure from Miller et al., 2025' }];

// The screen map: every state is reachable by a control or by ?screen=<id>.
const SCREENS = {
  new: { chat: null, messages: [] },
  answered: { chat: 'fasting', messages: FASTING },
  thinking: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'thinking', activityLabel: 'Searching 3 medical databases', chunks: [] }], hold: true },
  streaming: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'streaming', activityLabel: 'Reading 6 RCTs', chunks: chunk(ANSWER.text).slice(0, 14) }], hold: true },
  stopped: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'stopped', activityLabel: 'Stopped', chunks: chunk(ANSWER.text).slice(0, 14), citation: null }] },
  nav: { chat: null, messages: [], nav: true },
  voice: { chat: 'fasting', messages: FASTING, recording: true },
  files: { chat: 'labs', messages: [...FILES, { ...answerOf('files', 'streaming'), activityLabel: 'Reading Lipid panel results.pdf', chunks: chunk(SCENARIOS.files.text).slice(0, 4) }], hold: true },
  'files-done': { chat: 'labs', messages: [...FILES, answerOf('files')] },
  'files-attached': { chat: null, messages: [], attachments: SAMPLE_FILES, prompt: 'Compare these two documents and flag any discrepancies' },
  code: { chat: 'vitd', messages: [...CODE, answerOf('code')] },
  image: { chat: 'keto', messages: [...IMAGE, answerOf('image')] },
  sources: { chat: 'fasting', messages: FASTING, sources: true },
  failed: { chat: 'fasting', messages: [FASTING[0], { ...answerOf('fail', 'thinking'), status: 'failed' }] },
  // Message states (Figma 2.13 to 2.18) and doctor details (2.19 to 2.21).
  interrupted: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'interrupted', chunks: chunk(ANSWER.text.split('\n\n')[0]) }] },
  offline: { chat: 'fasting', messages: FASTING, offline: true },
  'not-sent': { chat: 'fasting', messages: [{ ...FASTING[0], failed: true }] },
  'rate-limit': { chat: 'fasting', messages: [FASTING[0], { role: 'assistant', scenario: 'rate', status: 'rate-limited', chunks: [], steps: [] }], prompt: FASTING[0].text },
  'file-errors': { chat: null, messages: [], attachments: FAILED_FILES, prompt: 'Compare these two documents and flag any discrepancies' },
  'history-loading': { chat: 'fasting', messages: FASTING, loadingHistory: true, hold: true },
  copied: { chat: 'fasting', messages: FASTING, toast: 'copied-sources' },
  'feedback-sent': { chat: 'fasting', messages: FASTING, toast: 'feedback' },
  settings: { settings: 'account' },
  personalization: { settings: 'personalization' },
  project: { project: 'nutrition' },
  'project-chats': { project: 'cardio' },
  'project-delete': { project: 'cardio', deleteProject: true },
  'new-project': { projects: true, newProject: true },
  projects: { projects: true },
  // Patients (Figma 5.0) and Robert Anderson's profile (5.2 dashboard).
  patients: { patients: true },
  patient: { patient: 'robert' },
  'patient-first': { patient: 'robert', analysis: 'first' },
  'patient-updating': { patient: 'robert', analysis: 'updating' },
  'patient-protocols': { patient: 'robert', tab: 'Protocols' },
  'patient-data': { patient: 'robert', tab: 'Data' },
  'patient-history': { patient: 'robert', tab: 'History' },
  'patient-instructions': { patient: 'robert', tab: 'Instructions' },
  'patient-threads': { patient: 'robert', tab: 'Threads' },
  'projects-empty': { projects: true, noProjects: true },
  'projects-edit': { projects: true, editProject: 'clinic' },
  'projects-delete': { projects: true, project: 'clinic', deleteProject: true },
};

function useWide(query = '(min-width: 1024px)') {
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => { const m = window.matchMedia(query); const on = () => setWide(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, [query]);
  return wide;
}

// showProjects=false (the demo bar's Projects switch) hides Projects for a v1 walkthrough.
export function App({ initial, showProjects = true }) {
  const start = SCREENS[initial] ?? SCREENS.new;
  const wide = useWide();
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [chatId, setChatId] = useState(start.chat);
  const [messages, setMessages] = useState(start.messages ?? []);
  const [prompt, setPrompt] = useState(start.prompt ?? '');
  const [attachments, setAttachments] = useState(start.attachments ?? []);
  const [recording, setRecording] = useState(!!start.recording);
  const [transcribing, setTranscribing] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(!!start.sources);
  const [sourcesRun, setSourcesRun] = useState(0); // a new opening replays the rows' Enter/Item
  useEffect(() => { if (sourcesOpen) setSourcesRun((n) => n + 1); }, [sourcesOpen]);
  const [toast, setToast] = useState(start.toast ?? null);
  const lastSent = useRef('Does time-restricted eating lower blood pressure in stage 1 hypertension?');
  const roomy = useWide('(min-width: 1440px)'); // the Sources pane sits beside the thread from 1440
  const [model, setModel] = useState('standard');
  const [webSearch, setWebSearch] = useState(false); // off by default (Marcin, Nov 9, 2026)
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Settings: the account menu opens it (or ⌘,); the Sidebar shows the Settings navigation; Back to app returns to the chat.
  const [settingsPage, setSettingsPage] = useState(start.settings ?? null);
  // Projects (Figma 4.3 to 4.8): open one from the Sidebar; start a chat in it, edit its instructions, rename or delete it.
  const [projects, setProjects] = useState(start.noProjects ? [] : INITIAL_PROJECTS);
  const [projectId, setProjectId] = useState(start.project ?? null);
  // 4.0 to 4.2 Projects: the list of every project, opened from Projects in the Sidebar.
  const [projectsPage, setProjectsPage] = useState(!!start.projects);
  // 5.0 Patients and 5.2 a patient's profile: patient holds 'list' or a patient id.
  const [patient, setPatient] = useState(start.patients ? 'list' : start.patient ?? null);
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
  // A chat waiting for a new project (Move to project › New project): it moves into the project once it is created.
  const pendingMove = useRef(null);
  const createProject = (name, instructions) => {
    const id = `proj-${Date.now()}`; const pm = pendingMove.current; pendingMove.current = null;
    setProjects((ps) => [{ id, name, instructions, pinned: false, updated: 'Updated just now', chats: pm ? [{ ...pm, isNew: false, when: pm.when ?? 'Just now' }] : [] }, ...ps.map((p) => (pm ? { ...p, chats: p.chats.filter((x) => x.id !== pm.id && x.title !== pm.title) } : p))]);
    openProject(id);
  };
  const newProjectFor = (c) => { pendingMove.current = { id: c.id, title: c.title, when: c.when }; setNewProjectOpen(true); };
  // The chat open in the Chat view and the project that holds it (2.12: the header More opens the chat menu).
  const [renameChat, setRenameChat] = useState(null);
  const currentChat = messages.length ? (chats.find((c) => c.id === chatId) ?? { id: chatId ?? 'current', title: messages.find((m) => m.role === 'user')?.text?.slice(0, 40) ?? 'Chat' }) : null;
  const inProject = (c) => projects.find((p) => p.chats.some((x) => x.id === c.id || x.title === c.title));
  const holder = currentChat ? inProject(currentChat) : null;
  const renameAnywhere = (c, v) => { setChats((cs) => cs.map((x) => (x.id === c.id ? { ...x, title: v } : x))); setProjects((ps) => ps.map((p) => ({ ...p, chats: p.chats.map((x) => (x.id === c.id || x.title === c.title ? { ...x, title: v } : x)) }))); };
  const moveAnywhere = (c, target) => { const before = projects; setProjects((ps) => ps.map((p) => (p.id === target.id ? { ...p, chats: [{ id: c.id, title: c.title, when: c.when ?? 'Today' }, ...p.chats.filter((x) => x.id !== c.id && x.title !== c.title)] } : { ...p, chats: p.chats.filter((x) => x.id !== c.id && x.title !== c.title) }))); offerUndo(`Moved to ${target.name}`, () => setProjects(before)); };
  const removeAnywhere = (c) => { const before = projects; setProjects((ps) => ps.map((p) => ({ ...p, chats: p.chats.filter((x) => x.id !== c.id && x.title !== c.title) }))); offerUndo('Removed from project', () => setProjects(before)); };
  // Pin or unpin a project: it joins or leaves Pinned in the Sidebar at once (SR-061: reversible, no confirmation).
  const togglePin = (id) => setProjects((ps) => ps.map((p) => (p.id === id ? { ...p, pinned: !p.pinned, pinNew: !p.pinned } : p)));
  const openProjects = () => { reset(); setSettingsPage(null); setProjectId(null); setChatId(null); setMessages([]); setRenaming(false); setPatient(null); setProjectsPage(true); setNavOpen(false); setViewKey((k) => k + 1); };
  const openPatients = (who = 'list') => { reset(); setSettingsPage(null); setProjectsPage(false); setProjectId(null); setChatId(null); setMessages([]); setPatient(who); setNavOpen(false); setViewKey((k) => k + 1); };
  const snapshot = () => projects;
  const chatRename = (c, v) => { patchProject(projectId, (p) => ({ ...p, chats: p.chats.map((x) => (x.id === c.id ? { ...x, title: v } : x)) })); setChats((cs) => cs.map((x) => (x.id === c.id ? { ...x, title: v } : x))); };
  const chatMove = (c, target) => { const before = snapshot(); setProjects((ps) => ps.map((p) => (p.id === projectId ? { ...p, chats: p.chats.filter((x) => x.id !== c.id) } : p.id === target.id ? { ...p, chats: [{ ...c, isNew: false }, ...p.chats] } : p))); offerUndo(`Moved to ${target.name}`, () => setProjects(before)); };
  const chatRemove = (c) => { const before = snapshot(); patchProject(projectId, (p) => ({ ...p, chats: p.chats.filter((x) => x.id !== c.id) })); offerUndo('Removed from project', () => setProjects(before)); };
  const chatDelete = (c) => { setProjects((ps) => ps.map((p) => ({ ...p, chats: p.chats.filter((x) => x.id !== c.id && x.title !== c.title) }))); if (currentChat && (c.id === currentChat.id || c.title === currentChat.title)) newChat(); setChats((cs) => cs.filter((x) => x.id !== c.id && x.title !== c.title)); setToast('chat-deleted'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 3000); };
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
  const openSettings = (pg = 'account') => { setProjectsPage(false); setPatient(null); setSettingsPage(pg); setProjectId(null); setNavOpen(false); setSourcesOpen(false); };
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

  // Offline (2.14): the browser's online state, or ?screen=offline. A stream that loses the connection stops where it
  // is, with a Banner and Try again (2.13); a message sent while offline is Not sent (2.15).
  const [offline, setOffline] = useState(() => !!start.offline || navigator.onLine === false);
  useEffect(() => { const on = () => setOffline(false); const off = () => setOffline(true); window.addEventListener('online', on); window.addEventListener('offline', off); return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); }; }, []);
  useEffect(() => { if (offline && isPending) { clearTimers(); patchLast((m) => ({ ...m, status: 'interrupted' })); } }, [offline]);
  // 2.18 History loading: an opened chat shows Skeleton rows for a moment before its messages.
  const [loadingHistory, setLoadingHistory] = useState(!!start.loadingHistory);
  const showToast = (id, ms = 3000) => { setToast(id); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast((t) => (t === id ? null : t)), ms); };

  // Plays the answer of a scenario: thinking, then streaming word by word, then done.
  // Thinking lasts one full run of the loading dots (Marcin, Nov 9, 2026), so the whole loader always plays once.
  // A failed answer turns into a Banner (subtle, danger) with Try again in place of the answer (2.11, Message: Response).
  const play = useCallback((id = 'fasting') => {
    clearTimers();
    const c = SCENARIOS[id];
    const think = THINK_MS();
    if (c.thinking[1]) later(() => patchLast((m) => ({ ...m, activityLabel: c.thinking[1] })), Math.round(think / 2));
    if (c.fail) { later(() => patchLast((m) => ({ ...m, status: 'failed' })), think); return; }
    if (c.rate) { later(() => { patchLast((m) => ({ ...m, status: 'rate-limited', steps: [] })); setPrompt(lastSent.current); }, 400); return; }
    const words = chunk(c.text);
    const end = think + 200 + words.length * WORD_MS;
    later(() => patchLast((m) => ({ ...m, status: 'streaming', activityLabel: c.writing })), think);
    words.forEach((w, i) => later(() => patchLast((m) => (m.status === 'streaming' ? { ...m, chunks: [...m.chunks, w] } : m)), think + 100 + i * WORD_MS));
    later(() => patchLast((m) => (m.status === 'streaming' ? { ...m, status: 'done', activityLabel: c.done(Math.round(end / 1000)) } : m)), end);
  }, []);

  const send = (raw) => {
    const files = attachments.filter((f) => !f.error); // a file that did not attach is not sent (2.17)
    const text = raw || (files.length ? 'Summarize this lipid panel and flag anything out of range.' : '');
    if (!text) return;
    const id = routeOf(text, files);
    lastSent.current = text;
    setToast(null);
    const pending = answerOf(id, 'thinking');
    setMessages((ms) => [...ms, ...files.map((f) => ({ role: 'user', file: f })), offline ? { role: 'user', text, failed: true } : { role: 'user', text }, ...(offline ? [] : [pending])]);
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
    if (!offline) play(id);
  };
  // 2.15 Try again on a message that was not sent: back online it goes, and the answer starts.
  const retrySend = (i) => {
    if (offline) return;
    const m = messages[i]; const id = routeOf(m.text);
    setMessages((ms) => [...ms.slice(0, i), { role: 'user', text: m.text }, ...ms.slice(i + 1), answerOf(id, 'thinking')]);
    lastSent.current = m.text; followLatest.current = true; forceLatest.current = true; play(id);
  };
  // 2.17 Try again on a file that did not upload: pending for a moment, then it attaches as a tile.
  const retryAttachment = (fid) => {
    setAttachments((a) => a.map((f) => (f.id === fid ? { ...f, retrying: true } : f)));
    setTimeout(() => setAttachments((a) => a.map((f) => (f.id === fid ? { id: 'lipids', name: f.name, kind: f.kind, size: f.size } : f))), 900);
  };
  // Try again: the answer is written again in the same place (the prototype then succeeds with the fasting answer).
  const retry = () => { patchLast((m) => ({ ...answerOf('fasting', 'thinking'), version: (m.version ?? 0) + 1 })); play('fasting'); };

  const stop = () => { clearTimers(); patchLast((m) => ({ ...m, status: 'stopped', activityLabel: 'Stopped', citation: null })); };

  // The new answer replaces the old one in place and enters again (Message: Response, Motion: new answer, Enter/Item).
  const regenerate = () => { const id = last?.scenario ?? 'fasting'; patchLast((m) => ({ ...answerOf(id, 'thinking'), version: (m.version ?? 0) + 1 })); play(id); };

  const reset = () => { clearTimers(); setSourcesOpen(false); setToast(null); setRecording(false); setTranscribing(false); setAttachments([]); };
  const openProject = (id) => { setProjectsPage(false); setPatient(null); reset(); setSettingsPage(null); setChatId(null); setMessages([]); setPrompt(''); setRenaming(false); setProjectId(id); setNavOpen(false); setViewKey((k) => k + 1); };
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
  const newChat = () => { setProjectsPage(false); setPatient(null); reset(); setProjectId(null); setSettingsPage(null); setChatId(null); setMessages([]); setPrompt(''); setNavOpen(false); setViewKey((k) => k + 1); };
  // A few chats in the Sidebar open the other states, so every Figma screen is a click away.
  const CHAT_STATES = { fasting: FASTING, labs: [...FILES, answerOf('files')], vitd: [...CODE, answerOf('code')], keto: [...IMAGE, answerOf('image')] };
  const historyTimer = useRef();
  const openChat = (id) => { setLoadingHistory(true); clearTimeout(historyTimer.current); historyTimer.current = setTimeout(() => setLoadingHistory(false), 700); setProjectsPage(false); setPatient(null); reset(); setProjectId(null); setSettingsPage(null); setChatId(id); setMessages(CHAT_STATES[id] ?? [{ role: 'user', text: chats.find((c) => c.id === id)?.title ?? '' }, doneAnswer()]); setNavOpen(false); setViewKey((k) => k + 1); };
  // Dictate: the recording row. The microphone pressed again, or send, stops and transcribes (send pending), then puts the
  // text in the field; it goes to the chat only with the next Send (Marcin, Nov 9, 2026).
  const SPOKEN = 'Does time-restricted eating lower blood pressure in stage 1 hypertension?';
  const TRANSCRIBE_MS = 900;
  const recordTranscribe = () => { setTranscribing(true); later(() => { setTranscribing(false); setRecording(false); setPrompt((p) => (p.trim() ? `${p.trim()} ${SPOKEN}` : SPOKEN)); }, TRANSCRIBE_MS); };
  const recordSend = recordTranscribe;
  const attach = () => setAttachments(SAMPLE_FILES);
  const toastTimer = useRef();
  const copiedCount = useRef(3);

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
    <Sidebar showProjects={showProjects} projects={projects} currentProject={settingsPage || projectsPage ? null : projectId} onOpenProject={openProject} onOpenProjects={openProjects} isProjectsPage={projectsPage && !settingsPage} onOpenPatients={() => openPatients()} isPatientsPage={!!patient && !settingsPage} chats={chats} currentChat={projectId || settingsPage || projectsPage || patient ? null : chatId} onNewChat={newChat} onOpenChat={openChat}
      inSheet={inSheet} collapseLabel={inSheet ? 'Close menu' : 'Collapse sidebar'}
      onCollapse={() => (inSheet ? setNavOpen(false) : setSidebarOpen(false))} onExpand={() => setSidebarOpen(true)} isExpanded={inSheet || sidebarOpen}
      settingsPage={settingsPage} onOpenSettings={() => openSettings()} onOpenSettingsPage={(pg) => { setSettingsPage(pg); setNavOpen(false); }} onBackToApp={backToApp} />
  );
  const showSidebar = wide; // from 1024 the Sidebar is always there: expanded or as the rail
  const field = (
    <PromptField value={prompt} onChange={setPrompt} onSubmit={send} onStop={stop} isPending={isPending}
      size={wide ? 'l' : 'm'} placeholder={wide ? undefined : 'Ask anything'} hints={messages.length === 0 && !chatId ? HINTS : undefined} model={model} onModelChange={setModel}
      webSearch={webSearch} onWebSearchChange={setWebSearch} autoFocus={false}
      attachments={attachments} onAttach={attach} onRemoveAttachment={(fid) => setAttachments((a) => a.filter((f) => f.id !== fid))} onRetryAttachment={retryAttachment}
      isRecording={recording} isTranscribing={transcribing} onRecord={() => setRecording(true)} onRecordCancel={() => setRecording(false)} onRecordSend={recordSend} onRecordTranscribe={recordTranscribe} />
  );

  // Below 1024 every page starts with the TopBar (RQ-038, SR-276); the page header under it keeps the page's actions.
  const topBar = !wide && <TopBar onMenu={() => setNavOpen(true)} onOpenSettings={() => openSettings()} />;

  return (
    <div className="srn-app">
    {offline && <BannerTop tone="warning" label="You’re offline" />}
    <div className={cx('srn-shell', showSidebar && 'has-sidebar', false && 'has-sources')}>
      {wide && <div className={cx('srn-sidebar-slot', 'motion-expand-width')} data-expanded={sidebarOpen || undefined}>{sidebar(false)}</div>}
      {settingsPage ? (
        <main className="srn-pane" aria-label="Settings">
          {topBar}
          <SettingsPage pageId={settingsPage} theme={theme} onThemeChange={changeTheme} onSaved={() => { setToast('saved'); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 2400); }} />
        </main>
      ) : patient ? (
        <main className="srn-pane" aria-label="Patients">
          {topBar}
          {patient === 'list'
            ? <PatientsPage key={`patients-${viewKey}`} onOpen={(id) => openPatients(id)} />
            : <PatientPage key={`patient-${patient}-${viewKey}`} id={patient} initialTab={start.tab} analysisState={start.analysis}
                field={<PromptField value={prompt} onChange={setPrompt} onSubmit={(text) => { setPatient(null); setViewKey((k) => k + 1); send(text); }} onStop={stop} isPending={false}
                  size={wide ? 'l' : 'm'} placeholder={`Ask about ${PATIENTS.find((x) => x.id === patient)?.name ?? 'this patient'}`} model={model} onModelChange={setModel}
                  webSearch={webSearch} onWebSearchChange={setWebSearch} attachments={attachments} onAttach={attach}
                  onRemoveAttachment={(fid) => setAttachments((a) => a.filter((f) => f.id !== fid))}
                  isRecording={recording} isTranscribing={transcribing} onRecord={() => setRecording(true)} onRecordCancel={() => setRecording(false)} onRecordSend={recordSend} onRecordTranscribe={recordTranscribe} />} />}
        </main>
      ) : projectsPage ? (
        <main className="srn-pane" aria-label="Projects">
          {topBar}
          <ProjectsPage key={`projects-${viewKey}`} projects={projects} isWide={wide} onMenu={() => setNavOpen(true)} onOpen={openProject} onNew={() => setNewProjectOpen(true)} onTogglePin={togglePin} onEdit={setEditId}
            onAskDelete={(id) => { setProjectId(id); setDeleteOpen(true); }} />
        </main>
      ) : project ? (
        <main className="srn-pane" aria-label="Project">
          {topBar}
          <ProjectPage project={project} renaming={renaming} setRenaming={setRenaming}
            onRename={(v) => patchProject(project.id, (p) => ({ ...p, name: v }))}
            onEditInstructions={() => setEditId(project.id)}
            onOpenChat={openProjectChat} otherProjects={projects.filter((p) => p.id !== project.id)}
            onChatRename={chatRename} onChatMove={chatMove} onChatRemove={chatRemove} onChatDelete={(c) => setChatToDelete(c)} onChatNewProject={newProjectFor}
            field={<PromptField value={prompt} onChange={setPrompt} onSubmit={startInProject} onStop={stop} isPending={false}
              size={wide ? 'l' : 'm'} placeholder="Start a chat in this project" model={model} onModelChange={setModel}
              webSearch={webSearch} onWebSearchChange={setWebSearch} attachments={attachments} onAttach={attach}
              onRemoveAttachment={(fid) => setAttachments((a) => a.filter((f) => f.id !== fid))}
              isRecording={recording} isTranscribing={transcribing} onRecord={() => setRecording(true)} onRecordCancel={() => setRecording(false)} onRecordSend={recordSend} onRecordTranscribe={recordTranscribe} />}
            menu={<ProjectMenu isPinned={project.pinned} onTogglePin={() => togglePin(project.id)} onEdit={() => setEditId(project.id)} onDelete={() => setDeleteOpen(true)} />} />
        </main>
      ) : (
      <main className="srn-pane" aria-label="Chat">
        {topBar}
        <header className={cx('srn-header', 'motion-scroll-lift')} data-scrolled={scrolled || undefined}>
          <ModelMenu model={model} onModelChange={setModel} />
          <span className="srn-header-spacer" />
          {currentChat ? (
            <ChatMenu chat={currentChat} label="Chat actions" size="s" projects={showProjects ? projects.filter((p) => p.id !== holder?.id) : null}
              onRename={() => setRenameChat(currentChat)} onMove={(p) => moveAnywhere(currentChat, p)}
              onRemove={showProjects && holder ? () => removeAnywhere(currentChat) : undefined} onDelete={() => setChatToDelete(currentChat)} onNewProject={() => newProjectFor(currentChat)} />
          ) : <ButtonIcon icon="more" label="More actions" />}
          {!wide && <ButtonIcon icon="plus" label="New chat" onPress={newChat} />}
        </header>

        {messages.length === 0 ? (
          <>
          {/* New chat as AI Copilot template 6.0 (Nov 12, 2026): the greeting with its line and the prompt starters centred,
              the starters in one row that wraps on narrow widths, without icons and without the AI mark (Marcin, Figma
              #66, #70, #71); the field waits at the bottom, where it stays once the chat starts, at every width. */}
          <section key={`start-${viewKey}`} className="srn-start motion-navigate-fade" aria-labelledby="start-title">
            <div className={cx('srn-column', 'srn-start-column', viewKey > 0 && 'motion-seen')}>
              <div className="srn-start-greeting motion-load-fade" style={{ '--i': 0 }}>
                <Heading level={1} id="start-title" className="text-subtitle-medium srn-start-title">How can I help you?</Heading>
                <p className="text-body-medium srn-start-lede">Ask a clinical question, or drop in a study or lab PDF. Every answer shows its&nbsp;sources.</p>
              </div>
              <div role="group" aria-label="Suggested prompts" className="srn-starters motion-load-fade" style={{ '--i': 1 }}>
                {/* Review lab results needs the document: it attaches the sample files and waits for the prompt (PromptField recipe). */}
                {STARTERS.map(([s]) => <Button key={s} variant="outlined" tone="secondary" size="s" onPress={() => (s === 'Review lab results' ? (attach(), setPrompt('Compare these two documents and flag any discrepancies')) : send(s))}>{s}</Button>)}
              </div>
            </div>
          </section>
          <footer className="srn-footer motion-load-fade" style={{ '--i': 2 }}>
            <div className="srn-column">{field}</div>
            <p className="text-caption-medium srn-text-secondary srn-disclaimer">Solve can make mistakes. Check the sources.</p>
          </footer>
          </>
        ) : (
          <>
            <section key={`thread-${viewKey}`} ref={threadRef} className="srn-thread motion-navigate-fade" aria-label="Conversation" aria-live="polite"
              onScroll={onThreadScroll}>
              <div className="srn-column srn-thread-column">
                {loadingHistory ? (
                  // 2.18 History loading: Skeleton rows in the shape of a message and an answer (Loop/Shimmer).
                  <div className="srn-history-skeleton" aria-busy="true" aria-label="Loading the chat">
                    <span className="srn-skeleton srn-skeleton--line motion-loop-shimmer" style={{ width: '40%', alignSelf: 'flex-end' }} />
                    <span className="srn-skeleton srn-skeleton--line motion-loop-shimmer" style={{ width: '55%' }} />
                    <span className="srn-skeleton srn-skeleton--line motion-loop-shimmer" />
                    <span className="srn-skeleton srn-skeleton--line motion-loop-shimmer" />
                    <span className="srn-skeleton srn-skeleton--line motion-loop-shimmer" style={{ width: '92%' }} />
                    <span className="srn-skeleton srn-skeleton--line motion-loop-shimmer" style={{ width: '70%' }} />
                  </div>
                ) : messages.map((m, i) => (m.role === 'user'
                  ? (m.file ? <FileMessage key={i} file={m.file} /> : <Message key={i} onEdit={editMessage} isFailed={m.failed} onRetry={() => retrySend(i)}>{m.text}</Message>)
                  : <MessageResponse key={`${i}-${m.version ?? 0}`} {...m} isLatest={i === messages.length - 1} onRegenerate={regenerate} onRetry={retry} onOpenSources={() => setSourcesOpen(true)}
                      onCopied={(n) => { if (n) { copiedCount.current = n; showToast('copied-sources'); } }} onFeedbackSent={() => showToast('feedback', 4000)} />))}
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
      {/* Sources: a Sheet position=end over the Scrim at every width, as template 6.12 (Nov 12, 2026). */}
      {false && roomy && (
        <div className="srn-sources-slot motion-expand-width" data-expanded={sourcesOpen || undefined} aria-hidden={!sourcesOpen || undefined} inert={!sourcesOpen ? '' : undefined}>
          <aside className="srn-sources-pane" aria-label="Sources"><SourcesPanel key={sourcesRun} onClose={() => setSourcesOpen(false)} /></aside>
        </div>
      )}
      {/* Below 1440: a Sheet position=end over the Scrim (Sources pattern: Sheet position=end). */}
      <ModalOverlay isOpen={sourcesOpen} onOpenChange={setSourcesOpen} isDismissable className="srn-scrim motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-sheet motion-enter-sheet motion-exit-sheet" data-motion-edge="end">
          <Dialog aria-label="Sources" className="srn-sheet-dialog"><SourcesPanel onClose={() => setSourcesOpen(false)} /></Dialog>
        </Modal>
      </ModalOverlay>
      {/* Errors as template 6.13: a solid Toast at the top of the page. A stopped answer (2.13) offers Try again; the
          rate limit (2.16) is a limit, not a failure, so it is neutral. */}
      <Toast isOpen={last?.status === 'failed'} tone="danger" icon="alert-circle" actionLabel="Try again" onAction={retry}>We couldn’t answer that</Toast>
      <Toast isOpen={last?.status === 'interrupted'} tone="danger" icon="alert-circle" actionLabel="Try again" onAction={regenerate}>The answer stopped</Toast>
      <Toast isOpen={last?.status === 'rate-limited'} tone="neutral" icon="alert-circle">Too many requests. Ask again in 2 minutes.</Toast>
      <Toast isOpen={toast === 'copied-sources'} tone="neutral">{`Copied with ${copiedCount.current} sources`}</Toast>
      <Toast isOpen={toast === 'feedback'} tone="neutral">Thanks. Your feedback goes to the Solve team.</Toast>
      <Toast isOpen={toast === 'saved'} tone="neutral">Changes saved</Toast>
      <Toast isOpen={toast === 'deleted'} tone="neutral" icon="delete">Project deleted</Toast>
      <Toast isOpen={toast === 'chat-deleted'} tone="neutral">Chat deleted</Toast>
      <Toast isOpen={!!undo} tone="neutral" actionLabel="Undo" onAction={() => { undo?.revert(); setUndo(null); }}>{undo?.text ?? undoText.current}</Toast>
      <ModalOverlay isOpen={!!renameChat} onOpenChange={(o) => { if (!o) setRenameChat(null); }} isDismissable className="srn-modal-overlay motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-modal srn-modal--s effect-elevation-overlay motion-enter-dialog motion-exit-dialog">
          <Dialog aria-label="Rename chat" className="srn-dialog-wrap">{({ close }) => <RenameChatDialog key={renameChat?.id} chat={renameChat} close={close} onSave={(v) => renameAnywhere(renameChat, v)} />}</Dialog>
        </Modal>
      </ModalOverlay>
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
    </div>
  );
}
