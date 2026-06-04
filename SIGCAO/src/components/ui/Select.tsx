interface SelectProps {
  label?: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  placeholder?: string;
  error?: string;
}

export function Select({ label, options, value, onChange, onBlur, placeholder, error }: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-[#4a5e7a] text-[14px] font-medium mb-2">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        className={`w-full h-12 bg-white border-[1.5px] rounded-[10px] px-4 text-[14px] text-[#1a2e50] focus:outline-none focus:ring-4 transition-all appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjOGRhMGJhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg==')] bg-no-repeat bg-[right_1rem_center] ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10'
            : 'border-[#dce5f0] focus:border-[#2952b3] focus:ring-[#2952b3]/10'
        }`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
