import React, { useEffect, useRef, useState } from 'react';
import { Heading, TextField, TextArea, Label, Input, Link, MenuTrigger, Popover, Menu, MenuItem, Text } from 'react-aria-components';
import { Icon } from './Icon.jsx';
import { ButtonIcon } from './ButtonIcon.jsx';
import { Button } from './Button.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

export const INITIAL_PROJECTS = [
  { id: 'cardio', name: 'Cardiology research', instructions: '', chats: [
    { id: 'statins', title: 'Statins and memory', when: 'Today' },
    { id: 'p-beta', title: 'Beta blockers after a heart attack', when: 'Yesterday' },
    { id: 'p-afib', title: 'Caffeine and atrial fibrillation', when: '3 days ago' },
    { id: 'p-chol', title: 'Cholesterol targets for over-70s', when: 'Last week' },
  ] },
  { id: 'nutrition', name: 'Nutrition claims', instructions: '', chats: [] },
  { id: 'clinic', name: 'Clinic onboarding', instructions: '', chats: [] },
];

// Project menu (Figma 4.3): the header More button opens a Menu in a Popover (Enter/Pop, Exit/Pop): Rename, Delete.
function ProjectMenu({ onRename, onDelete }) {
  return (
    <MenuTrigger>
      <ButtonIcon icon="more" label="Project actions" />
      <Popover placement="bottom end" offset={8} className="srn-popover srn-project-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
        <Menu aria-label="Project actions" onAction={(k) => (k === 'rename' ? onRename() : onDelete())} className="srn-menu">
          {[['rename', 'Rename project'], ['delete', 'Delete project']].map(([id, label]) => (
            <MenuItem key={id} id={id} textValue={label} className={({ isFocused, isFocusVisible }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused', isFocusVisible && 'effect-focus-inset-neutral')}>
              <Text slot="label" className="text-body-medium srn-menu-item-content">{label}</Text>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// The project name: a heading, or a field while it is renamed (Enter or leaving saves, Esc cancels; SR-061 acts at once).
function ProjectTitle({ name, isEditing, onSave, onCancel }) {
  const [value, setValue] = useState(name);
  const ref = useRef(null);
  useEffect(() => { if (isEditing) { setValue(name); requestAnimationFrame(() => { ref.current?.focus(); ref.current?.select(); }); } }, [isEditing]);
  if (!isEditing) return <Heading level={1} id="project-title" className="text-subtitle-large srn-project-title"><span className="motion-feedback-label"><span key={name} data-motion-part="enter">{name}</span></span></Heading>;
  const save = () => { const v = value.trim(); if (v && v !== name) onSave(v); else onCancel(); };
  return (
    <TextField aria-label="Project name" value={value} onChange={setValue} className="srn-project-title-field motion-enter-fade">
      <Input ref={ref} className="srn-project-title-input text-subtitle-large" onBlur={save}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') { e.preventDefault(); onCancel(); } }} />
    </TextField>
  );
}

// 4.0 / 4.2 Project: the name, PromptField to start a chat in the project, Instructions (TextArea, optional, saved as
// typed), then the project's chats (GridListHeader over GridListItem rows, Gap/2, no card) or the EmptyState.
export function ProjectPage({ project, field, header, onRename, onAskDelete, onInstructions, onOpenChat, renaming, setRenaming }) {
  return (
    <section key={project.id} className="srn-start srn-project motion-navigate-fade" aria-labelledby="project-title">
      {header}
      <div className="srn-column srn-project-column">
        <div className="motion-load-fade" style={{ '--i': 0 }}>
          <ProjectTitle name={project.name} isEditing={renaming} onSave={(v) => { onRename(v); setRenaming(false); }} onCancel={() => setRenaming(false)} />
        </div>
        <div className="motion-load-fade" style={{ '--i': 1 }}>{field}</div>
        <TextField className="srn-field motion-load-fade" style={{ '--i': 2 }} value={project.instructions} onChange={onInstructions}>
          <Label className="srn-label text-label-strong-small">Instructions<span className="text-label-small srn-text-secondary"> Optional</span></Label>
          <div className="srn-field-group srn-field-group--area effect-field-default">
            <TextArea className="srn-field-input text-body-medium srn-project-instructions" rows={3} placeholder="For example: answer in plain words, cite trials from the last five years, flag small studies" />
          </div>
          <span className="text-body-small srn-text-secondary">Solve follows these in every chat of this project.</span>
        </TextField>
        {project.chats.length ? (
          <section className="srn-settings-group motion-load-fade" style={{ '--i': 3 }} aria-labelledby="project-chats">
            <h2 id="project-chats" className="text-label-strong-medium srn-settings-group-title">Chats</h2>
            <ul className="srn-project-chats">
              {project.chats.map((c, i) => (
                <li key={c.id} className={c.isNew ? 'motion-enter-item' : undefined}>
                  <Link href="#" onPress={() => onOpenChat(c)} className={({ isFocusVisible }) => cx('srn-project-chat', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
                    <span className="text-body-strong-medium srn-project-chat-title">{c.title}</span>
                    <span className="text-body-small srn-text-secondary">{c.when}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <div className="srn-empty-state motion-load-fade" style={{ '--i': 3 }}>
            <Icon name="inbox" className="srn-icon srn-text-secondary" />
            <p className="text-label-strong-medium">No chats yet</p>
            <p className="text-body-medium srn-text-secondary">Chats you start in this project show up here.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export { ProjectMenu };

// 4.5 Delete project: a Dialog in Modal width=s, centred, Cancel then the action (SR-060); it cannot be undone (SR-061).
export function DeleteProjectDialog({ project, close, onDelete }) {
  if (!project) return null;
  const n = project.chats.length;
  return (
    <div className="srn-dialog">
      <div className="srn-dialog-header"><Heading level={2} slot="title" className="text-subtitle-small">Delete {project.name}?</Heading></div>
      <p className="text-body-medium srn-text-secondary srn-dialog-text">This deletes the project, its instructions{n ? ` and its ${n} chat${n === 1 ? '' : 's'}` : ''}. You can’t undo this.</p>
      <div className="srn-dialog-actions">
        <Button variant="outlined" tone="secondary" size="m" onPress={close}>Cancel</Button>
        <Button variant="solid" tone="danger" size="m" onPress={() => { onDelete(); close(); }}>Delete project</Button>
      </div>
    </div>
  );
}
