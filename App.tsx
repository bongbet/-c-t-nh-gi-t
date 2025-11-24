import React, { useState, useEffect, useCallback, useMemo } from 'react';
import InputGroup from './components/InputGroup';
import CheckboxWithInput from './components/CheckboxWithInput';
import SectionWrapper from './components/SectionWrapper';
import PropertyDataManager from './components/PropertyDataManager'; // Import new component
import { CalculationState, Factor } from './types';
import { DEDUCTION_FACTORS, ADDITION_FACTORS, HOUSE_AGE_DEPRECIATION_RANGES } from './constants';


type ContentView = 'calculator' | 'propertyManager';

const App: React.FC = () => {
  const [state, setState] = useState<CalculationState>({
    landPriceSource1: '',
    landPriceSource2: '',
    landPriceSource3: '',
    landPriceEstimate: null,
    initialConstructionCost: '',
    houseAgeYears: '',
    constructionValuePercentage: null,
    remainingConstructionValue: null,
    finalMarketPriceEstimate: null,
    negotiationTargetMin: null,
    negotiationTargetMax: null,
    selectedDeductionFactors: {},
    selectedAdditionFactors: {},
    totalDeductionPercentage: 0,
    totalAdditionPercentage: 0,
    adjustedPrice: null,
    totalLandAreaInput: '', // New: Initialize for total land area calculation
    calculatedTotalLandValue: null, // New: Initialize for calculated total land value
    ownerAskingPrice: '', // New: Initialize for owner's asking price
    ownerLandArea: '', // New: Initialize for owner's land area
    ownerPricePerSquareMeter: null, // New: Initialize for owner's price per square meter
  });

  const [currentView, setCurrentView] = useState<ContentView>('calculator'); // New state for view management

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value === '' ? '' : parseFloat(value),
    }));
  };

  const handleToggleFactor = useCallback((id: string, isChecked: boolean, type: Factor['type']) => {
    setState((prevState) => ({
      ...prevState,
      [`selected${type === 'deduction' ? 'Deduction' : 'Addition'}Factors`]: {
        ...prevState[`selected${type === 'deduction' ? 'Deduction' : 'Addition'}Factors`],
        [id]: isChecked ? (type === 'deduction' ? (DEDUCTION_FACTORS.find(f => f.id === id)?.minPercentage || 0) : (ADDITION_FACTORS.find(f => f.id === id)?.minPercentage || 0)) : undefined,
      },
    }));
  }, []);

  const handlePercentageChange = useCallback((id: string, percentage: number | undefined, type: Factor['type']) => {
    setState((prevState) => ({
      ...prevState,
      [`selected${type === 'deduction' ? 'Deduction' : 'Addition'}Factors`]: {
        ...prevState[`selected${type === 'deduction' ? 'Deduction' : 'Addition'}Factors`],
        [id]: percentage,
      },
    }));
  }, []);

  // Step 2: Calculate Land Price Estimate
  useEffect(() => {
    const prices = [state.landPriceSource1, state.landPriceSource2, state.landPriceSource3]
      .filter((p): p is number => typeof p === 'number' && !isNaN(p) && p > 0)
      .sort((a, b) => a - b);

    let estimate: number | null = null;
    if (prices.length >= 2) {
      const lowest = prices[0];
      const sum = prices.reduce((acc, p) => acc + p, 0);
      const average = sum / prices.length;
      estimate = (lowest + average) / 2;
    } else if (prices.length === 1) {
      estimate = prices[0]; // If only one valid price, use it as a basic estimate
    }

    setState((prevState) => ({ ...prevState, landPriceEstimate: estimate }));
  }, [state.landPriceSource1, state.landPriceSource2, state.landPriceSource3]);


  // Step 3: Calculate Remaining Construction Value
  useEffect(() => {
    const houseAge = typeof state.houseAgeYears === 'number' ? state.houseAgeYears : 0;
    const initialCost = typeof state.initialConstructionCost === 'number' ? state.initialConstructionCost : 0;

    let depreciationPercentage: number | null = null;
    let remainingValue: number | null = null;

    if (houseAge > 0 && initialCost > 0) {
      const range = HOUSE_AGE_DEPRECIATION_RANGES.find(
        (r) => houseAge >= r.minYears && houseAge < r.maxYears
      );
      if (range) {
        // Use the average of the min/max percentage for calculation, or a midpoint.
        depreciationPercentage = (range.minPercentage + range.maxPercentage) / 2;
        remainingValue = initialCost * (depreciationPercentage / 100);
      } else if (houseAge >= (HOUSE_AGE_DEPRECIATION_RANGES[2]?.minYears || Infinity)) {
        // Handle >10 years case specifically
        const lastRange = HOUSE_AGE_DEPRECIATION_RANGES[2];
        depreciationPercentage = (lastRange.minPercentage + lastRange.maxPercentage) / 2;
        remainingValue = initialCost * (depreciationPercentage / 100);
      }
    }
    setState((prevState) => ({
      ...prevState,
      constructionValuePercentage: depreciationPercentage,
      remainingConstructionValue: remainingValue,
    }));
  }, [state.houseAgeYears, state.initialConstructionCost]);


  // Step 4 & 5: Calculate total adjustment percentages
  useEffect(() => {
    const totalDeduction = Object.values(state.selectedDeductionFactors)
      .filter((p): p is number => typeof p === 'number')
      .reduce((sum, p) => sum + p, 0);

    const totalAddition = Object.values(state.selectedAdditionFactors)
      .filter((p): p is number => typeof p === 'number')
      .reduce((sum, p) => sum + p, 0);

    setState((prevState) => ({
      ...prevState,
      totalDeductionPercentage: totalDeduction,
      totalAdditionPercentage: totalAddition,
    }));
  }, [state.selectedDeductionFactors, state.selectedAdditionFactors]);


  // Final Price Calculation
  const calculateFinalPrice = useCallback(() => {
    const landPrice = state.landPriceEstimate || 0;
    // const constructionValue = state.remainingConstructionValue || 0; // Removed as per user request

    let marketPrice = landPrice; // Only consider land price

    if (marketPrice > 0) {
      const combinedAdjustment = (state.totalAdditionPercentage - state.totalDeductionPercentage) / 100;
      const adjustedPrice = marketPrice * (1 + combinedAdjustment);

      setState((prevState) => ({
        ...prevState,
        finalMarketPriceEstimate: marketPrice,
        adjustedPrice: adjustedPrice,
        negotiationTargetMin: adjustedPrice * 0.93, // Market Price - 7%
        negotiationTargetMax: adjustedPrice * 0.97, // Market Price - 3%
      }));
    } else {
      setState((prevState) => ({
        ...prevState,
        finalMarketPriceEstimate: null,
        adjustedPrice: null,
        negotiationTargetMin: null,
        negotiationTargetMax: null,
      }));
    }
  }, [
    state.landPriceEstimate,
    state.totalAdditionPercentage,
    state.totalDeductionPercentage,
  ]);

  // Trigger final price calculation when relevant dependencies change
  useEffect(() => {
    calculateFinalPrice();
  }, [calculateFinalPrice]);

  // New: Calculate Total Land Value
  useEffect(() => {
    const totalArea = typeof state.totalLandAreaInput === 'number' ? state.totalLandAreaInput : 0;
    const estimatedPricePerSqM = state.adjustedPrice || 0; // Changed to use adjustedPrice

    if (totalArea > 0 && estimatedPricePerSqM > 0) {
        setState(prevState => ({
            ...prevState,
            calculatedTotalLandValue: totalArea * estimatedPricePerSqM,
        }));
    } else {
        setState(prevState => ({
            ...prevState,
            calculatedTotalLandValue: null,
        }));
    }
  }, [state.totalLandAreaInput, state.adjustedPrice]);

  // New: Calculate Owner's Price Per Square Meter
  useEffect(() => {
    const askingPrice = typeof state.ownerAskingPrice === 'number' ? state.ownerAskingPrice : 0;
    const landArea = typeof state.ownerLandArea === 'number' ? state.ownerLandArea : 0;

    let pricePerSqM: number | null = null;
    if (askingPrice > 0 && landArea > 0) {
      pricePerSqM = askingPrice / landArea;
    }

    setState(prevState => ({
      ...prevState,
      ownerPricePerSquareMeter: pricePerSqM,
    }));
  }, [state.ownerAskingPrice, state.ownerLandArea]);


  const formatCurrency = (amount: number | null): string => {
    if (amount === null || isNaN(amount)) {
      return 'N/A';
    }
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };


  return (
    <div className="container mx-auto p-4 bg-blue-50 min-h-screen">
      <h1 className="text-4xl font-extrabold text-center text-gray-900 mb-8 mt-4">
        Công Cụ Ước Tính Giá Đất
      </h1>

      <div className="flex justify-center mb-6 space-x-4">
        <button
          onClick={() => setCurrentView('calculator')}
          className={`px-6 py-3 rounded-lg shadow-md font-semibold transition duration-150 ease-in-out transform ${
            currentView === 'calculator' ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:scale-105' : 'bg-gray-200 text-gray-800 hover:bg-gray-300 hover:shadow-md hover:scale-105'
          }`}
          aria-pressed={currentView === 'calculator'}
        >
          Ước tính Giá đất
        </button>
        <button
          onClick={() => setCurrentView('propertyManager')}
          className={`px-6 py-3 rounded-lg shadow-md font-semibold transition duration-150 ease-in-out transform ${
            currentView === 'propertyManager' ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:scale-105' : 'bg-gray-200 text-gray-800 hover:bg-gray-300 hover:shadow-md hover:scale-105'
          }`}
          aria-pressed={currentView === 'propertyManager'}
        >
          Quản lý Bất động sản
        </button>
      </div>

      {currentView === 'calculator' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            {/* NEW PART - GIA CHU NHA */}
            <SectionWrapper title="1. Giá Chủ Nhà" initialOpen={true}>
              <p className="text-sm text-gray-600 mb-4">
                Nhập giá tiền và diện tích chủ nhà cung cấp để biết giá trên mỗi mét vuông.
              </p>
              <InputGroup
                label="Giá chủ nhà rao bán (tổng tiền)"
                id="ownerAskingPrice"
                name="ownerAskingPrice"
                type="number"
                value={state.ownerAskingPrice}
                onChange={handleInputChange}
                unit="VND"
                min="0"
              />
              <InputGroup
                label="Diện tích đất chủ nhà rao bán (m²)"
                id="ownerLandArea"
                name="ownerLandArea"
                type="number"
                value={state.ownerLandArea}
                onChange={handleInputChange}
                unit="m²"
                min="0"
              />
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Giá chủ nhà mỗi m²: {formatCurrency(state.ownerPricePerSquareMeter)}
              </div>
            </SectionWrapper>

            {/* PHẦN 1 – TÍNH GIÁ ĐẤT */}
            <SectionWrapper title="2. Ước tính Giá đất" initialOpen={true}>
              <p className="text-sm text-gray-600 mb-4">
                Nhập giá từ 3 nguồn để ước tính giá đất thị trường. Giá ước tính sẽ là (Giá thấp nhất + Giá trung bình) / 2.
              </p>
              <InputGroup
                label="Giá giao dịch thật (hoặc hỏi dân/môi giới)"
                id="landPriceSource1"
                name="landPriceSource1"
                type="number"
                value={state.landPriceSource1}
                onChange={handleInputChange}
                unit="VND"
                min="0"
              />
              <InputGroup
                label="Giá rao (thường cao hơn thị trường 10-20%)"
                id="landPriceSource2"
                name="landPriceSource2"
                type="number"
                value={state.landPriceSource2}
                onChange={handleInputChange}
                unit="VND"
                min="0"
              />
              <InputGroup
                label="Giá bán thành công 3-6 tháng gần nhất"
                id="landPriceSource3"
                name="landPriceSource3"
                type="number"
                value={state.landPriceSource3}
                onChange={handleInputChange}
                unit="VND"
                min="0"
              />
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Giá đất ước tính: {formatCurrency(state.landPriceEstimate)}
              </div>
            </SectionWrapper>

            {/* PHẦN 2 – TÍNH GIÁ NHÀ (XÂY SẴN) - Retained for context/user input, but not included in final market price */}
            <SectionWrapper title="3. Giá trị xây dựng còn lại (Để tham khảo)" initialOpen={true}>
              <p className="text-sm text-gray-600 mb-4">
                Thông tin này được dùng để đánh giá tài sản, nhưng không cộng vào giá đất thị trường ước tính cuối cùng.
              </p>
              <InputGroup
                label="Chi phí xây dựng ban đầu (ước tính)"
                id="initialConstructionCost"
                name="initialConstructionCost"
                type="number"
                value={state.initialConstructionCost}
                onChange={handleInputChange}
                unit="VND"
                min="0"
                helperText="Tổng chi phí xây dựng khi nhà mới hoàn thành."
              />
              <InputGroup
                label="Tuổi của nhà (số năm)"
                id="houseAgeYears"
                name="houseAgeYears"
                type="number"
                value={state.houseAgeYears}
                onChange={handleInputChange}
                unit="năm"
                min="0"
              />
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Giá trị xây dựng còn lại ({state.constructionValuePercentage ? state.constructionValuePercentage.toFixed(0) : 'N/A'}%): {formatCurrency(state.remainingConstructionValue)}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                (Nhà 1-5 năm: 70-90% giá trị; Nhà 5-10 năm: 50-70%; Nhà &gt;10 năm: 30-40%)
              </p>
            </SectionWrapper>

            {/* PHẦN 4 & 5 – YẾU TỐ ĐIỀU CHỈNH */}
            <SectionWrapper title="4. Yếu tố giảm giá (Trừ)" initialOpen={false}>
              <p className="text-sm text-gray-600 mb-4">
                Chọn các yếu tố làm giảm giá trị của bất động sản và nhập % điều chỉnh.
              </p>
              <div className="space-y-2">
                {DEDUCTION_FACTORS.map((factor) => (
                  <CheckboxWithInput
                    key={factor.id}
                    factor={factor}
                    isChecked={state.selectedDeductionFactors[factor.id] !== undefined}
                    onToggle={(id, checked) => handleToggleFactor(id, checked, 'deduction')}
                    onPercentageChange={(id, percentage) => handlePercentageChange(id, percentage, 'deduction')}
                    selectedPercentage={state.selectedDeductionFactors[factor.id]}
                  />
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Tổng % giảm giá: {state.totalDeductionPercentage.toFixed(1)}%
              </div>
            </SectionWrapper>

            <SectionWrapper title="5. Yếu tố tăng giá (Cộng)" initialOpen={false}>
              <p className="text-sm text-gray-600 mb-4">
                Chọn các yếu tố làm tăng giá trị của bất động sản và nhập % điều chỉnh.
              </p>
              <div className="space-y-2">
                {ADDITION_FACTORS.map((factor) => (
                  <CheckboxWithInput
                    key={factor.id}
                    factor={factor}
                    isChecked={state.selectedAdditionFactors[factor.id] !== undefined}
                    onToggle={(id, checked) => handleToggleFactor(id, checked, 'addition')}
                    onPercentageChange={(id, percentage) => handlePercentageChange(id, percentage, 'addition')}
                    selectedPercentage={state.selectedAdditionFactors[factor.id]}
                  />
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Tổng % tăng giá: {state.totalAdditionPercentage.toFixed(1)}%
              </div>
            </SectionWrapper>
          </div>

          {/* Cột kết quả */}
          <div>
            {/* Tổng kết và Chốt DEAL */}
            <SectionWrapper title="6. Tổng kết & Chốt Deal" initialOpen={true}>
              <p className="text-xl font-bold text-gray-800 mb-4">
                Giá trị đất chưa điều chỉnh: {formatCurrency(state.landPriceEstimate || 0)}
              </p>
              <p className="text-xl font-bold text-gray-800 mb-4">
                Tổng điều chỉnh: {((state.totalAdditionPercentage - state.totalDeductionPercentage)).toFixed(1)}%
              </p>
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-lg shadow-xl mb-6" aria-live="polite">
                <h3 className="text-2xl font-bold mb-2">Giá đất thị trường ước tính (sau điều chỉnh):</h3>
                <p className="text-4xl font-extrabold">{formatCurrency(state.adjustedPrice)}</p>
              </div>

              <div className="p-4 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-md mb-6" role="note">
                <h3 className="font-bold text-xl mb-2">Mục tiêu đàm phán:</h3>
                <p className="text-lg">
                  Để giá = <span className="font-semibold">{formatCurrency(state.negotiationTargetMin)}</span>
                </p>
                <p className="text-lg">
                  Mục tiêu = <span className="font-semibold">{formatCurrency(state.adjustedPrice)}</span>
                </p>
                <p className="text-sm mt-2">
                  (Đừng bao giờ mua ở giá rao. Quy tắc 80/20 khi thương lượng: Để giá = Giá thị trường – 3 đến 7%)
                </p>
              </div>
            </SectionWrapper>

            {/* PHẦN 7 – TÍNH TỔNG GIÁ TRỊ ĐẤT */}
            <SectionWrapper title="7. Tính Tổng Giá trị Đất" initialOpen={true}>
              <p className="text-sm text-gray-600 mb-4">
                Nhập tổng diện tích đất bạn muốn tính, hệ thống sẽ nhân với giá đất thị trường ước tính (đã điều chỉnh) để ra tổng giá trị.
              </p>
              <InputGroup
                label="Tổng Diện tích đất cần tính (m²)"
                id="totalLandAreaInput"
                name="totalLandAreaInput"
                type="number"
                value={state.totalLandAreaInput}
                onChange={handleInputChange}
                unit="m²"
                min="0"
              />
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Giá đất thị trường ước tính mỗi m² (đã điều chỉnh): {formatCurrency(state.adjustedPrice)}
              </div>
              <div className="mt-4 p-3 bg-blue-100 border border-blue-300 rounded-md text-blue-800 font-semibold" aria-live="polite">
                Tổng Giá trị Đất: <span className="text-green-800">{formatCurrency(state.calculatedTotalLandValue)}</span>
              </div>
            </SectionWrapper>
          </div>
        </div>
      ) : (
        <PropertyDataManager formatCurrency={formatCurrency} />
      )}
      <div className="flex items-center justify-center pt-8 pb-4">
        <p className="text-gray-500 text-sm">
          Powered by BHK HOME
        </p>
      </div>
    </div>
  );
};

export default App;