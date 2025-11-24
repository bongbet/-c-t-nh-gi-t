import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import InputGroup from './InputGroup';
import SectionWrapper from './SectionWrapper';
import { Property, PropertyDataManagerProps } from '../types';
import { HCMC_DISTRICTS } from '../constants';

const LOCAL_STORAGE_KEY = 'hcmc_properties';

type SortColumn = keyof Property | '';
type SortDirection = 'asc' | 'desc';

const PropertyDataManager: React.FC<PropertyDataManagerProps> = ({ formatCurrency }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [currentProperty, setCurrentProperty] = useState<Property>({
    id: '',
    district: '',
    streetAlley: '',
    landArea: '',
    houseArea: '', 
    landPrice: '',
    houseAge: '',
    initialConstructionCost: '',
    finalMarketPrice: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' | '' }>({ message: '', type: '' });
  const [filterDistrict, setFilterDistrict] = useState(''); // New state for district filter
  const [sortColumn, setSortColumn] = useState<SortColumn>('');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  useEffect(() => {
    const storedProperties = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedProperties) {
      setProperties(JSON.parse(storedProperties));
    }
  }, []);

  const savePropertiesToLocalStorage = useCallback((props: Property[]) => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(props));
    setProperties(props);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentProperty((prev) => ({
      ...prev,
      [name]: (['landArea', 'landPrice', 'houseAge', 'initialConstructionCost', 'finalMarketPrice'].includes(name)) && value !== '' ? parseFloat(value) : value,
    }));
  };

  const showFeedback = (message: string, type: 'success' | 'error') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback({ message: '', type: '' }), 3000);
  };

  const validateInputs = () => {
    const { district, streetAlley, landArea, landPrice, houseAge, initialConstructionCost, finalMarketPrice } = currentProperty;
    if (!district || !streetAlley || landArea === '' || landPrice === '' || houseAge === '' || initialConstructionCost === '' || finalMarketPrice === '') {
      showFeedback('Vui lòng điền đầy đủ tất cả các trường.', 'error');
      return false;
    }
    if (typeof landArea !== 'number' || landArea <= 0 ||
        typeof landPrice !== 'number' || landPrice <= 0 ||
        typeof houseAge !== 'number' || houseAge < 0 ||
        typeof initialConstructionCost !== 'number' || initialConstructionCost <= 0 ||
        typeof finalMarketPrice !== 'number' || finalMarketPrice <= 0) {
      showFeedback('Vui lòng nhập giá trị số hợp lệ (lớn hơn 0 cho giá trị tiền, diện tích đất; không âm cho tuổi nhà).', 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;

    if (isEditing) {
      const updatedProperties = properties.map((prop) =>
        prop.id === currentProperty.id ? currentProperty : prop
      );
      savePropertiesToLocalStorage(updatedProperties);
      showFeedback('Đã cập nhật bất động sản thành công!', 'success');
      setIsEditing(false);
    } else {
      const newProperty: Property = { ...currentProperty, id: uuidv4() };
      const newProperties = [...properties, newProperty];
      savePropertiesToLocalStorage(newProperties);
      showFeedback('Đã lưu bất động sản thành công!', 'success');
    }
    resetForm();
  };

  const handleEdit = (property: Property) => {
    setCurrentProperty(property);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top to show form
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bất động sản này?')) {
      const updatedProperties = properties.filter((prop) => prop.id !== id);
      savePropertiesToLocalStorage(updatedProperties);
      showFeedback('Đã xóa bất động sản thành công!', 'success');
      if (currentProperty.id === id) { // If deleting the currently edited item
        resetForm();
      }
    }
  };

  const resetForm = () => {
    setCurrentProperty({
      id: '',
      district: '',
      streetAlley: '',
      landArea: '',
      initialConstructionCost: '',
      finalMarketPrice: '',
      houseArea: '',
      houseAge: '',
      landPrice: '',
    });
    setIsEditing(false);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterDistrict(e.target.value);
  };

  const handleSort = (column: SortColumn) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const sortedAndFilteredProperties = useMemo(() => {
    let currentFilteredProperties = properties;
    if (filterDistrict) {
      currentFilteredProperties = properties.filter(prop => prop.district === filterDistrict);
    }

    if (sortColumn) {
      currentFilteredProperties.sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        }
        // Fallback for mixed types or other cases, treating null/empty as smaller
        if (aValue === '' || aValue === null || aValue === undefined) return sortDirection === 'asc' ? -1 : 1;
        if (bValue === '' || bValue === null || bValue === undefined) return sortDirection === 'asc' ? 1 : -1;
        return 0; // Should not reach here if types are handled
      });
    }
    return currentFilteredProperties;
  }, [properties, filterDistrict, sortColumn, sortDirection]);

  const districtFilterOptions = useMemo(() => {
    return [{ value: '', label: 'Tất cả Quận' }, ...HCMC_DISTRICTS.slice(1)]; // Add 'All Districts' and remove 'Chọn Quận'
  }, []);

  const getSortIndicator = (column: SortColumn) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? ' ▲' : ' ▼';
    }
    return '';
  };

  return (
    <div className="bg-blue-50 p-4">
      <SectionWrapper title="Quản lý Dữ liệu Bất động sản" initialOpen={true}>
        {feedback.message && (
          <div className={`p-3 mb-4 rounded-md ${feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {feedback.message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputGroup
            label="Quận"
            id="district"
            name="district"
            value={currentProperty.district}
            onChange={handleInputChange}
            options={HCMC_DISTRICTS}
          />
          <InputGroup
            label="Đường / Hẻm"
            id="streetAlley"
            name="streetAlley"
            type="text"
            value={currentProperty.streetAlley}
            onChange={handleInputChange}
            placeholder="Ví dụ: Hẻm 4m đường Nguyễn Văn Cừ"
          />
          <InputGroup
            label="Diện tích đất (m²)"
            id="landArea"
            name="landArea"
            type="number"
            value={currentProperty.landArea}
            onChange={handleInputChange}
            unit="m²"
            min="0"
          />
          <InputGroup
            label="Giá đất (VND)"
            id="landPrice"
            name="landPrice"
            type="number"
            value={currentProperty.landPrice}
            onChange={handleInputChange}
            unit="VND"
            min="0"
          />
          <InputGroup
            label="Tuổi nhà (năm)"
            id="houseAge"
            name="houseAge"
            type="number"
            value={currentProperty.houseAge}
            onChange={handleInputChange}
            unit="năm"
            min="0"
          />
          <InputGroup
            label="Chi phí xây dựng ban đầu (VND)"
            id="initialConstructionCost"
            name="initialConstructionCost"
            type="number"
            value={currentProperty.initialConstructionCost}
            onChange={handleInputChange}
            unit="VND"
            min="0"
            helperText="Tổng chi phí xây dựng khi nhà mới hoàn thành."
          />
          <InputGroup
            label="Giá thị trường cuối cùng (VND)"
            id="finalMarketPrice"
            name="finalMarketPrice"
            type="number"
            value={currentProperty.finalMarketPrice}
            onChange={handleInputChange}
            unit="VND"
            min="0"
            helperText="Giá bán cuối cùng (thành công) của bất động sản."
          />

          <div className="md:col-span-2 flex justify-end space-x-2 mt-4">
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-150 ease-in-out"
            >
              {isEditing ? 'Cập nhật Bất động sản' : 'Lưu Bất động sản'}
            </button>
          </div>
        </form>
      </SectionWrapper>

      <SectionWrapper title="Danh sách Bất động sản đã lưu" initialOpen={true}>
        {properties.length === 0 ? (
          <p className="text-gray-600">Chưa có bất động sản nào được lưu.</p>
        ) : (
          <>
            <div className="mb-4">
              <InputGroup
                label="Lọc theo Quận"
                id="filterDistrict"
                name="filterDistrict"
                value={filterDistrict}
                onChange={handleFilterChange}
                options={districtFilterOptions}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('district')}>
                      Quận {getSortIndicator('district')}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('streetAlley')}>
                      Đường/Hẻm {getSortIndicator('streetAlley')}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('landArea')}>
                      Diện tích đất (m²) {getSortIndicator('landArea')}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('landPrice')}>
                      Giá đất {getSortIndicator('landPrice')}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('houseAge')}>
                      Tuổi nhà {getSortIndicator('houseAge')}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('initialConstructionCost')}>
                      Giá XD ban đầu {getSortIndicator('initialConstructionCost')}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('finalMarketPrice')}>
                      Giá thị trường {getSortIndicator('finalMarketPrice')}
                    </th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedAndFilteredProperties.map((prop) => (
                    <tr key={prop.id} className="hover:bg-blue-50 transition duration-150 ease-in-out">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{prop.district}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{prop.streetAlley}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{prop.landArea}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatCurrency(prop.landPrice as number)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{prop.houseAge}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatCurrency(prop.initialConstructionCost as number)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatCurrency(prop.finalMarketPrice as number)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => handleEdit(prop)} className="text-blue-600 hover:text-blue-800 mr-4 transition duration-150 ease-in-out" aria-label={`Sửa bất động sản ${prop.streetAlley}`}>
                          Sửa
                        </button>
                        <button onClick={() => handleDelete(prop.id)} className="text-red-600 hover:text-red-800 transition duration-150 ease-in-out" aria-label={`Xóa bất động sản ${prop.streetAlley}`}>
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </SectionWrapper>
    </div>
  );
};

export default PropertyDataManager;