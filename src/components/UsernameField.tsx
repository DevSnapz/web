import React, { useEffect, useRef, useState } from 'react';
import { checkHandleAvailability, sanitizeUsername, validateUsername } from '../lib/db';

export type HandleCheckStatus =
  | 'idle'
  | 'unchanged'
  | 'invalid'
  | 'checking'
  | 'available'
  | 'taken';

interface UsernameFieldProps {
  id?: string;
  label?: string;
  value: string;
  currentSavedHandle?: string;
  userId?: string;
  active?: boolean;
  onChange: (nextHandle: string) => void;
  onStatusChange?: (status: HandleCheckStatus, errorMessage: string | null) => void;
  compact?: boolean;
}

/** Reusable `@username` input with live sanitization, regex validation, and debounced DB lookup. */
export default function UsernameField({
  id = 'builder-username',
  label = 'Username *',
  value,
  currentSavedHandle,
  userId,
  active = true,
  onChange,
  onStatusChange,
  compact = false,
}: UsernameFieldProps) {
  const [status, setStatus] = useState<HandleCheckStatus>('idle');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    if (!active) return;

    const clean = value.trim().toLowerCase();
    const err = validateUsername(clean);
    if (err) {
      setValidationMsg(err);
      setStatus('invalid');
      onStatusChangeRef.current?.('invalid', err);
      return;
    }

    if (currentSavedHandle && clean === currentSavedHandle.trim().toLowerCase()) {
      setValidationMsg(null);
      setStatus('unchanged');
      onStatusChangeRef.current?.('unchanged', null);
      return;
    }

    setValidationMsg(null);
    setStatus('checking');
    onStatusChangeRef.current?.('checking', null);
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      let available: boolean;
      try {
        available = await checkHandleAvailability(clean, userId);
      } catch {
        if (cancelled) return;
        const message = 'Could not check availability. Try again when saving.';
        setStatus('invalid');
        setValidationMsg(message);
        onStatusChangeRef.current?.('invalid', message);
        return;
      }
      if (cancelled) return;
      const nextStatus: HandleCheckStatus = available ? 'available' : 'taken';
      setStatus(nextStatus);
      onStatusChangeRef.current?.(nextStatus, available ? null : `@${clean} is already taken`);
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, currentSavedHandle, userId, active]);

  return (
    <div>
      <label
        htmlFor={id}
        className={`block font-mono text-[10px] font-semibold uppercase text-black/55 ${
          compact ? 'mb-1' : 'mb-1.5 tracking-[0.14em]'
        }`}
      >
        {label}
      </label>

      <div
        className={`flex items-center border border-black/15 bg-white focus-within:border-[#ff4d00] ${
          compact ? 'rounded-xl px-3.5 py-2' : 'rounded-2xl px-4 py-2.5'
        }`}
      >
        <span className="mr-1 font-mono text-sm font-semibold text-[#ff4d00]">@</span>
        <input
          id={id}
          type="text"
          required
          autoComplete="username"
          spellCheck={false}
          maxLength={24}
          placeholder="your-handle"
          value={value}
          onChange={(e) => onChange(sanitizeUsername(e.target.value))}
          className="w-full bg-transparent font-mono text-sm font-medium text-black placeholder:text-black/30 focus:outline-none"
        />
      </div>

      <div className="mt-1.5 min-h-[18px] font-mono text-[11px]">
        {status === 'invalid' && validationMsg && (
          <span className="text-[#ff4d00]">{validationMsg}</span>
        )}
        {status === 'unchanged' && (
          <span className="text-black/50">Current handle · @{value}</span>
        )}
        {status === 'checking' && (
          <span className="text-black/50">Checking handle availability...</span>
        )}
        {status === 'available' && (
          <span className="text-emerald-700">✓ Available · @{value} is ready to claim</span>
        )}
        {status === 'taken' && (
          <span className="text-[#ff4d00]">× @{value} is already taken by another builder</span>
        )}
      </div>
    </div>
  );
}
