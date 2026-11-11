import React from 'react';
import { Icon, LogoSolve } from './Icon.jsx';
import { ButtonIcon } from './ButtonIcon.jsx';
import { AccountMenu } from './Sidebar.jsx';

// Serenity TopBar, breakpoint=mobile, type=spaces (RQ-038, SR-276): below 1024 a web app shows the menu first, the
// product logo, then search and the account at the trailing edge. The page's own header (title and actions) sits under it.
// Figma: the reference screens and every Solve-only state at 768 and 390 (Nov 11, 2026, after Adam's SR-290 comment).
export function TopBar({ onMenu, onSearch, onOpenSettings }) {
  return (
    <div className="srn-topbar">
      <ButtonIcon icon="menu" label="Open menu" onPress={onMenu} />
      <span className="srn-topbar-logo"><LogoSolve /></span>
      <span className="srn-header-spacer" />
      <ButtonIcon icon="search" label="Search chats" onPress={onSearch} />
      <AccountMenu placement="bottom end" onOpenSettings={onOpenSettings} />
    </div>
  );
}

// Serenity Banner, placement=top (SR-073): a condition of the whole page, a full-width bar at the very top of the
// viewport in the status colour, square corners, no stroke, one short line and no description or action (2.14).
export function BannerTop({ tone = 'warning', icon = 'alert-circle', label }) {
  return (
    <div className={`srn-banner-top srn-banner-top--${tone} motion-enter-fade`} role="status" aria-live="polite">
      <Icon name={icon} className="srn-icon srn-icon--s srn-banner-top-icon" />
      <span className="text-label-small">{label}</span>
    </div>
  );
}
