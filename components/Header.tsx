
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center mb-20 pt-10">
      <h1 className="text-5xl sm:text-6xl md:text-7xl font-black mb-6 tracking-tighter">
        <span className="text-pink-500 italic block sm:inline drop-shadow-[0_0_15px_rgba(236,72,153,0.3)]">Catastrophic</span> 
        <span className="text-white sm:ml-4 antialiased">Nymphology</span>
      </h1>
      <div className="flex items-center justify-center gap-6">
        <span className="h-px w-12 bg-gradient-to-r from-transparent to-gray-700"></span>
        <p className="text-[11px] font-black text-gray-500 uppercase tracking-[0.5em] opacity-90">
          Studio for Erotic Theology & Metabolic Truth
        </p>
        <span className="h-px w-12 bg-gradient-to-l from-transparent to-gray-700"></span>
      </div>
    </header>
  );
};
