import React from 'react';
import { Link, Button as AriaButton, MenuTrigger, Popover, Menu, MenuItem, Text } from 'react-aria-components';
import { SETTINGS_PAGES } from './Settings.jsx';
import { AVATAR } from '../assets/avatar.js';
import { Icon, LogoSolve } from './Icon.jsx';
import { ButtonIcon, SrnTooltip } from './ButtonIcon.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Serenity NavigationTreeItem: one row of the Sidebar; isCurrent marks the open chat (aria-current).
// A chat that has just been created enters the list as a new row (Enter/Item).
// In the rail (isRail) the row keeps its icon on the same axis and its name moves into a Tooltip (NavigationTreeItem: Icon).
function NavigationTreeItem({ label, icon, isCurrent, onPress, isNew, isRail }) {
  const link = (
      <Link
        aria-label={isRail ? label : undefined}
        href="#"
        aria-current={isCurrent ? 'page' : undefined}
        onPress={onPress}
        className={({ isFocusVisible }) => cx('srn-nav-item', isCurrent ? 'text-body-strong-medium' : 'text-body-medium', 'motion-feedback-hover', isCurrent && 'is-current', isFocusVisible && 'effect-focus-inset-neutral')}
      >
        {icon && <Icon name={icon} className="srn-icon srn-icon--s" />}
        <span className="srn-nav-label">{label}</span>
      </Link>
  );
  return (
    <li className={isNew ? 'motion-enter-item' : undefined}>
      {isRail && icon ? <SrnTooltip label={label} placement="end">{link}</SrnTooltip> : link}
    </li>
  );
}

// Serenity NavigationTreeSection: a labelled group of items.
function NavigationTreeSection({ label, children }) {
  const id = `nav-${label.toLowerCase()}`;
  return (
    <section className="srn-nav-section" aria-labelledby={id}>
      <h2 id={id} className="srn-nav-section-label text-caption-medium">{label}</h2>
      <ul className="srn-nav-list">{children}</ul>
    </section>
  );
}

// Serenity Sidebar, type=basic: logo, actions, NavigationTree, account. isExpanded=off is the rail of icons (56 at size s):
// the logo itself is Expand sidebar (it shows the sidebar icon on hover and focus), every icon keeps its place on the same
// axis and names itself in a Tooltip, section titles keep their box empty, and the chat history (rows without icons) waits
// for the expanded Sidebar. Expand/Width moves between the two; nothing moves inside.
// Account: the Avatar is a MenuTrigger Button, the only control of the Bottom row; its Menu opens above it in a Popover
// (Enter/Pop, Exit/Pop) with the person's name as the title, then Settings, Help and Sign out (Sidebar › Account menu).
export function AccountMenu({ isRail, onOpenSettings, placement = 'top start' }) {
  return (
    <MenuTrigger>
      <AriaButton aria-label="Account, Emily Carter" className={({ isFocusVisible }) => cx('srn-sidebar-account', 'motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
        <img className="srn-avatar srn-avatar--photo" src={AVATAR} alt="" />
      </AriaButton>
      <Popover placement={placement} offset={8} className="srn-popover srn-account-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
        <p className="srn-menu-title text-caption-medium srn-text-secondary">emily.carter@example.com</p>
        <Menu aria-label="Account" onAction={(k) => { if (k === 'settings') onOpenSettings?.(); }} className="srn-menu">
          {[['settings', 'Settings', 'settings', '⌘,'], ['help', 'Help', 'help-circle'], ['signout', 'Sign out', 'log-out']].map(([id, label, icon, kbd]) => (
            <MenuItem key={id} id={id} textValue={label} className={({ isFocused, isFocusVisible }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused', isFocusVisible && 'effect-focus-inset-neutral')}>
              <Icon name={icon} className="srn-icon srn-icon--s srn-text-secondary" />
              <Text slot="label" className="text-body-medium srn-menu-item-content">{label}</Text>
              {kbd && <span className="text-caption-medium srn-text-secondary">{kbd}</span>}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

export function Sidebar({ projects, chats, currentChat, onNewChat, onOpenChat, onCollapse, onExpand, isExpanded = true, collapseLabel = 'Collapse sidebar', inSheet, settingsPage, onOpenSettings, onOpenSettingsPage, onBackToApp, currentProject, onOpenProject, onOpenProjects, isProjectsPage, showProjects = true, onOpenPatients, isPatientsPage }) {
  const isRail = !isExpanded && !inSheet;
  return (
    <nav className={cx('srn-sidebar', inSheet && 'srn-sidebar--sheet', isRail && 'is-rail')} aria-label="Chats and projects" id={inSheet ? undefined : 'main-nav'}>
      <div className="srn-sidebar-top">
        {isRail ? (
          <SrnTooltip label="Expand sidebar ⌘B" placement="end">
            <AriaButton aria-label="Expand sidebar" aria-expanded="false" aria-controls="main-nav" aria-keyshortcuts="Meta+B" onPress={onExpand}
              className={({ isFocusVisible }) => cx('srn-sidebar-logo-button', 'motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
              <span className="srn-sidebar-logo-swap" data-motion-part="logo"><LogoSolve label="" /></span>
              <span className="srn-sidebar-logo-swap" data-motion-part="expand"><Icon name="sidebar" className="srn-icon" /></span>
            </AriaButton>
          </SrnTooltip>
        ) : <LogoSolve />}
        <span className="srn-sidebar-collapse">
          <ButtonIcon icon={inSheet ? 'close' : 'sidebar'} label={collapseLabel} onPress={onCollapse} aria-expanded={inSheet ? undefined : true} aria-controls={inSheet ? undefined : 'main-nav'} aria-keyshortcuts={inSheet ? undefined : 'Meta+B'} />
        </span>
      </div>
      {settingsPage ? (
        // Settings navigation (Figma 3. Settings): Back to app and Search settings, then one list of pages, the open one current.
        <>
          <ul className="srn-nav-list srn-sidebar-actions motion-enter-fade">
            <NavigationTreeItem label="Back to app" icon="arrow-left" onPress={onBackToApp} isRail={isRail} />
            <NavigationTreeItem label="Search settings" icon="search" onPress={() => {}} isRail={isRail} />
          </ul>
          <div className="srn-sidebar-tree motion-enter-fade">
            <ul className="srn-nav-list" aria-label="Settings">
              {SETTINGS_PAGES.map((pg, i) => <NavigationTreeItem key={pg.id} label={pg.label} icon={pg.icon} isCurrent={pg.id === settingsPage} onPress={() => onOpenSettingsPage?.(pg.id)} isRail={isRail} />)}
            </ul>
          </div>
        </>
      ) : (
        <>
      <ul className="srn-nav-list srn-sidebar-actions">
        <NavigationTreeItem label="New chat" icon="plus" onPress={onNewChat} isRail={isRail} />
        <NavigationTreeItem label="Search chats" icon="search" onPress={() => {}} isRail={isRail} />
        {/* Patients (Figma 5.0, contacts icon; Marcin, Nov 12, 2026). */}
        <NavigationTreeItem label="Patients" icon="contacts" isCurrent={isPatientsPage} onPress={onOpenPatients} isRail={isRail} />
        {showProjects && <NavigationTreeItem label="Projects" icon="folder" isCurrent={isProjectsPage} onPress={onOpenProjects} isRail={isRail} />}
      </ul>
      <div className="srn-sidebar-tree">
        {/* Pinned (Figma 4.0): only the projects pinned on the Projects page; the section goes when none is pinned. */}
        {showProjects && projects.some((p) => p.pinned) && (
          <NavigationTreeSection label="Pinned">
            {projects.filter((p) => p.pinned).map((p) => <NavigationTreeItem key={p.id} label={p.name} icon="folder" isNew={p.pinNew} isCurrent={p.id === currentProject} onPress={() => onOpenProject?.(p.id)} isRail={isRail} />)}
          </NavigationTreeSection>
        )}
        <div className="srn-sidebar-history" inert={isRail ? '' : undefined} aria-hidden={isRail || undefined}>
          <NavigationTreeSection label="Chats">
            {chats.map((c) => <NavigationTreeItem key={c.id} label={c.title} isNew={c.isNew} isCurrent={c.id === currentChat} onPress={() => onOpenChat(c.id)} />)}
          </NavigationTreeSection>
        </div>
      </div>
        </>
      )}
      <div className="srn-sidebar-bottom">
        <AccountMenu isRail={isRail} onOpenSettings={onOpenSettings} />
      </div>
    </nav>
  );
}
