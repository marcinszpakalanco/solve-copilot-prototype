import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ModalOverlay, Modal, Dialog, Heading } from 'react-aria-components';
import { Sidebar } from './serenity/Sidebar.jsx';
import { PromptField } from './serenity/PromptField.jsx';
import { Message, MessageResponse, LoaderDots } from './serenity/Message.jsx';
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

const PROJECTS = ['Cardiology research', 'Nutrition claims', 'Clinic onboarding'];
const INITIAL_CHATS = [
  { id: 'fasting', title: 'Fasting and blood pressure' },
  { id: 'vitd', title: 'Vitamin D dosage claims' },
  { id: 'tiktok', title: 'TikTok sleep hack check' },
  { id: 'statins', title: 'Statins and memory' },
  { id: 'labs', title: 'Lab report summary' },
  { id: 'keto', title: 'Keto and cholesterol' },
];
const STARTERS = ['Research a topic', 'Check a claim', 'Analyze a document', 'Check a video'];

// The scripted answer the prototype plays for any prompt.
const ANSWER = {
  heading: 'A small drop, mostly from weight loss',
  // Long on purpose: it streams for about half a minute, so the thread can be scrolled while the model works.
  text: 'In trials of 8 to 12 weeks, time-restricted eating lowered systolic blood pressure by about 3 to 5 mmHg. Most of the effect came from weight loss, so people who kept their weight saw little change. Ask your doctor before you fast if you take blood pressure medicine.\n\nWhat the trials tested. Most studies compared an eating window of 8 to 10 hours a day with eating as usual. A few tested alternate-day fasting, where people eat very little every second day. The groups were small, usually 20 to 140 adults, and most people taking part had overweight or obesity. Only two trials ran longer than six months, so we know little about what happens after a year.\n\nHow big the effect is. A drop of 3 to 5 mmHg in systolic pressure is modest, about what you would expect from losing 4 to 6 kg in any other way. It is smaller than the effect of most blood pressure medicines, which lower systolic pressure by roughly 8 to 10 mmHg each. Diastolic pressure fell less, by about 1 to 3 mmHg, and in three of the six trials the change was too small to tell apart from chance.\n\nWhy weight matters. When the researchers adjusted for weight loss, most of the difference between the groups disappeared. In the one trial that kept calories the same in both groups, blood pressure fell by about the same amount whether people ate in a short window or across the whole day. That suggests the timing itself does little, and eating less does most of the work.\n\nWho might benefit more. People who start with higher blood pressure tend to see larger drops, which is common to most lifestyle changes. Two small trials in people with type 2 diabetes reported drops of 6 to 9 mmHg, but both also reported more weight loss. There is not enough evidence yet for older adults over 70, for pregnant people or for anyone with a history of eating disorders, and fasting is generally not advised for them without medical supervision.\n\nSafety. Side effects in the trials were mild: hunger, headaches and tiredness in the first two weeks, which usually faded. The bigger risk is for people on medicines. Diuretics and some other blood pressure drugs can cause dizziness or low blood pressure when you eat and drink less, and insulin or sulfonylureas can cause low blood sugar. A doctor may need to change the dose or the timing before you start.\n\nHow strong the evidence is. The Cochrane review from 2024 rated the certainty as low. The trials were short, small and often not blinded, and one of the six had no proper control group, so I left it out of the numbers above. Newer, larger trials are running in Europe and the United States and should report in the next two years.\n\nWhat this means for you. If you want to try time-restricted eating, it seems safe for most healthy adults and may help you eat a little less. Expect a small change in blood pressure, mostly through weight loss. If your blood pressure is high, the approaches with the strongest evidence are still a lower salt intake, regular activity, less alcohol and, when your doctor advises it, medicine. Measure your blood pressure at home for a few weeks before and after, at the same time of day, so you can see whether it changes for you.',
  citation: 'Lee et al., 2025',
  steps: [
    { icon: 'search-ai', text: 'Searched PubMed and Cochrane for trials of time-restricted eating and blood pressure.', sources: ['PubMed'] },
    { icon: 'file-text', text: 'Read 6 trials from 2019 to 2025 and checked how each measured blood pressure.', sources: ['Lee et al., 2025', 'Cochrane review, 2024'] },
    { icon: 'chart-bar', text: 'Compared the trials and flagged one with no control group.', sources: [] },
  ],
};
const chunk = (t) => t.match(/\S+\s*/g) ?? [];

const doneAnswer = () => ({ role: 'assistant', status: 'done', activityLabel: 'Checked 6 sources in 14 s', heading: ANSWER.heading, chunks: chunk(ANSWER.text), citation: ANSWER.citation, steps: ANSWER.steps });
const FASTING = [{ role: 'user', text: 'Does intermittent fasting lower blood pressure?' }, doneAnswer()];

// The screen map: every state is reachable by a control or by ?screen=<id>.
const SCREENS = {
  new: { chat: null, messages: [] },
  answered: { chat: 'fasting', messages: FASTING },
  thinking: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'thinking', activityLabel: 'Searching 3 medical databases', chunks: [] }], hold: true },
  streaming: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'streaming', activityLabel: 'Reading 6 trials', chunks: chunk(ANSWER.text).slice(0, 14) }], hold: true },
  stopped: { chat: 'fasting', messages: [FASTING[0], { ...doneAnswer(), status: 'stopped', activityLabel: 'Stopped', chunks: chunk(ANSWER.text).slice(0, 14), citation: null }] },
  nav: { chat: null, messages: [], nav: true },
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
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('solve-1.5');
  const [webSearch, setWebSearch] = useState(false); // off by default (Marcin, Nov 9, 2026)
  const [sidebarOpen, setSidebarOpen] = useState(true);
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

  // Plays the answer: thinking, then streaming word by word, then done.
  // Thinking lasts one full run of the loading dots (Marcin, Nov 9, 2026), so the whole loader always plays once.
  const play = useCallback(() => {
    clearTimers();
    const words = chunk(ANSWER.text);
    const think = THINK_MS();
    const end = think + 200 + words.length * WORD_MS;
    later(() => patchLast((m) => ({ ...m, activityLabel: 'Reading 6 trials' })), Math.round(think / 2));
    later(() => patchLast((m) => ({ ...m, status: 'streaming', activityLabel: 'Writing the answer' })), think);
    words.forEach((w, i) => later(() => patchLast((m) => (m.status === 'streaming' ? { ...m, chunks: [...m.chunks, w] } : m)), think + 100 + i * WORD_MS));
    later(() => patchLast((m) => (m.status === 'streaming' ? { ...m, status: 'done', activityLabel: `Checked 6 sources in ${Math.round(end / 1000)} s` } : m)), end);
  }, []);

  const send = (text) => {
    const pending = { role: 'assistant', status: 'thinking', activityLabel: 'Searching 3 medical databases', heading: ANSWER.heading, chunks: [], citation: ANSWER.citation, steps: ANSWER.steps };
    setMessages((ms) => [...ms, { role: 'user', text }, pending]);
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
    play();
  };

  const stop = () => { clearTimers(); patchLast((m) => ({ ...m, status: 'stopped', activityLabel: 'Stopped', citation: null })); };

  // The new answer replaces the old one in place and enters again (Message: Response, Motion: new answer, Enter/Item).
  const regenerate = () => { patchLast((m) => ({ ...m, version: (m.version ?? 0) + 1, status: 'thinking', activityLabel: 'Searching 3 medical databases', chunks: [], citation: ANSWER.citation })); play(); };

  const newChat = () => { clearTimers(); setChatId(null); setMessages([]); setPrompt(''); setNavOpen(false); setViewKey((k) => k + 1); };
  const openChat = (id) => { clearTimers(); setChatId(id); setMessages(id === 'fasting' ? FASTING : [{ role: 'user', text: chats.find((c) => c.id === id)?.title ?? '' }, doneAnswer()]); setNavOpen(false); setViewKey((k) => k + 1); };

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
    <Sidebar projects={PROJECTS} chats={chats} currentChat={chatId} onNewChat={newChat} onOpenChat={openChat}
      inSheet={inSheet} collapseLabel={inSheet ? 'Close menu' : 'Close sidebar'}
      onCollapse={() => (inSheet ? setNavOpen(false) : setSidebarOpen(false))} />
  );
  const showSidebar = wide && sidebarOpen;
  const field = (
    <PromptField value={prompt} onChange={setPrompt} onSubmit={send} onStop={stop} isPending={isPending}
      size={wide ? 'l' : 'm'} placeholder={wide ? undefined : 'Ask anything'} model={model} onModelChange={setModel}
      webSearch={webSearch} onWebSearchChange={setWebSearch} autoFocus={wide && messages.length === 0} />
  );

  return (
    <div className={cx('srn-shell', showSidebar && 'has-sidebar')}>
      {wide && <div className={cx('srn-sidebar-slot', 'motion-expand-width')} data-expanded={sidebarOpen || undefined} aria-hidden={!sidebarOpen || undefined} inert={!sidebarOpen ? '' : undefined}>{sidebar(false)}</div>}
      <main className="srn-pane" aria-label="Chat">
        <header className={cx('srn-header', 'motion-scroll-lift')} data-scrolled={scrolled || undefined}>
          {(!wide || !sidebarOpen) && (
            <div className="srn-header-start motion-enter-fade">
              <ButtonIcon icon={wide ? 'sidebar' : 'menu'} label={wide ? 'Open sidebar' : 'Open menu'} onPress={() => (wide ? setSidebarOpen(true) : setNavOpen(true))} />
              {wide && <ButtonIcon icon="edit" label="New chat" onPress={newChat} />}
            </div>
          )}
          <span className="srn-header-spacer" />
          {messages.length > 0 && <ButtonIcon icon="share" label="Share chat" />}
          <ButtonIcon icon="more" label="More actions" />
          {!wide && <ButtonIcon icon="edit" label="New chat" onPress={newChat} />}
        </header>

        {messages.length === 0 ? (
          <section key={`start-${viewKey}`} className="srn-start motion-navigate-fade" aria-labelledby="start-title">
            {/* First render only: the greeting, the field and the starters arrive in turn (Load/Fade); a new chat later
                changes the view with Navigate/Fade. */}
            <div className={cx('srn-column', 'srn-start-column', viewKey > 0 && 'motion-seen')}>
              <Heading level={1} id="start-title" className="text-subtitle-large srn-start-title motion-load-fade" style={{ '--i': 0 }}>How can I help you?</Heading>
              <div className="srn-start-field motion-load-fade" style={{ '--i': 1 }}>{field}</div>
              <div role="group" aria-label="Suggested prompts" className="srn-starters motion-load-fade" style={{ '--i': 2 }}>
                {STARTERS.map((s) => <Button key={s} variant="outlined" tone="secondary" size="s" onPress={() => send(s)}>{s}</Button>)}
              </div>
            </div>
          </section>
        ) : (
          <>
            <section key={`thread-${viewKey}`} ref={threadRef} className="srn-thread motion-navigate-fade" aria-label="Conversation" aria-live="polite"
              onScroll={onThreadScroll}>
              <div className="srn-column srn-thread-column">
                {messages.map((m, i) => (m.role === 'user'
                  ? <Message key={i}>{m.text}</Message>
                  : <MessageResponse key={`${i}-${m.version ?? 0}`} {...m} isLatest={i === messages.length - 1} onRegenerate={regenerate} />))}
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

      {/* Below 1024 the Sidebar opens as a Sheet position=start over a modal Scrim (Enter/Sheet, Enter/Scrim). */}
      <ModalOverlay isOpen={!wide && navOpen} onOpenChange={setNavOpen} isDismissable className="srn-scrim motion-enter-scrim motion-exit-scrim">
        <Modal className="srn-sheet motion-enter-sheet motion-exit-sheet" data-motion-edge="start">
          <Dialog aria-label="Chats and projects" className="srn-sheet-dialog">{sidebar(true)}</Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
