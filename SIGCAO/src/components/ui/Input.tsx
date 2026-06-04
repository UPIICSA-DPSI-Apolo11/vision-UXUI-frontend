interface InputProps {
  label?: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  step?: string;
  min?: number | string;
  max?: number | string;
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
}

export function Input({ label, type = 'text', placeholder, value, onChange, onBlur, error, step, min, max, inputMode }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-[#4a5e7a] text-[14px] font-medium mb-2">
          {label}
        </label>
      )}
      <input
        type={type}
        step={step}
        min={min}
        max={max}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        className={`w-full h-12 bg-white border-[1.5px] rounded-[10px] px-4 text-[14px] text-[#1a2e50] placeholder:text-[#b0bfd0] focus:outline-none focus:ring-4 transition-all ${
          error 
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' 
            : 'border-[#dce5f0] focus:border-[#2952b3] focus:ring-[#2952b3]/10'
        }`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
