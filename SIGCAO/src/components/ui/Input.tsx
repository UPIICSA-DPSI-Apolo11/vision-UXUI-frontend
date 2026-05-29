interface InputProps {
  label?: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function Input({ label, type = 'text', placeholder, value, onChange }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-[#4a5e7a] text-[14px] font-medium mb-2">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full h-12 bg-white border-[1.5px] border-[#dce5f0] rounded-[10px] px-4 text-[14px] text-[#1a2e50] placeholder:text-[#b0bfd0] focus:outline-none focus:border-[#2952b3] focus:ring-4 focus:ring-[#2952b3]/10 transition-all"
      />
    </div>
  );
}
