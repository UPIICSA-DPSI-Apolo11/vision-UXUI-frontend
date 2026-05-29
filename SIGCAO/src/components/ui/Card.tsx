import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`bg-[#f5f7fa] rounded-2xl shadow-[0_24px_80px_rgba(10,31,92,0.18)] ${className}`}>
      {children}
    </div>
  );
}
