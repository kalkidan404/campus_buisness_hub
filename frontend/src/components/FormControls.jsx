import { useId, useState } from 'react';

export function FormField({ id, label, helper, error, counter, children }) {
  const errId = error ? `${id}-error` : undefined;
  return (
    <div className="cbh-field">
      {label && (
        <label htmlFor={id} className="cbh-label">
          {label}
        </label>
      )}
      {children}
      <div className="d-flex justify-content-between align-items-start gap-2">
        <div className="flex-grow-1">
          {helper && !error && <div className="cbh-muted small mt-1">{helper}</div>}
          {error && (
            <div id={errId} className="cbh-field-error" role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>
        {counter && <div className="small mt-1 cbh-muted">{counter}</div>}
      </div>
    </div>
  );
}

export function TextInput({ label, helper, error, type = 'text', id: propId, ...props }) {
  const autoId = useId();
  const id = propId || autoId;
  const [showPw, setShowPw] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPw ? 'text' : 'password') : type;

  return (
    <FormField id={id} label={label} helper={helper} error={error}>
      <div className="position-relative">
        <input
          id={id}
          type={inputType}
          className="cbh-input"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          style={isPassword ? { paddingRight: 48 } : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="cbh-icon-btn position-absolute top-50 end-0 translate-middle-y me-1"
            aria-label={showPw ? 'Hide password' : 'Show password'}
            onClick={() => setShowPw((s) => !s)}
          >
            <i className={`bi ${showPw ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
          </button>
        )}
      </div>
    </FormField>
  );
}

export function TextArea({ label, helper, error, maxLength, value = '', id: propId, ...props }) {
  const autoId = useId();
  const id = propId || autoId;
  const len = value ? value.length : 0;
  const counter = maxLength ? `${len}/${maxLength}` : undefined;

  return (
    <FormField id={id} label={label} helper={helper} error={error} counter={counter}>
      <textarea
        id={id}
        className="cbh-textarea"
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </FormField>
  );
}

export function SelectField({ label, helper, error, children, id: propId, ...props }) {
  const autoId = useId();
  const id = propId || autoId;
  return (
    <FormField id={id} label={label} helper={helper} error={error}>
      <select
        id={id}
        className="cbh-select"
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </select>
    </FormField>
  );
}

export function SwitchField({ label, checked, onChange, disabled = false, id: propId }) {
  const autoId = useId();
  const id = propId || autoId;
  return (
    <div className="form-check form-switch d-flex align-items-center gap-2 mb-3">
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="form-check-input"
        style={{ width: 48, height: 26, cursor: disabled ? 'not-allowed' : 'pointer' }}
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <label htmlFor={id} className="form-check-label">
        {label}
      </label>
    </div>
  );
}

export function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div className="cbh-field">
      {label && <span className="cbh-label">{label}</span>}
      <div className="cbh-segmented" role="radiogroup" aria-label={label}>
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={value === opt.value}
            className="cbh-segmented-btn"
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DateField({ label, helper, error, id: propId, ...props }) {
  const autoId = useId();
  const id = propId || autoId;
  return (
    <FormField id={id} label={label} helper={helper} error={error}>
      <input
        id={id}
        type="date"
        className="cbh-input"
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </FormField>
  );
}

export function FileUpload({ label, helper, error, accept = 'image/jpeg,image/png,image/webp', onFileSelect }) {
  const id = useId();
  const [localError, setLocalError] = useState(null);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    setLocalError(null);
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setLocalError('Only JPEG, PNG, or WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLocalError('File must be 5 MB or smaller.');
      return;
    }
    onFileSelect(file);
  };

  return (
    <FormField id={id} label={label} helper={helper || 'JPEG, PNG, or WebP up to 5 MB.'} error={error || localError}>
      <input id={id} type="file" accept={accept} className="cbh-input pt-2" onChange={handleChange} />
    </FormField>
  );
}
