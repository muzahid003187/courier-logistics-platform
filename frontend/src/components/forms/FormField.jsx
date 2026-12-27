export function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  required = false,
  disabled = false,
  hint,
  min,
  max,
  step,
  list,
}) {
  return (
    <div className="form-control w-full">
      {label && (
        <label htmlFor={name} className="label py-1">
          <span className="label-text font-medium text-sm">
            {label} {required && <span className="text-error">*</span>}
          </span>
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        list={list}
        className={`input input-bordered w-full rounded-xl text-sm ${
          error ? 'input-error' : ''
        }`}
      />
      {error ? (
        <span className="text-xs text-error mt-1">{error}</span>
      ) : hint ? (
        <span className="text-xs text-base-content/50 mt-1">{hint}</span>
      ) : null}
    </div>
  );
}

export function FormSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required = false,
  disabled = false,
  placeholder,
}) {
  return (
    <div className="form-control w-full">
      {label && (
        <label htmlFor={name} className="label py-1">
          <span className="label-text font-medium text-sm">
            {label} {required && <span className="text-error">*</span>}
          </span>
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        className={`select select-bordered w-full rounded-xl text-sm ${
          error ? 'select-error' : ''
        }`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-error mt-1">{error}</span>}
    </div>
  );
}

export function FormTextarea({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  rows = 3,
  required = false,
  disabled = false,
}) {
  return (
    <div className="form-control w-full">
      {label && (
        <label htmlFor={name} className="label py-1">
          <span className="label-text font-medium text-sm">
            {label} {required && <span className="text-error">*</span>}
          </span>
        </label>
      )}
      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`textarea textarea-bordered w-full rounded-xl text-sm ${
          error ? 'textarea-error' : ''
        }`}
      />
      {error && <span className="text-xs text-error mt-1">{error}</span>}
    </div>
  );
}
