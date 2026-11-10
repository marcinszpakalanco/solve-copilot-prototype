import React from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { Icon } from './Icon.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Serenity Button over the React Aria Button. Props as on the Serenity page (get_component "Button"):
// variant solid | outlined | ghost | subtle, tone primary | secondary, size xs | s | m, isRounded, iconLeading, iconTrailing.
export function Button({ variant = 'solid', tone = 'primary', size = 'm', isRounded = true, iconLeading, iconTrailing, className, children, isPending, ...props }) {
  // isPending: Feedback/Pending swaps the label for the spinner in place, so the button keeps its width.
  const content = isPending === undefined ? children : (
    <span className="motion-feedback-pending"><span data-motion-part="label">{children}</span><span className="srn-spinner srn-spinner--on-solid motion-loop-spin" data-motion-part="spinner" /></span>
  );
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      aria-busy={isPending || undefined}
      className={({ isFocusVisible }) =>
        cx('srn-button', `srn-button--${variant}`, `srn-tone--${tone}`, `srn-size--${size}`, isRounded && 'srn-rounded',
          size === 's' || size === 'xs' ? 'text-label-small' : 'text-label-medium',
          'motion-feedback-press', isFocusVisible && 'effect-focus-neutral', className)
      }
    >
      {iconLeading && <Icon name={iconLeading} />}
      {content}
      {iconTrailing && <Icon name={iconTrailing} />}
    </AriaButton>
  );
}
