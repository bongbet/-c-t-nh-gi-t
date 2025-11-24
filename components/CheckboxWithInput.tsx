import React from 'react';
import { CheckboxWithInputProps } from '../types';

const CheckboxWithInput: React.FC<CheckboxWithInputProps> = ({
  factor,
  isChecked,
  onToggle,
  onPercentageChange,
  selectedPercentage,
}) => {
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    onToggle(factor.id, checked);
    if (!checked) {
      onPercentageChange(factor.id, undefined); // Clear percentage if unchecked
    } else {
      // Set to default (e.g., min percentage) if checked
      onPercentageChange(factor.id, factor.minPercentage);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value >= factor.minPercentage && value <= factor.maxPercentage) {
      onPercentageChange(factor.id, value);
    } else if (e.target.value === '') {
      onPercentageChange(factor.id, undefined); // Allow clearing input
    }
  };

  return (
    <div className="flex items-center space-x-2 py-2 border-b border-gray-200 last:border-b-0">
      <input
        type="checkbox"
        id={factor.id}
        checked={isChecked}
        onChange={handleCheckboxChange}
        className="form-checkbox h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
      />
      <label htmlFor={factor.id} className="flex-1 text-sm text-gray-800 cursor-pointer">
        {factor.label} <span className="text-xs text-gray-500">({factor.description})</span>
      </label>
      {isChecked && (
        <div className="flex items-center">
          <input
            type="number"
            value={selectedPercentage !== undefined ? selectedPercentage : ''}
            onChange={handleInputChange}
            min={factor.minPercentage}
            max={factor.maxPercentage}
            step="0.5"
            placeholder={`${factor.minPercentage}-${factor.maxPercentage}`}
            className="w-24 text-center border-gray-300 rounded-md py-1 text-sm focus:border-blue-500 focus:ring-blue-500"
          />
          <span className="ml-1 text-gray-700">%</span>
        </div>
      )}
    </div>
  );
};

export default CheckboxWithInput;