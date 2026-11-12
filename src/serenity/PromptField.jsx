import React, { useEffect, useRef, useState } from 'react';
import { TextField, TextArea, Label, ToggleButton, MenuTrigger, Popover, Menu, MenuItem, Button as AriaButton, Text } from 'react-aria-components';
import { Icon } from './Icon.jsx';
import { ButtonIcon, SrnTooltip } from './ButtonIcon.jsx';
import { FileTile, FileErrorRow, RecordingRow } from './Extras.jsx';
import { usePresence } from './usePresence.js';

const cx = (...a) => a.filter(Boolean).join(' ');

// The answer modes of AI Copilot template 6.5 (Nov 12, 2026): they replace the invented "Solve 1.0 / 1.5" models.
export const MODELS = [
  { id: 'standard', name: 'Standard', description: 'For most tasks' },
  { id: 'fast', name: 'Fast', description: 'Quick answers to short questions' },
  { id: 'deep', name: 'Deep', description: 'Thinks longer about hard questions' },
];

// The mode picker at the start of the chat header (template 6.0 to 6.5, PromptField model=off): a ghost Button,
// size s, with a trailing chevron, opening a Menu in a Popover under it (Enter/Pop, Exit/Pop).
export function ModelMenu({ model, onModelChange }) {
  const current = MODELS.find((m) => m.id === model) ?? MODELS[0];
  return (
    <MenuTrigger>
      <AriaButton aria-label={`Mode: ${current.name}`} className={({ isFocusVisible }) => cx('srn-button', 'srn-button--ghost', 'srn-tone--secondary', 'srn-size--s', 'srn-rounded', 'text-label-medium', 'motion-feedback-press', 'srn-model-trigger', isFocusVisible && 'effect-focus-neutral')}>
        <span className="motion-feedback-label"><span key={current.id} data-motion-part="enter">{current.name}</span></span>
        <Icon name="chevron-down-small" className="srn-icon motion-feedback-rotate" />
      </AriaButton>
      <Popover placement="bottom start" offset={8} className="srn-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
        <Menu
          aria-label="Mode"
          selectionMode="single"
          selectedKeys={[current.id]}
          onAction={(key) => onModelChange(String(key))}
          className="srn-menu"
        >
          {MODELS.map((m) => (
            <MenuItem key={m.id} id={m.id} textValue={m.name} className={({ isFocused, isFocusVisible }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused', isFocusVisible && 'effect-focus-inset-neutral')}>
              {({ isSelected }) => (
                <>
                  <span className="srn-menu-item-content">
                    <Text slot="label" className="text-body-medium">{m.name}</Text>
                    <Text slot="description" className="text-caption-medium srn-text-secondary">{m.description}</Text>
                  </span>
                  <span className="motion-feedback-select" data-selected={isSelected || undefined}>
                    <Icon name="check" className="srn-icon" data-motion-part="mark" />
                  </span>
                </>
              )}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// Serenity PromptField: the text area on top, the tool row below, the send button from focus or the first character.
// While an answer streams (isPending) send turns into Stop. Enter sends, Shift+Enter breaks the line, Esc stops.
// attachments=on shows GridListItem: File tiles above the text; isRecording=on swaps the tool row for the recording row.
// Rotating placeholder (as in Grok): each hint stays fully visible for HINT_HOLD_MS, then leaves upward, reaching
// opacity 0 at the top (Duration/Enter/L), and only then the next comes up from below from opacity 0 to 100
// (Duration/Enter/L, delayed by the exit). Marcin, Nov 11, 2026. It stops while the person types; screen readers get
// one stable label. Reduced motion: the hints fade out and in, in place.
const HINT_HOLD_MS = 3000;
const HINT_MOVE_MS = 800; // 2 × Duration/Enter/L: a slow drift; the fade itself is quick (keyframes)
const HINT_MS = HINT_HOLD_MS + HINT_MOVE_MS * 1.3; // the next starts once the old one has faded (30 %)
function RotatingPlaceholder({ hints, size }) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(null);
  useEffect(() => {
    const t = setInterval(() => setI((n) => { setPrev(n); return (n + 1) % hints.length; }), HINT_MS);
    return () => clearInterval(t);
  }, [hints.length]);
  return (
    <span className={cx('srn-prompt-hints', size === 'l' ? 'text-body-large' : 'text-body-medium')} aria-hidden="true">
      {prev !== null && <span key={`out-${prev}-${i}`} className="srn-prompt-hint" data-motion-part="leave">{hints[prev]}</span>}
      <span key={`in-${i}`} className="srn-prompt-hint" data-motion-part={prev === null ? undefined : 'enter'}>{hints[i]}</span>
    </span>
  );
}

export function PromptField({ value, onChange, onSubmit, onStop, isPending, size = 'l', placeholder = 'Ask anything, type @ to add context or / for commands', hints, model, onModelChange, webSearch, onWebSearchChange, autoFocus,
  attachments = [], onAttach, onRemoveAttachment, onRetryAttachment, isRecording, isTranscribing, onRecord, onRecordCancel, onRecordSend, onRecordTranscribe }) {
  const ref = useRef(null);
  // After a transcription the text lands in the field: focus it with the caret at the end, ready to edit or send.
  const wasRecording = useRef(isRecording);
  useEffect(() => {
    if (wasRecording.current && !isRecording && value && ref.current) {
      const t = ref.current; t.focus(); t.setSelectionRange(t.value.length, t.value.length); t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`;
    }
    wasRecording.current = isRecording;
  }, [isRecording, value]);
  const hasValue = value.trim().length > 0 || attachments.length > 0;
  const submit = () => { if (hasValue && !isPending) onSubmit(value.trim()); };
  // The send button pops in with the first character and pops out when the field empties (Enter/Pop, Exit/Pop).
  const [sendMounted, sendExiting, sendEnd] = usePresence(isPending || hasValue);
  // After a recording the tool row comes back with Enter/Fade (the recording row came in with Load/Fade).
  const [fromRecording, setFromRecording] = React.useState(false);
  useEffect(() => { if (isRecording) setFromRecording(true); }, [isRecording]);
  return (
    <form
      className={cx('srn-prompt', `srn-prompt--${size}`, 'effect-field-default', 'motion-feedback-hover')}
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      onKeyDown={(e) => { if (e.key === 'Escape' && isPending) { e.preventDefault(); onStop(); } else if (e.key === 'Escape' && isRecording && !isTranscribing) { e.preventDefault(); onRecordCancel?.(); } }}
    >
      {attachments.some((f) => f.error) && (
        <ul className="srn-prompt-file-rows" aria-label="Files that did not attach">
          {attachments.filter((f) => f.error).map((f) => <FileErrorRow key={f.id} file={f} onRetry={() => onRetryAttachment?.(f.id)} onRemove={() => onRemoveAttachment?.(f.id)} />)}
        </ul>
      )}
      {attachments.some((f) => !f.error) && (
        <ul className="srn-prompt-attachments" aria-label="Attached files">
          {attachments.filter((f) => !f.error).map((f) => <FileTile key={f.id} file={f} onRemove={() => onRemoveAttachment?.(f.id)} />)}
        </ul>
      )}
      <TextField aria-label={hints ? 'Ask anything' : 'Prompt'} value={value} onChange={onChange} className="srn-prompt-field" autoFocus={autoFocus}>
        {hints && !value && <RotatingPlaceholder hints={hints} size={size} />}
        <TextArea
          ref={ref}
          rows={1}
          placeholder={hints ? '' : placeholder}
          className={cx('srn-prompt-input', size === 'l' ? 'text-body-large' : 'text-body-medium')}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
          onInput={(e) => { const t = e.currentTarget; t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; }}
        />
      </TextField>
      {isRecording ? <RecordingRow onCancel={onRecordCancel} onSend={onRecordSend} onTranscribe={onRecordTranscribe} isPending={isTranscribing} /> : (
      <div className={cx('srn-prompt-actions', fromRecording && 'motion-enter-fade')}>
        <div className="srn-prompt-leading">
          <ButtonIcon icon="plus" label="Add files" onPress={onAttach} />
          <SrnTooltip label={webSearch ? 'Web search is on' : 'Search the web'}>
            <ToggleButton aria-label="Search the web" isSelected={webSearch} onChange={onWebSearchChange}
              className={({ isFocusVisible }) => cx('srn-button-icon', 'srn-toggle-icon', 'srn-button--ghost', 'srn-tone--secondary', 'srn-size--s', 'motion-feedback-press', 'motion-feedback-select', isFocusVisible && 'effect-focus-neutral')}>
              <Icon name="globe" />
            </ToggleButton>
          </SrnTooltip>
        </div>
        <div className="srn-prompt-trailing">
          <ButtonIcon icon="mic" label="Dictate" onPress={onRecord} isDisabled={isPending} />
          {/* One button: it pops in with the first character (Enter/Pop), and send turns into Stop while the answer
              streams (Feedback/Icon, Toggle kind: arrow-up-stop), so the button never jumps. */}
          {sendMounted && (
            <span className={cx('srn-send-slot', 'motion-exit-pop', sendExiting && 'is-exiting')} onAnimationEnd={sendEnd}>
            <ButtonIcon key="primary" label={isPending ? 'Stop' : 'Send'} variant="solid" tone="primary" className="motion-enter-pop"
              type={isPending ? 'button' : 'submit'} onPress={isPending ? onStop : undefined} isDisabled={sendExiting}
              icon={
                <span className={cx('motion-feedback-icon', isPending && 'is-on')} data-motion-play={isPending || undefined}>
                  <Icon name="arrow-up" data-motion-part="off" />
                  <Icon name="stop" data-motion-part="on" />
                </span>
              } />
            </span>
          )}
        </div>
      </div>
      )}
    </form>
  );
}
