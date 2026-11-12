import React, { useEffect, useRef, useState } from 'react';
import { Button as AriaButton, Link, TextField, Input, Heading, MenuTrigger, Popover, Menu, MenuItem, Text } from 'react-aria-components';
import { Icon } from './Icon.jsx';
import { AVATAR } from '../assets/avatar.js';
import { ButtonIcon } from './ButtonIcon.jsx';
import { Button } from './Button.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Sample files the prototype attaches (2.4.a in Figma): an image and a PDF.
export const SAMPLE_FILES = [
  { id: 'scan', name: 'Lab scan.jpg', kind: 'image', size: 'JPG, 1.2 MB' },
  { id: 'lipids', name: 'Lipid panel results.pdf', kind: 'pdf', size: 'PDF, 487 KB' },
];

// Serenity GridListItem: File, type=tile: a 64 px tile in PromptField attachments=on (content=image or icon), with a
// remove control on hover and focus, always on touch. Enter/Item when it arrives.
export function FileTile({ file, onRemove }) {
  // Removing a tile plays Exit/Pop first; the parent drops it on animationend (a timeout backs it up).
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);
  const finish = () => { if (!done.current) { done.current = true; onRemove?.(); } };
  useEffect(() => { if (!leaving) return; const t = setTimeout(finish, 300); return () => clearTimeout(t); }, [leaving]);
  return (
    <li className={cx('srn-file-tile', 'motion-enter-pop', 'motion-exit-pop', leaving && 'is-exiting')} aria-label={file.name}
      onAnimationEnd={(e) => { if (leaving && e.target === e.currentTarget) finish(); }}>
      <span className={cx('srn-file-tile-art', file.kind === 'image' && 'is-image')} aria-hidden="true">
        {file.kind === 'image' ? <Icon name="image" className="srn-icon" /> : <span className="text-caption-strong-small">PDF</span>}
      </span>
      {onRemove && (
        <ButtonIcon icon="close" label={`Remove ${file.name}`} size="xxs" variant="solid" tone="secondary" className="srn-file-tile-remove" tooltip={false} onPress={() => setLeaving(true)} isDisabled={leaving} />
      )}
    </li>
  );
}

// Serenity Message, content=file, variant=subtle: the file the person sent, as a bubble with an icon box, name and size.
export function FileMessage({ file, index = 0 }) {
  return (
    <div className="srn-message-row motion-enter-item" style={{ '--i': index }}>
      <div className="srn-message srn-message--subtle srn-file-message">
        <span className="srn-file-message-icon" aria-hidden="true"><Icon name="file-text" className="srn-icon" /></span>
        <span className="srn-file-message-content">
          <span className="text-label-medium">{file.name}</span>
          <span className="text-caption-medium srn-text-secondary">{file.size}</span>
        </span>
      </div>
    </div>
  );
}

// The recording row of PromptField isRecording=on: cancel, a live waveform, the duration and send. Load/Fade in.
// Feedback/Value: each digit in a slot; a digit that changes leaves upward while the new one enters.
export function Digits({ text }) {
  const prev = useRef(text);
  const old = prev.current;
  useEffect(() => { prev.current = text; }, [text]);
  return (
    <span className="motion-feedback-value" aria-hidden="true">
      {text.split('').map((ch, i) => (
        <span key={i} data-motion-part="slot">
          {old[i] !== ch && old[i] !== undefined && <span key={`l${old[i]}${text}`} data-motion-part="leave">{old[i]}</span>}
          <span key={`e${ch}`} data-motion-part={old[i] !== ch ? 'enter' : undefined}>{ch}</span>
        </span>
      ))}
    </span>
  );
}

export function RecordingRow({ onCancel, onSend, onTranscribe, isPending }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { if (isPending) return; const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, [isPending]);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <div className="srn-recording motion-load-fade" role="group" aria-label="Recording" data-pending={isPending || undefined}>
      <ButtonIcon icon="close" label="Cancel recording" size="s" className="srn-rounded" onPress={onCancel} isDisabled={isPending} />
      {/* Waveform: bars Size/2 wide (Marcin, Nov 9, 2026; the component draws Size/4), Gap/2 apart, heights 4–20 as drawn in the component, as many as the row holds (the rest clips). */}
      <span className="srn-waveform" aria-hidden="true">{WAVE.map((h, i) => <span key={i} style={{ '--i': i, '--h': `${h}px` }} />)}</span>
      <span className="text-caption-strong-medium srn-recording-time" role="timer" aria-live="polite" aria-label={`Recording, ${seconds} seconds`}><Digits text={time} /></span>
      {/* The microphone stays in Trailing: a second press stops and puts the transcript in the field, to edit before sending. */}
      <ButtonIcon icon="mic" label="Stop and transcribe" size="s" className="srn-rounded srn-recording-mic" onPress={onTranscribe} isDisabled={isPending} />
      {/* While the recording is transcribed the send button is pending (Feedback/Pending: the arrow gives way to Loop/Spin). */}
      <ButtonIcon label={isPending ? 'Transcribing' : 'Transcribe'} size="s" variant="solid" tone="primary" className="srn-rounded" onPress={onSend} isPending={isPending}
        icon={<span className="motion-feedback-pending"><Icon name="arrow-up" data-motion-part="label" /><span className="srn-spinner srn-spinner--on-solid motion-loop-spin" data-motion-part="spinner" /></span>} />
    </div>
  );
}
const WAVE_PATTERN = [4,8,16,10,20,6,12,20,10,16,6,12,16,8,12,20,8,4,16,10,6,16,20,10,12,6,20,12,8,16,12,4,10,16,8,20,6,12,16,10,16,6,12,20,8,12,20,4];
const WAVE = Array.from({ length: 8 }, () => WAVE_PATTERN).flat(); // enough 1 px bars for the widest row; the rest wraps out of sight

// Serenity Banner, variant=subtle, orientation=horizontal, placement=inline: icon, title and description, one Link with a
// trailing arrow (size s). In Message: Response a failed answer is this Banner in place of the answer, tone=danger (2.11).
export function Banner({ tone = 'danger', icon = 'alert-circle', label, description, actionLabel, onAction }) {
  const id = React.useId();
  return (
    <section className={cx('srn-banner', `srn-banner--subtle-${tone}`, 'motion-enter-fade')} aria-labelledby={id} role={tone === 'danger' ? 'alert' : undefined}>
      <Icon name={icon} className="srn-icon srn-banner-icon" />
      <div className="srn-banner-text">
        <h3 id={id} className="text-label-medium srn-banner-label">{label}</h3>
        {description && <p className="text-body-small srn-banner-description">{description}</p>}
      </div>
      {actionLabel && (
        <Link href="#" onPress={onAction} className={({ isFocusVisible }) => cx('srn-banner-link', 'text-label-small', 'motion-feedback-hover', 'motion-feedback-nudge', isFocusVisible && 'effect-focus-neutral')}>
          {actionLabel}<Icon name="arrow-right" className="srn-icon srn-icon--xs" data-motion-part="nudge" />
        </Link>
      )}
    </section>
  );
}

// Syntax colours as the CodeBlock component draws them: keywords and names Text/Brand/Default, strings Text/Success, the
// rest Text/Primary; comments Text/Tertiary (our choice: the component shows none). Colour never carries meaning alone.
const PY_KEYWORDS = /^(import|from|as|def|return|if|elif|else|for|in|while|with|class|lambda|and|or|not|True|False|None|print|round)$/;
function highlight(code) {
  const re = /(#[^\n]*)|("""[\s\S]*?"""|f?'[^'\n]*'|f?"[^"\n]*")|([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()|([A-Za-z_][A-Za-z0-9_]*)/g;
  const out = []; let last = 0, m, k = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    if (m[1]) out.push(<span key={k++} className="srn-code-comment">{m[1]}</span>);
    else if (m[2]) out.push(<span key={k++} className="srn-code-string">{m[2]}</span>);
    else if (m[3]) out.push(<span key={k++} className="srn-code-keyword">{m[3]}</span>);
    else if (PY_KEYWORDS.test(m[4])) out.push(<span key={k++} className="srn-code-keyword">{m[4]}</span>);
    else out.push(m[4]);
    last = re.lastIndex;
  }
  out.push(code.slice(last));
  return out;
}

// Serenity CodeBlock: Surface/Sunken with Stroke/Subtle, a header with the language and Copy (Feedback/Icon copy-check),
// line numbers in Text/Tertiary and the code in Code/Medium; long lines scroll inside the block.
export function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const lines = code.split('\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch (e) { /* the prototype still confirms */ }
    setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <figure className="srn-codeblock motion-enter-fade">
      <figcaption className="srn-codeblock-header">
        <span className="text-caption-medium srn-text-tertiary">{language}</span>
        <ButtonIcon size="xs" label={copied ? 'Copied' : 'Copy code'} onPress={copy}
          icon={<span className={cx('motion-feedback-icon', copied && 'is-on')} data-motion-play={copied || undefined}><Icon name="copy" data-motion-part="off" /><Icon name="check" data-motion-part="on" /></span>} />
      </figcaption>
      <div className="srn-codeblock-body">
        <pre className="text-code-small srn-codeblock-lines" aria-hidden="true">{lines.map((_, i) => i + 1).join('\n')}</pre>
        <pre className="text-code-small srn-codeblock-code"><code>{highlight(code)}</code></pre>
      </div>
      <span className="srn-visually-hidden" role="status" aria-live="polite">{copied ? 'Copied' : ''}</span>
    </figure>
  );
}

// A figure in an answer: Skeleton: Image with a "Loading Figure 2…" caption while it loads (Loop/Shimmer), then the
// chart fades in (Enter/Fade). The chart is a drawing in Serenity colour tokens, standing in for the paper's figure.
export function AnswerFigure({ caption, loadingLabel, loadMs = 2400 }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), loadMs); return () => clearTimeout(t); }, [loadMs]);
  const weeks = [0, 2, 4, 6, 8, 10, 12];
  const tre = [142, 141, 139.5, 139, 138.4, 138, 137.6];
  const ctrl = [142, 141.8, 141.6, 141.7, 141.5, 141.6, 141.4];
  const x = (i) => 40 + i * 100, y = (v) => 20 + (143 - v) * 40;
  const path = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  if (!loaded) {
    return (
      <div className="srn-figure" aria-busy="true">
        <div className="srn-skeleton srn-skeleton--image motion-loop-shimmer" />
        <p className="text-caption-medium srn-text-secondary" role="status">{loadingLabel}</p>
      </div>
    );
  }
  return (
    <figure className="srn-figure motion-enter-fade">
      <svg viewBox="0 0 680 280" className="srn-chart" role="img" aria-label={caption}>
        {[138, 140, 142].map((v) => <line key={v} x1="40" x2="640" y1={y(v)} y2={y(v)} className="srn-chart-grid" />)}
        {[138, 140, 142].map((v) => <text key={v} x="32" y={y(v) + 4} textAnchor="end" className="srn-chart-label">{v}</text>)}
        {weeks.map((w, i) => <text key={w} x={x(i)} y="268" textAnchor="middle" className="srn-chart-label">{`Week ${w}`}</text>)}
        <path d={path(ctrl)} className="srn-chart-line srn-chart-line--muted" />
        <path d={path(tre)} className="srn-chart-line" />
      </svg>
      <figcaption className="text-caption-medium srn-text-secondary">{caption}</figcaption>
    </figure>
  );
}

// Serenity Toast at the top centre (SR-071), with one action. Enter/Toast in, Exit/Toast out.
export function Toast({ tone = 'danger', icon, children, actionLabel, onAction, onClose, isOpen }) {
  const [mounted, setMounted] = useState(isOpen);
  useEffect(() => { if (isOpen) setMounted(true); }, [isOpen]);
  if (!mounted) return null;
  return (
    <div className="srn-toast-region">
      <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('srn-toast', `srn-toast--${tone}`, 'effect-elevation-overlay', 'motion-enter-toast', 'motion-exit-toast')}
        data-exiting={!isOpen || undefined} onAnimationEnd={(e) => { if (!isOpen && e.target === e.currentTarget) setMounted(false); }}>
        {icon && <Icon name={icon} className="srn-icon srn-toast-icon" />}
        <span className="text-label-medium">{children}</span>
        {actionLabel && <Button variant="ghost" tone="secondary" size="xs" className="srn-on-solid" onPress={onAction}>{actionLabel}</Button>}
        {onClose && <ButtonIcon icon="close" label="Close" size="xs" className="srn-on-solid" tooltip={false} onPress={onClose} />}
      </div>
    </div>
  );
}

// The three sources of the fasting answer (2.7 in Figma).
export const SOURCES = [
  { site: 'example.org', citation: 'Miller et al., 2025', title: 'Time-restricted eating and blood pressure: a 12-week randomized trial', text: 'RCT, n = 116. Office SBP fell by 4 mmHg versus usual eating, mostly in participants who lost weight.', authors: 'Miller J, Brooks A. Hypertension Research. 2025',
    evidence: 'RCT · n = 116 · 12 weeks · 2025', doi: '10.5555/htr.2025.0116' }, // 10.5555 is the test DOI prefix: no real article
  { site: 'example.net', title: 'Intermittent fasting for hypertension: a Cochrane review', text: 'Systematic review of 6 RCTs, 2024. Small effects, low-certainty evidence, no clear benefit beyond weight loss.' },
  { site: 'example.com', title: 'Adjusting medication during intermittent fasting: a clinical review', text: 'Narrative review, 2023. Diuretics, insulin and sulfonylureas may need dose or timing changes.' },
];

// Serenity Sources panel: a header with the title and Close, the count, then GridListItem: Source rows.
export function SourcesPanel({ onClose }) {
  return (
    <div className="srn-sources">
      <div className="srn-sources-header">
        <Heading level={2} slot="title" className="text-subtitle-small">Sources</Heading>
        <ButtonIcon icon="close" label="Close sources" onPress={onClose} />
      </div>
      <p className="text-caption-medium srn-text-secondary">{SOURCES.length} sources</p>
      <ul className="srn-source-list" aria-label="Sources">
        {SOURCES.map((s, i) => (
          <li key={s.site} className="motion-enter-item" style={{ '--i': i }}>
            <Link href="#" onPress={() => {}} className={({ isFocusVisible }) => cx('srn-source', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
              <span className="srn-source-site text-caption-medium srn-text-secondary"><Icon name="globe" className="srn-icon srn-icon--xs" />{s.site}</span>
              <span className="text-label-medium">{s.title}</span>
              <span className="text-body-small srn-text-secondary">{s.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Popover: Source: the preview of a citation, on hover or keyboard focus of the chip (Enter/Slide from below), 8 px
// under the chip with left edges aligned (2.7.a). For a clinician it carries the study type, size, length and year,
// the citation, the DOI, then PubMed and Open source.
export function SourcePreview({ source }) {
  const link = (label) => (
    <Link href="#" onPress={() => {}} className={({ isFocusVisible }) => cx('srn-link', 'text-label-medium', 'motion-feedback-nudge', isFocusVisible && 'effect-focus-neutral')}>
      {label} <Icon name="arrow-right" className="srn-icon srn-icon--xs" data-motion-part="nudge" />
    </Link>
  );
  return (
    <div className="srn-source-preview">
      <span className="srn-source-preview-body">
        <span className="srn-source-preview-head">
          <span className="text-caption-medium srn-text-secondary">Source</span>
          <span className="text-label-strong-medium">{source.title}</span>
        </span>
        <span className="srn-source-preview-details">
          {source.evidence && <span className="text-caption-medium srn-text-secondary">{source.evidence}</span>}
          <span className="text-caption-medium srn-text-secondary">{source.authors}</span>
          {source.doi && <span className="text-caption-medium srn-text-secondary">doi:{source.doi}</span>}
        </span>
      </span>
      <span className="srn-source-links">{link('PubMed')}{link('Open source')}</span>
    </div>
  );
}

// Serenity GridListItem: File, type=row, isInvalid=on (2.17 File errors): a file that did not attach shows the file icon
// in Icon/Danger, its name, the error in Text/Danger (Upload failed; Over the 25 MB limit), Try again when retrying can
// help, and Remove. Rows stack, one per line, at every width.
export function FileErrorRow({ file, onRetry, onRemove }) {
  return (
    <li className="srn-file-row is-invalid motion-enter-item" aria-label={`${file.name}, ${file.error}`}>
      <span className="srn-file-row-icon" aria-hidden="true"><Icon name="file" className="srn-icon srn-icon--s" /></span>
      <span className="srn-file-row-text">
        <span className="text-label-medium srn-file-row-name">{file.name}</span>
        <span className="text-caption-medium srn-text-danger">{file.error}</span>
      </span>
      {file.canRetry && <Button variant="outlined" tone="secondary" size="xs" onPress={onRetry} isPending={file.retrying || undefined}>Try again</Button>}
      <ButtonIcon icon="close" label={`Remove ${file.name}`} size="xs" onPress={onRemove} />
    </li>
  );
}
export const FAILED_FILES = [
  { id: 'lipids-failed', name: 'Lipid panel results.pdf', kind: 'pdf', size: 'PDF, 487 KB', error: 'Upload failed', canRetry: true },
  { id: 'letter-big', name: 'Discharge letter.pdf', kind: 'pdf', size: 'PDF, 31 MB', error: 'Over the 25 MB limit' },
];

// The Share chat dialog (Sharing template, 1. Share): add people, people with access and their role, general access,
// then Copy link (outlined) and Done (solid, the one primary in the Dialog, SR-023).
const PEOPLE = [
  { name: 'Emily Carter (you)', email: 'emily.carter@example.com', initials: 'EC', photo: true, role: 'Owner' },
  { name: 'Jake Miller', email: 'jake@example.com', initials: 'JM', role: 'Can view' },
];
function RoleMenu({ value, onChange, label }) {
  return (
    <MenuTrigger>
      <AriaButton aria-label={label} className={({ isFocusVisible }) => cx('srn-button', 'srn-button--ghost', 'srn-tone--secondary', 'srn-size--xs', 'text-label-small', 'motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
        {value}<Icon name="chevron-down-small" className="srn-icon srn-icon--s" />
      </AriaButton>
      <Popover placement="bottom end" offset={4} className="srn-popover srn-popover--s effect-elevation-overlay motion-enter-pop motion-exit-pop">
        <Menu aria-label={label} selectionMode="single" selectedKeys={[value]} onAction={(k) => onChange(String(k))} className="srn-menu">
          {['Can view', 'Can edit', 'Remove access'].map((r) => (
            <MenuItem key={r} id={r} textValue={r} className={({ isFocused }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused')}>
              {({ isSelected }) => (<><Text slot="label" className="text-body-medium">{r}</Text><span className="motion-feedback-select" data-selected={isSelected || undefined}><Icon name="check" className="srn-icon" data-motion-part="mark" /></span></>)}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}
export function ShareDialog({ close, onCopyLink }) {
  const [roles, setRoles] = useState(() => Object.fromEntries(PEOPLE.map((p) => [p.email, p.role])));
  const [access, setAccess] = useState('Only people with access');
  return (
    <div className="srn-dialog">
      <div className="srn-dialog-header">
        <Heading level={2} slot="title" className="text-subtitle-small">Share chat</Heading>
        <ButtonIcon icon="close" label="Close" size="xs" className="srn-rounded" onPress={close} />
      </div>
      <TextField className="srn-field">
        <span className="text-label-strong-small">Add people</span>
        <Input placeholder="Name or email" className="srn-input text-body-medium" />
      </TextField>
      <section className="srn-dialog-section" aria-labelledby="share-people">
        <h3 id="share-people" className="text-label-strong-small">People with access</h3>
        <ul className="srn-people">
          {PEOPLE.map((p) => (
            <li key={p.email} className="srn-person">
              {p.photo ? <img className="srn-avatar srn-avatar--photo" src={AVATAR} alt="" /> : <span className="srn-avatar text-caption-strong-small" aria-hidden="true">{p.initials}</span>}
              <span className="srn-person-text"><span className="text-label-medium">{p.name}</span><span className="text-caption-medium srn-text-secondary">{p.email}</span></span>
              {p.role === 'Owner' ? <span className="text-label-small srn-text-secondary">Owner</span> : <RoleMenu label={`Access for ${p.name}`} value={roles[p.email]} onChange={(v) => setRoles((r) => ({ ...r, [p.email]: v }))} />}
            </li>
          ))}
        </ul>
      </section>
      <section className="srn-dialog-section" aria-labelledby="share-general">
        <h3 id="share-general" className="text-label-strong-small">General access</h3>
        <div className="srn-person">
          <span className="srn-access-icon" aria-hidden="true"><Icon name="lock" className="srn-icon" /></span>
          <span className="srn-person-text"><span className="text-label-medium">{access}</span><span className="text-caption-medium srn-text-secondary">{access === 'Only people with access' ? 'Only the people above can open this chat' : 'Anyone with the link can open this chat'}</span></span>
          <MenuTrigger>
            <AriaButton aria-label="General access" className={({ isFocusVisible }) => cx('srn-button-icon', 'srn-button--ghost', 'srn-tone--secondary', 'srn-size--xs', 'motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><Icon name="chevron-down" className="srn-icon" /></AriaButton>
            <Popover placement="bottom end" offset={4} className="srn-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
              <Menu aria-label="General access" selectionMode="single" selectedKeys={[access]} onAction={(k) => setAccess(String(k))} className="srn-menu">
                {['Only people with access', 'Anyone with the link'].map((r) => (
                  <MenuItem key={r} id={r} textValue={r} className={({ isFocused }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused')}>
                    {({ isSelected }) => (<><Text slot="label" className="text-body-medium">{r}</Text><span className="motion-feedback-select" data-selected={isSelected || undefined}><Icon name="check" className="srn-icon" data-motion-part="mark" /></span></>)}
                  </MenuItem>
                ))}
              </Menu>
            </Popover>
          </MenuTrigger>
        </div>
      </section>
      <div className="srn-dialog-footer">
        <Button variant="outlined" tone="secondary" size="s" onPress={onCopyLink}>Copy link</Button>
        <Button variant="solid" tone="primary" size="s" onPress={close}>Done</Button>
      </div>
    </div>
  );
}
