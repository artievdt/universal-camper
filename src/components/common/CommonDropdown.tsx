'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface DropdownOption {
  label: string;
  value: string;
}

interface CommonDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
  clearable?: boolean;
}

export function CommonDropdown({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  ariaLabel,
  className = '',
  disabled = false,
  clearable = true,
}: CommonDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`group flex w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? 'border-primary bg-surface shadow-sm'
            : selectedOption
              ? 'border-primary/40 bg-primary/5 font-medium text-ink'
              : 'border-border bg-canvas text-ink hover:border-ink/30 hover:bg-surface'
        }`}
      >
        <span className={`truncate ${selectedOption ? 'text-ink' : 'text-ink-muted'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <div className="flex shrink-0 items-center gap-1">
          {clearable && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Clear ${ariaLabel}`}
              onClick={(e) => {
                e.stopPropagation();
                handleSelect('');
              }}
              className="rounded-md p-0.5 text-ink-muted transition hover:bg-border/60 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}

          <ChevronDown
            className={`h-4 w-4 text-ink-muted transition-transform duration-200 group-hover:text-ink ${
              open ? 'rotate-180 text-primary' : ''
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-border bg-surface p-1.5 shadow-lg ring-1 ring-black/5"
        >
          {/* Default / All Option */}
          <li role="option" aria-selected={value === ''}>
            <button
              type="button"
              onClick={() => handleSelect('')}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                value === ''
                  ? 'bg-primary/10 font-semibold text-primary'
                  : 'text-ink-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              <span>{placeholder}</span>
              {value === '' && <Check className="h-4 w-4 text-primary" />}
            </button>
          </li>

          <div className="my-1 border-t border-border/60" />

          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                    isSelected
                      ? 'bg-primary/10 font-semibold text-primary'
                      : 'text-ink hover:bg-canvas'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
