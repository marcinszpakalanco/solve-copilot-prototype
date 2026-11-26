import React, { useEffect, useRef, useState } from 'react';
import { TextField, Label, Input, Button as AriaButton, MenuTrigger, Popover, Menu, MenuItem, Text } from 'react-aria-components';
import { Icon } from './Icon.jsx';
import { AVATAR } from '../assets/avatar.js';
import { FLAGS } from '../assets/flags.js';
import { ButtonIcon } from './ButtonIcon.jsx';
import { Button } from './Button.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Settings pages, in the order of the Settings navigation (Figma 3. Settings).
export const SETTINGS_PAGES = [
  { id: 'account', label: 'Account', icon: 'user' },
  { id: 'security', label: 'Security', icon: 'shield' },
  { id: 'personalization', label: 'Personalization', icon: 'sliders' },
  { id: 'privacy', label: 'Privacy and data', icon: 'lock' },
  { id: 'assistant', label: 'AI assistant', icon: 'chat' },
];

export const PROFILE = { name: 'Emily Carter', email: 'emily.carter@example.com', role: 'Family physician', country: 'Canada', city: 'Toronto', code: '+1', phone: '(416) 555-0147', linkedin: 'linkedin.com/in/emily-carter-example' };
const COUNTRIES = [
  { id: 'Canada', code: '+1', flag: 'ca' }, { id: 'United States', code: '+1', flag: 'us' }, { id: 'United Kingdom', code: '+44', flag: 'gb' }, { id: 'Spain', code: '+34', flag: 'es' }, { id: 'Poland', code: '+48', flag: 'pl' }, { id: 'Germany', code: '+49', flag: 'de' }, { id: 'France', code: '+33', flag: 'fr' },
];
const CITIES = { Canada: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa'], Spain: ['Madrid', 'Barcelona', 'Valencia', 'Seville'], Poland: ['Warsaw', 'Poznań', 'Kraków', 'Gdańsk'], 'United Kingdom': ['London', 'Manchester', 'Edinburgh'], Germany: ['Berlin', 'Munich', 'Hamburg'], France: ['Paris', 'Lyon', 'Marseille'], 'United States': ['New York', 'San Francisco', 'Chicago'] };

// Serenity Label: Label/Strong/Medium, "Optional" in Text/Secondary after it.
function FieldLabel({ children, optional }) {
  return (
    <Label className="srn-label text-label-strong-medium">
      {children}{optional && <span className="text-label-medium srn-text-secondary"> Optional</span>}
    </Label>
  );
}

// Serenity TextField, size m (44): Label, the Group box (Surface/Default, Stroke/Default, Control/XL, Field/Default; Focus/Neutral when focused), the input.
function SettingsTextField({ label, optional, value, onChange, placeholder, prefix, type = 'text', autoComplete }) {
  return (
    <TextField className="srn-field" value={value} onChange={onChange} type={type}>
      <FieldLabel optional={optional}>{label}</FieldLabel>
      <div className="srn-field-group effect-field-default">
        {prefix}
        <Input className="srn-field-input text-body-large" placeholder={placeholder} autoComplete={autoComplete} />
      </div>
    </TextField>
  );
}

// Serenity Select (and ComboBox for the city): the field with a chevron that opens a Menu of options in a Popover
// (Enter/Pop, Exit/Pop); the chevron turns while it is open (Feedback/Rotate); the value cross-fades (Feedback/Label).
function SettingsSelect({ label, optional, value, options, onChange, hideLabel }) {
  const id = useRef(`sel-${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <div className="srn-field">
      <span id={id} className={cx('srn-label', 'text-label-strong-medium', hideLabel && 'srn-visually-hidden')}>{label}{optional && <span className="text-label-medium srn-text-secondary"> Optional</span>}</span>
      <MenuTrigger>
        <AriaButton aria-labelledby={`${id} ${id}-v`} className={({ isFocusVisible }) => cx('srn-field-group', 'srn-field-select', 'effect-field-default', 'motion-feedback-hover', isFocusVisible && 'is-focused')}>
          <span id={`${id}-v`} className="srn-field-input text-body-large motion-feedback-label"><span key={value} data-motion-part="enter">{value}</span></span>
          <Icon name="chevron-down" className="srn-icon srn-icon--s srn-field-chevron motion-feedback-rotate" />
        </AriaButton>
        <Popover placement="bottom start" offset={4} className="srn-popover srn-field-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
          <Menu aria-label={label} selectionMode="single" selectedKeys={[value]} onAction={(k) => onChange(String(k))} className="srn-menu">
            {options.map((o) => (
              <MenuItem key={o} id={o} textValue={o} className={({ isFocused, isFocusVisible }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused', isFocusVisible && 'effect-focus-inset-neutral')}>
                {({ isSelected }) => (
                  <>
                    <Text slot="label" className="text-body-medium srn-menu-item-content">{o}</Text>
                    <span className="motion-feedback-select" data-selected={isSelected || undefined}><Icon name="check" className="srn-icon srn-icon--s" data-motion-part="mark" /></span>
                  </>
                )}
              </MenuItem>
            ))}
          </Menu>
        </Popover>
      </MenuTrigger>
    </div>
  );
}

// 3.0 Account: PageHeader, then a 720 column: photo, email, profile fields, Save changes.
export function SettingsAccount({ onSaved }) {
  const [saved, setSaved] = useState(PROFILE);
  const [p, setP] = useState(PROFILE);
  const [saving, setSaving] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  const save = (e) => {
    e?.preventDefault();
    if (saving) return;
    setSaving(true);
    timer.current = setTimeout(() => { setSaving(false); setSaved(p); onSaved?.(); }, 700);
  };
  const country = COUNTRIES.find((c) => c.id === p.country) ?? COUNTRIES[0];
  const prefix = (
    <MenuTrigger>
      <AriaButton aria-label={`Country code, ${p.country}`} className={({ isFocusVisible }) => cx('srn-field-prefix', 'text-body-large', 'motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
        <img className="srn-flag" src={FLAGS[country.flag]} alt="" />{country.code}<Icon name="chevron-down" className="srn-icon srn-icon--xs motion-feedback-rotate" />
      </AriaButton>
      <Popover placement="bottom start" offset={8} className="srn-popover srn-field-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
        <Menu aria-label="Country code" selectionMode="single" selectedKeys={[p.country]} onAction={(k) => set('country')(String(k))} className="srn-menu">
          {COUNTRIES.map((c) => (
            <MenuItem key={c.id} id={c.id} textValue={c.id} className={({ isFocused, isFocusVisible }) => cx('srn-menu-item', 'motion-feedback-hover', isFocused && 'is-focused', isFocusVisible && 'effect-focus-inset-neutral')}>
              <img className="srn-flag" src={FLAGS[c.flag]} alt="" />
              <Text slot="label" className="text-body-medium srn-menu-item-content">{c.id} <span className="srn-text-secondary">{c.code}</span></Text>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
  return (
    <form className="srn-settings-panel srn-settings-panel--form" onSubmit={save} aria-label="Account">
      <div className="srn-settings-photo motion-load-fade" style={{ '--i': 0 }}>
        <div className="srn-settings-avatar">
          <img className="srn-avatar srn-avatar--xxxl srn-avatar--photo" src={AVATAR} alt={p.name} />
          <ButtonIcon icon="camera" label="Change photo" size="s" variant="solid" tone="primary" className="srn-rounded srn-settings-camera" />
        </div>
        <a href="#" className="srn-link text-label-medium" onClick={(e) => e.preventDefault()}>Edit photo</a>
        <div className="srn-settings-identity">
          <p className="text-subtitle-small srn-settings-name"><span className="motion-feedback-label"><span key={saved.name} data-motion-part="enter">{saved.name}</span></span></p>
          <p className="text-body-medium srn-text-secondary">{saved.email}</p>
        </div>
      </div>
      <div className="srn-settings-row motion-load-fade" style={{ '--i': 1 }}>
        <div className="srn-settings-row-text">
          <span className="text-label-strong-medium">Email</span>
          <span className="text-body-large srn-text-secondary">{saved.email}</span>
        </div>
        <Button variant="outlined" tone="secondary" size="xs">Change</Button>
      </div>
      <div className="srn-settings-fields motion-load-fade" style={{ '--i': 2 }}>
        <SettingsTextField label="Name" value={p.name} onChange={set('name')} autoComplete="name" />
        <SettingsTextField label="Role" optional value={p.role} onChange={set('role')} />
        <SettingsSelect label="Country" value={p.country} options={COUNTRIES.map((c) => c.id)} onChange={(v) => setP((x) => ({ ...x, country: v, city: (CITIES[v] ?? [])[0] ?? '' }))} />
        <SettingsSelect label="City" optional value={p.city} options={CITIES[p.country] ?? []} onChange={set('city')} />
        <SettingsTextField label="Phone" optional value={p.phone} onChange={set('phone')} prefix={prefix} type="tel" autoComplete="tel-national" />
        <SettingsTextField label="LinkedIn" optional value={p.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/your-name" />
        <div className="srn-settings-actions">
          {/* Save changes: pending while it saves (Feedback/Pending), then a Toast confirms. */}
          <Button type="submit" variant="solid" tone="primary" size="m" isPending={saving}>Save changes</Button>
          {dirty && !saving && <Button variant="ghost" tone="secondary" size="m" className="motion-enter-fade" onPress={() => setP(saved)}>Discard</Button>}
        </div>
      </div>
    </form>
  );
}

// Serenity ToggleButtonGroup, isRounded, size s, of ToggleButton: Icon: a Surface/Sunken track with Gap/2 padding and the
// raised plate (SelectionIndicator) behind the selected button, which slides to the new one (Feedback/Indicator).
// One tab stop; arrow keys move and select (single selection, as React Aria with disallowEmptySelection).
function ThemeToggleGroup({ value, onChange }) {
  const options = [['system', 'System', 'device-desktop'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']];
  const refs = useRef([]);
  const [plate, setPlate] = useState(null);
  const idx = Math.max(0, options.findIndex(([id]) => id === value));
  useEffect(() => { const b = refs.current[idx]; if (b) setPlate({ left: b.offsetLeft, width: b.offsetWidth }); }, [idx]);
  const onKey = (e) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return; e.preventDefault();
    const n = (idx + d + options.length) % options.length; onChange(options[n][0]); refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Theme" className="srn-toggle-group motion-feedback-indicator" onKeyDown={onKey}>
      {plate && <span className="srn-toggle-group-plate effect-elevation-raised" data-motion-part="indicator" style={{ transform: `translateX(${plate.left - 2}px)`, width: plate.width }} aria-hidden="true" />}
      {options.map(([id, label, icon], i) => (
        <SrnTooltipWrap key={id} label={label}>
          <button ref={(el) => (refs.current[i] = el)} type="button" role="radio" aria-checked={id === value} aria-label={label} tabIndex={id === value ? 0 : -1}
            className={cx('srn-toggle-group-item', 'motion-feedback-press')} data-motion-part="item" data-selected={id === value || undefined} onClick={() => onChange(id)}>
            <Icon name={icon} className="srn-icon srn-icon--s" />
          </button>
        </SrnTooltipWrap>
      ))}
    </div>
  );
}
const SrnTooltipWrap = ({ children }) => children;

// Serenity settings row (SR-161): the label with a one-line description on the left, the control on the right.
function SettingsRow({ label, description, children, id }) {
  return (
    <div className="srn-settings-item">
      <div className="srn-settings-item-text">
        <span id={id} className="text-body-strong-medium srn-settings-item-label">{label}</span>
        {description && <span className="text-body-small srn-text-secondary">{description}</span>}
      </div>
      <div className="srn-settings-item-control">{children}</div>
    </div>
  );
}

// 3.1 Personalization: Appearance (Theme) and Language, groups Gap/40 apart without cards (SR-160); every setting applies
// at once (SR-163). The theme changes the whole prototype and is kept for the next visit.
export function SettingsPersonalization({ theme, onThemeChange }) {
  const [language, setLanguage] = useState('English');
  return (
    <div className="srn-settings-panel srn-settings-groups">
      <section className="srn-settings-group motion-load-fade" style={{ '--i': 0 }} aria-labelledby="grp-appearance">
        <h2 id="grp-appearance" className="text-label-strong-medium srn-settings-group-title">Appearance</h2>
        <SettingsRow label="Theme" description="Match your device, or keep Solve light or dark"><ThemeToggleGroup value={theme} onChange={onThemeChange} /></SettingsRow>
      </section>
      <section className="srn-settings-group motion-load-fade" style={{ '--i': 1 }} aria-labelledby="grp-language">
        <h2 id="grp-language" className="text-label-strong-medium srn-settings-group-title">Language</h2>
        <SettingsRow label="Language" description="Menus, buttons and answers">
          <div className="srn-settings-select"><SettingsSelect label="Language" hideLabel value={language} options={['English', 'Polski', 'Español', 'Deutsch', 'Français']} onChange={setLanguage} /></div>
        </SettingsRow>
      </section>
    </div>
  );
}

// A page that is not drawn yet in Figma.
export function SettingsEmpty({ page }) {
  return (
    <div className="srn-settings-panel srn-settings-empty motion-enter-fade">
      <Icon name={page.icon} className="srn-icon srn-icon--l srn-text-secondary" />
      <p className="text-body-large srn-text-secondary">{page.label} is not designed yet.</p>
    </div>
  );
}

export function SettingsPage({ pageId, onSaved, header, theme, onThemeChange }) {
  const page = SETTINGS_PAGES.find((x) => x.id === pageId) ?? SETTINGS_PAGES[0];
  return (
    <section key={page.id} className="srn-settings motion-navigate-fade" aria-labelledby="settings-title">
      {header}
      <div className="srn-page-header"><h1 id="settings-title" className="text-subtitle-medium">{page.label}</h1></div>
      {page.id === 'account' ? <SettingsAccount onSaved={onSaved} />
        : page.id === 'personalization' ? <SettingsPersonalization theme={theme} onThemeChange={onThemeChange} />
        : <SettingsEmpty page={page} />}
    </section>
  );
}
