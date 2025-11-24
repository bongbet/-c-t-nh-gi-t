// Add React import for React types
import React from 'react';

export interface Factor {
  id: string;
  label: string;
  minPercentage: number;
  maxPercentage: number;
  type: 'deduction' | 'addition';
  description: string;
}

export interface CalculationState {
  // Part 1: Land Price Estimation
  landPriceSource1: number | '';
  landPriceSource2: number | '';
  landPriceSource3: number | '';
  landPriceEstimate: number | null; // (Lowest + Average) / 2

  // Part 2: House Price Calculation
  initialConstructionCost: number | ''; // This is the *original* construction cost (now can be derived)
  houseAgeYears: number | '';
  constructionValuePercentage: number | null; // e.g., 0.7 for 70%
  remainingConstructionValue: number | null; // initialConstructionCost * constructionValuePercentage

  // Part 3: Negotiation (derived from final market price)
  finalMarketPriceEstimate: number | null;
  negotiationTargetMin: number | null; // finalMarketPriceEstimate * 0.93
  negotiationTargetMax: number | null; // finalMarketPriceEstimate * 0.97

  // Part 4 & 5: Adjustments
  selectedDeductionFactors: { [key: string]: number | undefined }; // Factor ID to selected percentage
  selectedAdditionFactors: { [key: string]: number | undefined }; // Factor ID to selected percentage
  totalDeductionPercentage: number;
  totalAdditionPercentage: number;
  adjustedPrice: number | null;

  // Part 6: Total Land Value Calculation
  totalLandAreaInput: number | '';
  calculatedTotalLandValue: number | null;

  // New Part: Owner Asking Price
  ownerAskingPrice: number | '';
  ownerLandArea: number | '';
  ownerPricePerSquareMeter: number | null;
}

export interface InputGroupProps {
  label: string;
  id: string;
  name: string; // Add name property
  type?: string;
  value: number | string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void; // Update to handle select
  placeholder?: string;
  unit?: string;
  min?: string;
  max?: string;
  step?: string;
  disabled?: boolean;
  options?: { value: string; label: string }[]; // For select inputs
  helperText?: string; // New: Optional helper text for the input
}

export interface CheckboxWithInputProps {
  factor: Factor;
  isChecked: boolean;
  onToggle: (id: string, isChecked: boolean) => void;
  onPercentageChange: (id: string, percentage: number | undefined) => void;
  selectedPercentage: number | undefined;
}

export interface SectionProps {
  title: string;
  children: React.ReactNode;
  initialOpen?: boolean;
}

export interface Property {
  id: string;
  district: string;
  streetAlley: string;
  landArea: number | '';
  houseArea: number | ''; 
  landPrice: number | '';
  houseAge: number | '';
  initialConstructionCost: number | '';
  finalMarketPrice: number | '';
}

export interface PropertyDataManagerProps {
  formatCurrency: (amount: number | null) => string;
}