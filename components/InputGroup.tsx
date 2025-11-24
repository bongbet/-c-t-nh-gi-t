import React from 'react';
import { InputGroupProps } from '../types';

const InputGroup: React.FC<InputGroupProps> = ({
  label,
  id,
  name, // Add name to props destructuring
  type = 'text',
  value,
  onChange,
  placeholder,
  unit,
  min,
  max,
  step,
  disabled = false,
  options, // New prop for select options
  helperText, // New prop for helper text
}) => {
  const inputClassName = `block w-full rounded-md border-gray-300 py-2 pl-3 ${unit ? 'pr-10' : 'pr-3'} focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'border'}`;

  const renderInput = () => {
    if (options) {
      return (
        <select
          id={id}
          name={name} // Use the name prop
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={inputClassName}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    } else {
      return (
        <input
          type={type}
          id={id}
          name={name} // Use the name prop
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className={inputClassName}
        />
      );
    }
  };

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="relative rounded-md shadow-sm">
        {renderInput()}
        {unit && !options && ( // Only show unit for non-select inputs
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span className="text-gray-500 sm:text-sm">{unit}</span>
          </div>
        )}
      </div>
      {helperText && (
        <p className="mt-1 text-sm text-gray-500" id={`${id}-helper-text`}>
          {helperText}
        </p>
      )}
    </div>
  );
};

export default InputGroup;