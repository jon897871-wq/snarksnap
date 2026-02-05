import React from 'react';

interface BrutalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  className?: string;
  huge?: boolean;
}

export const BrutalButton: React.FC<BrutalButtonProps> = ({ label, className = '', huge = false, ...props }) => {
  return (
    <button
      className={`
        border-4 border-black bg-white text-black font-bold uppercase cursor-pointer hover:bg-black hover:text-white transition-colors duration-100 rounded-none
        ${huge ? 'text-6xl md:text-8xl py-12 md:py-24 w-full h-[25vh]' : 'text-xl px-8 py-4'}
        ${className}
      `}
      {...props}
    >
      {label}
    </button>
  );
};