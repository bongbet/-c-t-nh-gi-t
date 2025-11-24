import React, { useState } from 'react';
import { SectionProps } from '../types';

const SectionWrapper: React.FC<SectionProps> = ({ title, children, initialOpen = false }) => {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return (
    <div className="bg-white p-6 mb-4 rounded-lg shadow-md border border-gray-200">
      <button
        className="flex justify-between items-center w-full focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        <svg
          className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>
      {isOpen && <div className="mt-4 border-t border-gray-200 pt-4">{children}</div>}
    </div>
  );
};

export default SectionWrapper;