interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-[#e8eef8] text-[#5a7299]',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-red-100 text-red-700'
  };

  return (
    <span className={`inline-block rounded-[20px] px-3 py-1 text-[11px] font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}
