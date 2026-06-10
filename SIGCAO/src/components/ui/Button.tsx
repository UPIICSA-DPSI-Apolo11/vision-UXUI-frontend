import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
  disabled?: boolean;
  title?: string;
  className?: string;
}

export function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  title,
  className = ''
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center h-[50px] rounded-[10px] font-semibold text-[15px] transition-all duration-200';

  const variantClasses = {
    primary: 'bg-gradient-to-br from-[#1a3a8a] to-[#2952b3] text-white hover:opacity-90 hover:-translate-y-0.5',
    secondary: 'bg-[#f5f7fa] text-[#1a2e50] hover:bg-[#e8edf5]',
    outline: 'border-2 border-[#2952b3] text-[#2952b3] hover:bg-[#e8eef8]'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${baseClasses} ${variantClasses[variant]} ${fullWidth ? 'w-full' : 'px-8'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
}
