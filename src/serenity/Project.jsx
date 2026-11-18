import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Heading, TextField, SearchField, TextArea, Label, Input, Link, MenuTrigger, Popover, Menu, MenuItem, Text, Separator } from 'react-aria-components';
import { Icon } from './Icon.jsx';
import { typesetDeep } from '../typography.js';
import { ButtonIcon, ToggleButtonIcon } from './ButtonIcon.jsx';
import { Button } from './Button.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

export const INITIAL_PROJECTS = typesetDeep([
  { id: 'cardio', name: 'Cardiology research', instructions: 'Write for clinicians. Cite RCTs and meta-analyses from the last five years, and flag small or industry-funded studies.', pinned: true, updated: 'Updated today', chats: [
    { id: 'statins', title: 'Statins and cognitive decline', when: '9:30am', preview: 'No consistent harm in RCTs; observational signals are confounded.' },
    { id: 'p-beta', title: 'Beta blockers after MI with preserved EF', when: 'Yesterday', preview: 'Benefit beyond the first year is uncertain; REDUCE-AMI found none.' },
    { id: 'p-afib', title: 'Caffeine and atrial fibrillation', when: 'Mon', preview: 'Moderate coffee was not linked to more AF episodes.' },
    { id: 'p-chol', title: 'LDL targets in patients over 75', when: 'Oct 30', preview: 'Primary prevention evidence is thin; decide with the patient.' },
  ] },
  { id: 'nutrition', name: 'Patient education', instructions: '', pinned: true, updated: 'Updated yesterday', chats: [] },
  { id: 'clinic', name: 'Clinic onboarding', instructions: '', pinned: false, updated: 'Updated last week', chats: [] },
]);

// Project menu (Figma 4.3, 4.4, 4.14): the More button opens a Menu in a Popover (Enter/Pop, Exit/Pop): Pin or Unpin,
// Edit details, a Separator, then Delete last and apart, in Text/Danger (Serenity Menu: Delete last, after a Separator).
function ProjectMenu({ onEdit, onDelete, onTogglePin, isPinned, label = 'Project actions', size }) {
  const item = (id, text, icon, danger) => (
    <MenuItem key={id} id={id} textValue={text} className={({ isFocused, isFocusVisible }) => cx('srn-menu-item', 'srn-menu-item--icon', danger && 'srn-menu-item--danger', 'motion-feedback-hover', isFocused && 'is-focused', isFocusVisible && 'effect-focus-inset-neutral')}>
      <Icon name={icon} className="srn-icon srn-icon--s" />
      <Text slot="label" className="text-body-medium srn-menu-item-content">{text}</Text>
    </MenuItem>
  );
  return (
    <MenuTrigger>
      <ButtonIcon icon="more" label={label} size={size} />
      <Popover placement="bottom end" offset={4} className="srn-popover srn-project-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
        <Menu aria-label={label} onAction={(k) => (k === 'pin' ? onTogglePin() : k === 'edit' ? onEdit() : onDelete())} className="srn-menu">
          {item('pin', isPinned ? 'Unpin' : 'Pin', isPinned ? 'unpin' : 'pin')}
          {item('edit', 'Edit details', 'edit')}
          <Separator className="srn-menu-separator" />
          {item('delete', 'Delete', 'delete', true)}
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
  if (!isEditing) return <Heading level={1} id="project-title" className="text-subtitle-medium srn-project-title"><span className="motion-feedback-label"><span key={name} data-motion-part="enter">{name}</span></span></Heading>;
  const save = () => { const v = value.trim(); if (v && v !== name) onSave(v); else onCancel(); };
  return (
    <TextField aria-label="Project name" value={value} onChange={setValue} className="srn-project-title-field motion-enter-fade">
      <Input ref={ref} className="srn-project-title-input text-subtitle-medium" onBlur={save}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') { e.preventDefault(); onCancel(); } }} />
    </TextField>
  );
}

// Chat actions (Figma 4.9, 4.10): a More button on each project chat opens a menu in a Popover (Enter/Pop): Rename,
// Move to project › (a second level with the other projects), Remove from project, Delete chat. Arrow keys move, Esc closes.
export function ChatMenu({ chat, projects, onRename, onMove, onRemove, onDelete, onNewProject, size = 'xs', label, align = 'end' }) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState('main');
  const [placement, setPlacement] = useState('bottom');
  const wrap = useRef(null);
  const panel = useRef(null);
  // Like a React Aria Popover, the menu flips above its button when the scroll area has no room below it.
  useLayoutEffect(() => {
    if (!open || !panel.current || !wrap.current) return;
    const area = wrap.current.closest('.srn-project') ?? document.documentElement;
    const room = area.getBoundingClientRect().bottom - wrap.current.getBoundingClientRect().bottom;
    const roomAbove = wrap.current.getBoundingClientRect().top - area.getBoundingClientRect().top;
    const h = panel.current.offsetHeight + 12;
    setPlacement(room < h && roomAbove > room ? 'top' : 'bottom');
  }, [open, level]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    requestAnimationFrame(() => panel.current?.querySelector('[role=menuitem]')?.focus());
    return () => document.removeEventListener('pointerdown', away);
  }, [open, level]);
  const choose = (f) => { setOpen(false); setLevel('main'); f(); };
  const onKey = (e) => {
    const items = [...(panel.current?.querySelectorAll('[role=menuitem]') ?? [])]; const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    if (e.key === 'Escape') { e.preventDefault(); if (level === 'move') setLevel('main'); else { setOpen(false); wrap.current?.querySelector('button')?.focus(); } }
    if (e.key === 'ArrowLeft' && level === 'move') { e.preventDefault(); setLevel('main'); }
  };
  // Figma 4.17, 4.18, 2.12: every command has its icon; Move to project carries the submenu chevron; Delete chat is
  // last, after a Separator, in Text/Danger.
  const item = (text, icon, onPress, extra, danger) => (
    <button key={text} type="button" role="menuitem" className={cx('srn-menu-item', 'srn-menu-item--icon', danger && 'srn-menu-item--danger', 'motion-feedback-hover')} onClick={onPress}>
      <Icon name={icon} className="srn-icon srn-icon--s" />
      <span className="text-body-medium srn-menu-item-content">{text}</span>{extra}
    </button>
  );
  return (
    <span ref={wrap} className="srn-chat-menu" data-open={open || undefined}>
      <ButtonIcon icon="more" label={label ?? `Actions for ${chat.title}`} size={size} aria-haspopup="menu" aria-expanded={open} onPress={() => { setLevel('main'); setOpen((o) => !o); }} />
      {open && (
        <div ref={panel} role="menu" data-placement={placement} data-align={align} aria-label={level === 'main' ? 'Chat actions' : 'Move to project'} className="srn-popover srn-chat-popover effect-elevation-overlay motion-enter-pop" onKeyDown={onKey}>
          <div className="srn-menu" key={level}>
            {level === 'main' ? (
              <>
                {item('Rename', 'edit', () => choose(onRename))}
                {projects && item('Move to project', 'folder', () => setLevel('move'), <Icon name="chevron-right-small" className="srn-icon srn-icon--s srn-text-secondary" />)}
                {onRemove && item('Remove from project', 'minus-circle', () => choose(onRemove))}
                <div role="separator" className="srn-menu-separator" />
                {item('Delete chat', 'delete', () => choose(onDelete), null, true)}
              </>
            ) : (
              <>
                {projects.map((p) => item(p.name, 'folder', () => choose(() => onMove(p))))}
                {onNewProject && item('New project', 'folder-add', () => choose(onNewProject))}
                {!projects.length && !onNewProject && <p className="text-body-small srn-text-secondary srn-menu-empty">No other projects</p>}
              </>
            )}
          </div>
        </div>
      )}
    </span>
  );
}

function ChatRow({ chat, projects, onOpen, onRename, onMove, onRemove, onDelete, onNewProject }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(chat.title);
  const ref = useRef(null);
  useEffect(() => { if (editing) { setValue(chat.title); requestAnimationFrame(() => { ref.current?.focus(); ref.current?.select(); }); } }, [editing]);
  const save = () => { const v = value.trim(); if (v && v !== chat.title) onRename(v); setEditing(false); };
  return (
    <li className={cx('srn-project-chat-row', chat.isNew && 'motion-enter-item')}>
      {editing ? (
        <TextField aria-label="Chat name" value={value} onChange={setValue} className="srn-project-chat srn-project-chat--edit">
          <Input ref={ref} className="srn-project-chat-input text-body-strong-medium" onBlur={save}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') { e.preventDefault(); setEditing(false); } }} />
          <span className="text-body-small srn-text-secondary">{chat.when}</span>
        </TextField>
      ) : (
        <Link href="#" onPress={() => onOpen(chat)} className={({ isFocusVisible }) => cx('srn-project-chat', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
          <span className="srn-project-chat-text">
            <span className="text-body-strong-medium srn-project-chat-title">{chat.title}</span>
            {chat.preview && <span className="text-body-small srn-text-secondary srn-project-chat-preview">{chat.preview}</span>}
          </span>
          <span className="text-caption-medium srn-text-secondary srn-project-chat-time">{chat.when}</span>
        </Link>
      )}
      {!editing && <ChatMenu chat={chat} projects={projects} onRename={() => setEditing(true)} onMove={onMove} onRemove={onRemove} onDelete={onDelete} onNewProject={onNewProject} />}
    </li>
  );
}

// Project page as AI Copilot template 7.2 (Nov 12, 2026): a PageHeader with the name and "4 chats" on the left and
// More on the right; then, in the 720 column, PromptField with the disclaimer, Chats (Subtitle/Small, GridListItem:
// Conversation rows with a preview line and the time, inset 12 past the column, SR-285) and Instructions as text with
// Edit instructions (it opens the Edit details Dialog, template 7.4). Blocks are Gap/64 apart.
export function ProjectPage({ project, otherProjects = [], field, menu, onRename, onEditInstructions, onOpenChat, renaming, setRenaming, onChatRename, onChatMove, onChatRemove, onChatDelete, onChatNewProject }) {
  return (
    <section key={project.id} className="srn-project motion-navigate-fade" aria-labelledby="project-title">
      {/* The title block sits in the same 720 column as the PromptField (Figma 4.13, Nov 12, 2026): template 7.1
          puts the PageHeader at the far left of the Pane, which at 1440 and wider floats away from the content. */}
      <div className="srn-project-page">
        <div className="srn-column srn-project-column">
          <header className="srn-project-pageheader motion-load-fade" style={{ '--i': 0 }}>
            <div className="srn-project-pageheader-text">
              <ProjectTitle name={project.name} isEditing={renaming} onSave={(v) => { onRename(v); setRenaming(false); }} onCancel={() => setRenaming(false)} />
              <p className="text-body-medium srn-text-secondary">{chatCount(project)}</p>
            </div>
            {menu}
          </header>
          <div className="srn-project-block motion-load-fade" style={{ '--i': 1 }}>
            {field}
            <p className="text-caption-medium srn-text-secondary srn-disclaimer">Solve can make mistakes. Check the sources.</p>
          </div>
          <section className="srn-project-block motion-load-fade" style={{ '--i': 2 }} aria-labelledby="project-chats">
            <h2 id="project-chats" className="text-subtitle-small srn-project-block-title">Chats</h2>
            {project.chats.length ? (
              <ul className="srn-project-chats">
                {project.chats.map((c) => (
                  <ChatRow key={c.id} chat={c} projects={otherProjects} onOpen={onOpenChat}
                    onRename={(v) => onChatRename(c, v)} onMove={(p) => onChatMove(c, p)} onRemove={() => onChatRemove(c)} onDelete={() => onChatDelete(c)} onNewProject={onChatNewProject && (() => onChatNewProject(c))} />
                ))}
              </ul>
            ) : <p className="text-body-medium srn-text-secondary">Chats you start in this project show up here.</p>}
          </section>
          <section className="srn-project-block motion-load-fade" style={{ '--i': 3 }} aria-labelledby="project-instructions">
            <h2 id="project-instructions" className="text-subtitle-small srn-project-block-title">Instructions</h2>
            <p className="text-body-medium srn-project-instructions-text">{project.instructions || 'No instructions yet. Solve answers as it does in any chat.'}</p>
            <div><Button variant="outlined" tone="secondary" size="m" onPress={onEditInstructions}>{project.instructions ? 'Edit instructions' : 'Add instructions'}</Button></div>
          </section>
        </div>
      </div>
    </section>
  );
}

export { ProjectMenu };

const chatCount = (p) => (p.chats.length ? `${p.chats.length} chat${p.chats.length === 1 ? '' : 's'}` : 'No chats yet');

// 4.0 to 4.2 Projects (Marcin, Nov 11, 2026; like Claude): reached from Projects in the Sidebar. A PageHeader (title in
// Subtitle/Medium, New project as its action, last; below 1024 its Bar holds the menu and New project over the title,
// SR-276; the menu is in the TopBar), SearchField, then every project as a GridListItem: a pinned one shows the filled pin first, an unpinned one
// no leading slot (Marcin, Figma #43, #46); pinning lives in the row's More menu. Empty states (SR-237): 4.1 first use, 4.2 no results.
export function ProjectsPage({ projects, isWide, onMenu, onOpen, onNew, onTogglePin, onEdit, onAskDelete }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const ordered = [...projects.filter((p) => p.pinned), ...projects.filter((p) => !p.pinned)]; // pinned on top (4.0, 4.7)
  const shown = q ? ordered.filter((p) => p.name.toLowerCase().includes(q)) : ordered;
  const newButton = <Button variant="solid" tone="primary" size="s" iconLeading="plus" onPress={onNew}>New project</Button>;
  const title = <Heading level={1} id="projects-title" className="text-subtitle-medium srn-project-title">Projects</Heading>;
  return (
    <section className="srn-start srn-project srn-projects motion-navigate-fade" aria-labelledby="projects-title">
      {/* Below 1024 the TopBar holds the menu; the page keeps one PageHeader row (breakpoint=desktop) with the title
          and New project, as template 7 does (Figma 4.x at 768 and 390, Nov 11, 2026). */}
      <div className="srn-column srn-project-column">
        <div className="srn-projects-head motion-load-fade" style={{ '--i': 0 }}>
          {title}
          {newButton}
        </div>
        {projects.length === 0 ? (
          <div className="srn-empty-state srn-empty-state--l motion-load-fade" style={{ '--i': 1 }}>
            <span className="srn-empty-visual"><Icon name="folder" className="srn-icon srn-text-secondary" /></span>
            <p className="text-subtitle-small">No projects yet</p>
            <p className="text-body-large srn-text-secondary">Add your first project to keep its chats and instructions together.</p>
            <Button variant="outlined" tone="secondary" size="l" onPress={onNew}>Add project</Button>
          </div>
        ) : (
          <>
            <SearchField aria-label="Search projects" value={query} onChange={setQuery} className="srn-field motion-load-fade" style={{ '--i': 1 }}>
              <div className="srn-field-group srn-field-group--l effect-field-default">
                <Icon name="search" className="srn-icon srn-icon--s srn-text-secondary" />
                <Input className="srn-field-input text-body-medium" placeholder="Search projects" />
                {query && <ButtonIcon icon="close" label="Clear search" size="xs" onPress={() => setQuery('')} />}
              </div>
            </SearchField>
            <div className="motion-load-fade" style={{ '--i': 2 }}>
              <p role="status" className="srn-visually-hidden">{q ? `${shown.length} project${shown.length === 1 ? '' : 's'} found` : ''}</p>
              {shown.length ? (
                <ul className="srn-project-chats" aria-label="Projects">
                  {shown.map((p) => (
                    <li key={p.id} className={cx('srn-project-chat-row', 'srn-project-row', p.isNew && 'motion-enter-item')}>
                      <Link href="#" onPress={() => onOpen(p.id)} className={({ isFocusVisible }) => cx('srn-project-chat', 'srn-project-link', 'motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
                        <span className="srn-project-row-text">
                          <span className="text-body-strong-medium srn-project-chat-title">{p.name}</span>
                          <span className="text-body-small srn-text-secondary">{chatCount(p)} · {p.updated ?? 'Updated just now'}</span>
                        </span>
                      </Link>
                      <span className="srn-project-row-actions">
                        {p.pinned && <ToggleButtonIcon icon="pin-filled" size="xs" label="Unpin" tooltipPlacement="top" className="srn-toggle-icon--plain" isSelected onChange={() => onTogglePin(p.id)} />}
                        <ProjectMenu label={`Actions for ${p.name}`} size="s" isPinned={p.pinned} onTogglePin={() => onTogglePin(p.id)} onEdit={() => onEdit(p.id)} onDelete={() => onAskDelete(p.id)} />
                      </span>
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
          </>
        )}
      </div>
    </section>
  );
}

// Delete chat (Figma 4.11): Dialog in Modal width=s; it cannot be undone (SR-060, SR-061).
export function DeleteChatDialog({ chat, close, onDelete }) {
  if (!chat) return null;
  return (
    <div className="srn-dialog">
      <div className="srn-dialog-header"><Heading level={2} slot="title" className="text-subtitle-small">Delete {chat.title}?</Heading></div>
      <p className="text-body-medium srn-text-secondary srn-dialog-text">This deletes the chat and its answers. You can’t undo this.</p>
      <div className="srn-dialog-actions">
        <Button variant="outlined" tone="secondary" size="m" onPress={close}>Cancel</Button>
        <Button variant="solid" tone="danger" size="m" onPress={() => { onDelete(); close(); }}>Delete chat</Button>
      </div>
    </div>
  );
}

// New project (Figma 4.4): Dialog in Modal width=s: Project name, Instructions (optional), Cancel and Create.
export function NewProjectDialog({ close, onCreate }) {
  const [name, setName] = useState('');
  const [instructions, setInstructions] = useState('');
  const create = (e) => { e?.preventDefault(); if (!name.trim()) return; onCreate(name.trim(), instructions); close(); };
  return (
    <form className="srn-dialog" onSubmit={create}>
      <div className="srn-dialog-header"><Heading level={2} slot="title" className="text-subtitle-small">New project</Heading></div>
      <div className="srn-dialog-fields">
        <TextField className="srn-field" value={name} onChange={setName} autoFocus>
          <Label className="srn-label text-label-strong-small">Project name</Label>
          <div className="srn-field-group effect-field-default"><Input className="srn-field-input text-body-medium" placeholder="For example: Cardiology research" /></div>
        </TextField>
        <TextField className="srn-field" value={instructions} onChange={setInstructions}>
          <Label className="srn-label text-label-strong-small">Instructions<span className="text-label-small srn-text-secondary"> Optional</span></Label>
          <div className="srn-field-group srn-field-group--area effect-field-default"><TextArea className="srn-field-input text-body-medium srn-project-instructions" rows={3} placeholder="How Solve should answer in this project" /></div>
        </TextField>
      </div>
      <div className="srn-dialog-actions">
        <Button variant="outlined" tone="secondary" size="m" onPress={close}>Cancel</Button>
        <Button type="submit" variant="solid" tone="primary" size="m">Add project</Button>
      </div>
    </form>
  );
}

// 4.8 Edit details: Dialog in Modal width=m with the project's name and instructions, Cancel and Save changes (SR-059).
export function EditProjectDialog({ project, close, onSave }) {
  const [name, setName] = useState(project?.name ?? '');
  const [instructions, setInstructions] = useState(project?.instructions ?? '');
  if (!project) return null;
  const save = (e) => { e?.preventDefault(); if (!name.trim()) return; onSave(name.trim(), instructions); close(); };
  return (
    <form className="srn-dialog" onSubmit={save}>
      <div className="srn-dialog-header"><Heading level={2} slot="title" className="text-subtitle-small">Edit details</Heading></div>
      <div className="srn-dialog-fields">
        <TextField className="srn-field" value={name} onChange={setName} autoFocus>
          <Label className="srn-label text-label-strong-small">Project name</Label>
          <div className="srn-field-group effect-field-default"><Input className="srn-field-input text-body-medium" /></div>
        </TextField>
        <TextField className="srn-field" value={instructions} onChange={setInstructions}>
          <Label className="srn-label text-label-strong-small">Instructions<span className="text-label-small srn-text-secondary"> Optional</span></Label>
          <div className="srn-field-group srn-field-group--area effect-field-default"><TextArea className="srn-field-input text-body-medium srn-project-instructions" rows={3} placeholder="How should Solve answer in this project?" /></div>
        </TextField>
      </div>
      <div className="srn-dialog-actions">
        <Button variant="outlined" tone="secondary" size="m" onPress={close}>Cancel</Button>
        <Button type="submit" variant="solid" tone="primary" size="m">Save changes</Button>
      </div>
    </form>
  );
}

// Rename chat (from the chat header menu, 2.12): Dialog in Modal width=s, Chat name, Cancel and Save (SR-059).
export function RenameChatDialog({ chat, close, onSave }) {
  const [name, setName] = useState(chat?.title ?? '');
  if (!chat) return null;
  const save = (e) => { e?.preventDefault(); const v = name.trim(); if (v) onSave(v); close(); };
  return (
    <form className="srn-dialog" onSubmit={save}>
      <div className="srn-dialog-header"><Heading level={2} slot="title" className="text-subtitle-small">Rename chat</Heading></div>
      <div className="srn-dialog-fields">
        <TextField className="srn-field" value={name} onChange={setName} autoFocus>
          <Label className="srn-label text-label-strong-small">Chat name</Label>
          <div className="srn-field-group effect-field-default"><Input className="srn-field-input text-body-medium" /></div>
        </TextField>
      </div>
      <div className="srn-dialog-actions">
        <Button variant="outlined" tone="secondary" size="m" onPress={close}>Cancel</Button>
        <Button type="submit" variant="solid" tone="primary" size="m">Save</Button>
      </div>
    </form>
  );
}

// 4.9 Delete project: a Dialog in Modal width=s, centred, Cancel then the action (SR-060); it cannot be undone (SR-061).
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
