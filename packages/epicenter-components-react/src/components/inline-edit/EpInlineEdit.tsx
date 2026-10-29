import { ArrowTurnBackward } from '@ericpitcock/epicenter-icons-react/ArrowTurnBackward.jsx';
import React, { useCallback, useRef, useState, useEffect, ReactNode, KeyboardEvent, FocusEvent, MouseEvent } from 'react';

import { EpButton } from '../button/EpButton';

export interface EpInlineEditProps {
  /** If true, disables editing. */
  disabled?: boolean;
  /** Optional icon displayed on the left side of the editable text */
  iconLeft?: ReactNode;
  /** Callback when the value changes */
  onChange?: (value: string) => void;
  /** Callback when the value is saved */
  onSave?: (value: string) => void;
  /** The current value of the editable text */
  value: string;
}

const escKeyIcon = (
  <svg
    width="21"
    height="12"
    viewBox="0 0 28 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="0.5" y="0.5" width="27" height="15" rx="2" stroke="currentColor" />
    <text
      x="14"
      y="11.5"
      textAnchor="middle"
      fill="currentColor"
      fontSize="9"
      fontFamily="sans-serif"
      fontWeight="500"
      letterSpacing="1"
    >ESC</text>
  </svg>
);

/**
 * EpInlineEdit - An inline editable text component
 */
export const EpInlineEdit: React.FC<EpInlineEditProps> = ({
  disabled = false,
  value,
  onSave,
  onChange,
  iconLeft,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  // Read synchronously by the focus handlers, which can run back to back
  // before a re-render
  const isEditingRef = useRef(false);
  const originalValueRef = useRef('');
  const [hasChanged, setHasChanged] = useState(false);

  const setEditing = useCallback((editing: boolean) => {
    isEditingRef.current = editing;
    setIsEditing(editing);
  }, []);

  const onFocus = useCallback(() => {
    // Coming back from the Save or Cancel button is the same edit
    if (isEditingRef.current) return;

    setEditing(true);
    // The text, not the value prop: after a keyboard Save focus comes back
    // here before the parent has re-rendered with the saved value
    originalValueRef.current = contentRef.current?.textContent ?? value;
    setHasChanged(false);
  }, [value, setEditing]);

  const onInput = useCallback(() => {
    const current = contentRef.current?.textContent ?? '';
    setHasChanged(current !== originalValueRef.current);
  }, []);

  const save = useCallback(() => {
    const newValue = contentRef.current?.textContent ?? '';
    onChange?.(newValue);
    setEditing(false);
    setHasChanged(false);
    onSave?.(newValue);
  }, [onChange, onSave, setEditing]);

  const cancel = useCallback(() => {
    if (contentRef.current) {
      contentRef.current.textContent = originalValueRef.current;
    }
    onChange?.(originalValueRef.current);
    setEditing(false);
    setHasChanged(false);
  }, [onChange, setEditing]);

  // Leaving the component commits a change. Focus moving between the text and
  // its own buttons is still the same edit, so the buttons can be tabbed to.
  // React's onBlur bubbles, so on the root it is focusout.
  const onBlur = useCallback((event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return;
    if (!isEditingRef.current) return;

    const current = contentRef.current?.textContent ?? '';
    if (current !== originalValueRef.current) {
      save();
    } else {
      setEditing(false);
    }
  }, [save, setEditing]);

  // A mouse click leaves focus in the text (the buttons prevent mousedown), so
  // the edit ends by blurring it. From the keyboard, focus is on the button,
  // which is about to unmount; it goes back to the text instead of the page.
  const finish = useCallback(() => {
    if (document.activeElement === contentRef.current) {
      contentRef.current?.blur();
    } else {
      contentRef.current?.focus();
    }
  }, []);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && event.target === contentRef.current) {
      event.preventDefault();
      contentRef.current?.blur();
    }
    if (event.key === 'Escape' && isEditingRef.current) {
      cancel();
      finish();
    }
  }, [cancel, finish]);

  const onSaveClick = useCallback(() => {
    save();
    finish();
  }, [save, finish]);

  const onCancelClick = useCallback(() => {
    cancel();
    finish();
  }, [cancel, finish]);

  const preventFocus = (event: MouseEvent) => event.preventDefault();

  // Sync contenteditable text when value changes externally
  useEffect(() => {
    if (contentRef.current && contentRef.current.textContent !== value) {
      contentRef.current.textContent = value;
    }
  }, [value]);

  const classes = [
    'ep-inline-edit',
    isEditing && 'ep-inline-edit--editing',
    disabled && 'ep-inline-edit--disabled',
  ].filter(Boolean).join(' ');

  return (
    <div ref={rootRef} className={classes} onBlur={onBlur} onKeyDown={onKeyDown}>
      {iconLeft != null && (
        <span className="ep-inline-edit__icon">{iconLeft}</span>
      )}
      <div
        ref={contentRef}
        className="ep-inline-edit__content"
        contentEditable={!disabled}
        spellCheck={false}
        suppressContentEditableWarning
        onFocus={onFocus}
        onInput={onInput}
      >
        {value}
      </div>
      {isEditing && hasChanged && (
        <div className="ep-inline-edit__actions ep-flex gap-10">
          <EpButton
            className="ep-button-var--ghost"
            size="small"
            iconRight={<ArrowTurnBackward style={{ '--ep-icon-width': '1.4rem', '--ep-icon-height': '1.4rem' } as React.CSSProperties} />}
            onMouseDown={preventFocus}
            onClick={onSaveClick}
          >
            Save
          </EpButton>
          <EpButton
            className="ep-button-var--ghost"
            size="small"
            iconRight={escKeyIcon}
            onMouseDown={preventFocus}
            onClick={onCancelClick}
          >
            Cancel
          </EpButton>
        </div>
      )}
    </div>
  );
};

EpInlineEdit.displayName = 'EpInlineEdit';
