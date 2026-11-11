import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Disclosure, DisclosurePanel, Heading, Button as AriaButton, Toolbar, Link } from 'react-aria-components';
import { Icon } from './Icon.jsx';
import { ButtonIcon, ToggleButtonIcon } from './ButtonIcon.jsx';
import loaderDots from '../assets/loader-dots.svg?raw';
import { usePresence } from './usePresence.js';
import { CodeBlock, AnswerFigure, SourcePreview, SOURCES, Banner } from './Extras.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Serenity Message, content=text, variant=subtle: the person's message, right-aligned (Enter/Item when it arrives).
// Under it a Toolbar: Message with the person's own actions, Copy and Edit (rating and Regenerate are for answers only):
// on desktop it fades in on hover and focus within (Enter/Fade, kept in the tab order), on touch it is always shown.
export function Message({ children, index = 0, onEdit }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const text = typeof children === 'string' ? children : '';
  const copy = async () => { try { await navigator.clipboard.writeText(text); } catch (e) { /* the prototype still confirms */ } setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2000); };
  return (
    <div className="srn-message-row srn-message-row--person motion-enter-item" style={{ '--i': index }}>
      <div className="srn-message srn-message--subtle text-body-large">{children}</div>
      {text && (
        <Toolbar aria-label="Message actions" className="srn-toolbar-message srn-toolbar-person">
          <ButtonIcon label={copied ? 'Copied' : 'Copy'} size="xs" onPress={copy}
            icon={<span className={cx('motion-feedback-icon', copied && 'is-on')} data-motion-play={copied || undefined}><Icon name="copy" data-motion-part="off" /><Icon name="check" data-motion-part="on" /></span>} />
          {onEdit && <ButtonIcon icon="edit" label="Edit" size="xs" onPress={() => onEdit(text)} />}
          <span className="srn-visually-hidden" role="status" aria-live="polite">{copied ? 'Copied' : ''}</span>
        </Toolbar>
      )}
    </div>
  );
}

// Serenity Link: Citation: a source chip inside an answer. A press opens the Sources panel; hover or keyboard focus shows
// the source in Popover: Source under the chip (Enter/Slide), which stays while the pointer is on it.
export function LinkCitation({ children, onPress, preview }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const timer = useRef();
  const wrap = useRef(null);
  const card = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The card floats over the page (a Popover), under the chip, or above it when the space below runs out.
  useLayoutEffect(() => {
    if (!open || !wrap.current || !card.current) return;
    // measured once per opening; the leaving card keeps its place
    const r = wrap.current.getBoundingClientRect(), c = card.current.getBoundingClientRect();
    const below = r.bottom + 8 + c.height <= window.innerHeight - 8;
    setPos({ top: below ? r.bottom + 8 : r.top - 8 - c.height, left: Math.max(16, Math.min(r.left, window.innerWidth - c.width - 16)), placement: below ? 'bottom' : 'top' });
  }, [open]);
  const pressed = useRef(false); // after a press the preview waits until the pointer leaves the chip
  // The card leaves with Exit/Slide back toward the chip (it came in with Enter/Slide).
  const [cardMounted, cardExiting, cardEnd] = usePresence(open, 200);
  const show = () => { if (pressed.current) return; clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), 300); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 150); };
  const chip = (
    <Link href="#" onPress={() => { pressed.current = true; clearTimeout(timer.current); setOpen(false); onPress?.(); }} aria-haspopup={onPress ? 'dialog' : undefined}
      className={({ isFocusVisible }) => cx('srn-citation', 'text-caption-medium', 'motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
      <Icon name="file-text" className="srn-icon srn-icon--xs" />
      {children}
    </Link>
  );
  if (!preview) return chip;
  return (
    <span ref={wrap} className="srn-citation-wrap" onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(); }} onPointerLeave={() => { pressed.current = false; hide(); }}
      onFocus={(e) => { try { if (e.target.matches(':focus-visible')) setOpen(true); } catch (_) {} }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hide(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
      {chip}
      {cardMounted && createPortal(
        <span ref={card} className={cx('srn-source-card', 'effect-elevation-overlay', 'motion-enter-slide', 'motion-exit-slide', cardExiting && 'is-exiting')} data-placement={pos?.placement ?? 'bottom'} onAnimationEnd={cardEnd}
          style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
          onPointerEnter={() => { clearTimeout(timer.current); if (cardExiting) setOpen(true); }} onPointerLeave={hide}>{preview}</span>, document.body)}
    </span>
  );
}

// A label that cross-fades when its word changes (Feedback/Label).
function ChangingLabel({ text, className }) {
  return (
    <span className={cx('motion-feedback-label', className)}>
      <span key={text} data-motion-part="enter">{text}</span>
    </span>
  );
}

// The loading dots while the model works (Marcin's loader, loader-kropki-v1, its CSS scoped to .srn-loader-dots). When the model finishes the dots leave
// with Exit/Pop (opacity, scale to Scale/Pop) while their space closes like Expand/Width, so the summary slides left
// and lines up with the answer below. An answer that is already done shows no dots and no animation.
// Under reduced motion the static dots-triangle stands in for the loader and leaves with a fade only.
// The loading dots on their own, also used inside Scroll to latest while the model works.
export function LoaderDots() {
  return (
    <>
      <span className="srn-loader-dots" dangerouslySetInnerHTML={{ __html: loaderDots }} />
      <Icon name="dots-triangle" className="srn-icon srn-icon--s srn-loader-rest" />
    </>
  );
}

function ActivityLead({ isWorking }) {
  const [mounted, setMounted] = useState(isWorking);
  useEffect(() => { if (isWorking) setMounted(true); }, [isWorking]);
  return (
    <span className="srn-activity-lead" data-leaving={!isWorking || undefined} aria-hidden="true"
      onTransitionEnd={(e) => { if (!isWorking && e.target === e.currentTarget) setMounted(false); }}>
      {/* inline SVG, so the loader starts from its first frame every time the model starts thinking */}
      {mounted && <LoaderDots />}
    </span>
  );
}

// Serenity Disclosure: Activity: the model's reasoning and tool use above the answer, collapsed by default.
// While pending the loading dots play and the label shimmers (Loop/Shimmer); the chevron turns 90° (Feedback/Rotate).
export function DisclosureActivity({ label, steps, isPending, isThinking = isPending }) {
  return (
    <Disclosure className="srn-activity">
      {({ isExpanded }) => (
        <>
          <Heading level={3} className="srn-activity-heading">
            <AriaButton slot="trigger" className={({ isFocusVisible }) => cx('srn-activity-trigger', 'text-body-medium', 'motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
              <ActivityLead isWorking={isThinking} />
              <ChangingLabel text={label} className={cx('srn-activity-label', isPending && 'motion-loop-shimmer')} />
              <Icon name="chevron-down-small" className="srn-icon srn-icon--s srn-activity-chevron" data-expanded={isExpanded || undefined} />
            </AriaButton>
          </Heading>
          <DisclosurePanel className="srn-activity-panel motion-expand-height">
            <ol className="srn-activity-steps">
              {steps.map((s, i) => (
                <li key={i} className="srn-activity-step motion-enter-item" style={{ '--i': i }}>
                  <span className="srn-activity-row text-body-medium">
                    <Icon name={s.icon} className="srn-icon srn-icon--s" />
                    {s.text}
                  </span>
                  {s.sources?.length > 0 && (
                    <span className="srn-activity-sources">{s.sources.map((c) => <LinkCitation key={c}>{c}</LinkCitation>)}</span>
                  )}
                </li>
              ))}
            </ol>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}

// Serenity Toolbar: Message: copy, good response, bad response, regenerate, read aloud.
export function ToolbarMessage({ text, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(null);
  const [reading, setReading] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch (e) { /* the prototype still confirms */ }
    setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Toolbar aria-label="Message actions" className="srn-toolbar-message motion-enter-fade">
      <ButtonIcon
        label={copied ? 'Copied' : 'Copy'}
        size="xs"
        onPress={copy}
        icon={
          <span className={cx('motion-feedback-icon', copied && 'is-on')} data-motion-play={copied || undefined}>
            <Icon name="copy" data-motion-part="off" />
            <Icon name="check" data-motion-part="on" />
          </span>
        }
      />
      {rating !== 'bad' && <ToggleButtonIcon icon="thumbs-up" iconOn="thumbs-up-filled" label="Good response" isSelected={rating === 'good'} onChange={(on) => setRating(on ? 'good' : null)} />}
      {rating !== 'good' && <ToggleButtonIcon icon="thumbs-down" iconOn="thumbs-down-filled" label="Bad response" isSelected={rating === 'bad'} onChange={(on) => setRating(on ? 'bad' : null)} />}
      <ButtonIcon icon="refresh-ai" label="Regenerate" size="xs" onPress={onRegenerate} />
      <ToggleButtonIcon icon="sound-high" label="Read aloud" isSelected={reading} onChange={setReading} />
      <span className="srn-visually-hidden" role="status" aria-live="polite">{copied ? 'Copied' : ''}</span>
    </Toolbar>
  );
}

// Serenity Message: Response: the answer with no bubble. isPending streams with the caret (Enter/Stream).
export function MessageResponse({ status, activityLabel, steps, heading, chunks, citation, onRegenerate, onRetry, onOpenSources, code, outro, figure, index = 0, isLatest = true }) {
  const isPending = status === 'thinking' || status === 'streaming';
  // A failed answer: a Banner subtle, tone=danger, in place of the answer, with no Activity and no toolbar (2.11).
  if (status === 'failed') {
    return (
      <article className={cx('srn-response', isLatest && 'is-latest')} style={{ '--i': index }} aria-label="Answer">
        <div className="srn-response-slot">
          <Banner tone="danger" label="We couldn’t answer that" description="Something went wrong while Solve was answering." actionLabel="Try again" onAction={onRetry ?? onRegenerate} />
        </div>
      </article>
    );
  }
  const text = chunks.join('');
  return (
    <article className={cx('srn-response', 'motion-enter-item', isLatest && 'is-latest')} style={{ '--i': index }} aria-busy={isPending || undefined} aria-label="Answer">
      <DisclosureActivity label={activityLabel} steps={steps} isPending={isPending} isThinking={isPending} />
      {(status !== 'thinking' || chunks.length > 0) && (
        <div className="srn-response-slot motion-enter-stream" aria-busy={status === 'streaming' || undefined}>
          {heading && chunks.length > 0 && <h2 className="text-subtitle-small srn-response-heading motion-enter-fade">{heading}</h2>}
          <p className="text-body-large srn-response-text">
            {chunks.map((c, i) => <span key={i} data-motion-part="chunk">{c}</span>)}
            <span className="srn-caret" data-motion-part="caret" aria-hidden="true" />
          </p>
          {status === 'done' && figure && <AnswerFigure caption={figure.caption} loadingLabel={figure.loading} />}
          {status === 'done' && code && <CodeBlock language={code.language} code={code.code} />}
          {status === 'done' && outro && <p className="text-body-large srn-response-text srn-response-text--outro motion-enter-fade">{outro}</p>}
          {citation && !isPending && (
            <div className="srn-response-citations motion-enter-fade">
              <LinkCitation onPress={citation === SOURCES[0].citation ? onOpenSources : undefined}
                preview={citation === SOURCES[0].citation ? <SourcePreview source={SOURCES[0]} /> : null}>{citation}</LinkCitation>
            </div>
          )}
          {status === 'stopped' && <p className="text-caption-medium srn-text-secondary motion-enter-fade">You stopped this answer.</p>}
        </div>
      )}
      {/* Under older answers the toolbar appears on hover and focus within (Enter/Fade); always on touch. */}
      {!isPending && <ToolbarMessage text={`${heading ? heading + '\n\n' : ''}${text}${code ? '\n\n' + code.code : ''}${outro ? '\n\n' + outro : ''}`} onRegenerate={onRegenerate} />}
    </article>
  );
}
