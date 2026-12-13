export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search businesses, food, tutoring, services…',
  large = false,
  label = 'Search campus businesses',
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form role="search" onSubmit={handleSubmit} className={`cbh-search ${large ? 'cbh-search-lg' : ''}`}>
      <label className="visually-hidden" htmlFor="cbh-search-input">
        {label}
      </label>
      <i className="bi bi-search cbh-search-icon" aria-hidden="true" />
      <input
        id="cbh-search-input"
        type="search"
        className="cbh-search-input"
        value={value}
        maxLength={80}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          className="cbh-search-clear"
          aria-label="Clear search"
          onClick={() => {
            onChange('');
            onSubmit?.('');
          }}
        >
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}

export function CategoryChip({ label, selected, onClick }) {
  return (
    <button type="button" className="cbh-chip" aria-pressed={selected} onClick={onClick}>
      {label}
    </button>
  );
}
