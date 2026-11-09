import React from 'react';
import { Link, Button as AriaButton } from 'react-aria-components';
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
export function Sidebar({ projects, chats, currentChat, onNewChat, onOpenChat, onCollapse, onExpand, isExpanded = true, collapseLabel = 'Collapse sidebar', inSheet }) {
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
      <ul className="srn-nav-list srn-sidebar-actions">
        <NavigationTreeItem label="New chat" icon="plus" onPress={onNewChat} isRail={isRail} />
        <NavigationTreeItem label="Search chats" icon="search" onPress={() => {}} isRail={isRail} />
      </ul>
      <div className="srn-sidebar-tree">
        <NavigationTreeSection label="Projects">
          {projects.map((p) => <NavigationTreeItem key={p} label={p} icon="folder" onPress={() => {}} isRail={isRail} />)}
        </NavigationTreeSection>
        <div className="srn-sidebar-history" inert={isRail ? '' : undefined} aria-hidden={isRail || undefined}>
          <NavigationTreeSection label="Chats">
            {chats.map((c) => <NavigationTreeItem key={c.id} label={c.title} isNew={c.isNew} isCurrent={c.id === currentChat} onPress={() => onOpenChat(c.id)} />)}
          </NavigationTreeSection>
        </div>
      </div>
      <div className="srn-sidebar-bottom">
        <span className="srn-avatar text-caption-strong-medium" role="img" aria-label="Amara Okafor">AO</span>
        <span className="text-body-medium srn-sidebar-name">Amara Okafor</span>
      </div>
    </nav>
  );
}
