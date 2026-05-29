interface SelectProps {
  label?: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  placeholder?: string;
}

export function Select({ label, options, value, onChange, placeholder }: SelectProps) {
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
        className="w-full h-12 bg-white border-[1.5px] border-[#dce5f0] rounded-[10px] px-4 text-[14px] text-[#1a2e50] focus:outline-none focus:border-[#2952b3] focus:ring-4 focus:ring-[#2952b3]/10 transition-all appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjOGRhMGJhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg==')] bg-no-repeat bg-[right_1rem_center]"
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
    </div>
  );
}
