import { Factor } from './types';

export const DEDUCTION_FACTORS: Factor[] = [
  {
    id: 'smallAlley',
    label: 'Hẻm nhỏ',
    minPercentage: 5,
    maxPercentage: 10,
    type: 'deduction',
    description: 'Trừ 5-10% nếu nhà ở hẻm nhỏ.'
  },
  {
    id: 'deadEndAlley',
    label: 'Hẻm cụt',
    minPercentage: 3,
    maxPercentage: 5,
    type: 'deduction',
    description: 'Trừ 3-5% nếu nhà ở hẻm cụt.'
  },
  {
    id: 'nearDrainOrCorner',
    label: 'Đầu cống/Đầu hồi',
    minPercentage: 5,
    maxPercentage: 7,
    type: 'deduction',
    description: 'Trừ 5-7% nếu gần cống hoặc ở đầu hồi.'
  },
  {
    id: 'irregularPlot',
    label: 'Sổ méo, đất xấu',
    minPercentage: 3,
    maxPercentage: 8,
    type: 'deduction',
    description: 'Trừ 3-8% nếu sổ đỏ không vuông vắn hoặc đất có hình dạng xấu.'
  }
];

export const ADDITION_FACTORS: Factor[] = [
  {
    id: 'carAlley',
    label: 'Hẻm xe hơi',
    minPercentage: 3,
    maxPercentage: 10,
    type: 'addition',
    description: 'Cộng thêm 3-10% nếu có hẻm xe hơi.'
  },
  {
    id: 'cornerLot',
    label: 'Góc 2 mặt tiền',
    minPercentage: 3,
    maxPercentage: 10,
    type: 'addition',
    description: 'Cộng thêm 3-10% nếu là đất góc 2 mặt tiền.'
  },
  {
    id: 'densePopulation',
    label: 'Dân cư đông',
    minPercentage: 3,
    maxPercentage: 10,
    type: 'addition',
    description: 'Cộng thêm 3-10% nếu khu vực dân cư đông đúc.'
  },
  {
    id: 'nearAmenities',
    label: 'Nhà sát khu tiện ích',
    minPercentage: 3,
    maxPercentage: 10,
    type: 'addition',
    description: 'Cộng thêm 3-10% nếu nhà gần các tiện ích công cộng.'
  }
];

export const HOUSE_AGE_DEPRECIATION_RANGES = [
  { minYears: 1, maxYears: 5, minPercentage: 70, maxPercentage: 90 },
  { minYears: 5, maxYears: 10, minPercentage: 50, maxPercentage: 70 },
  { minYears: 10, maxYears: Infinity, minPercentage: 30, maxPercentage: 40 },
];

export const HCMC_DISTRICTS = [
  { value: '', label: 'Chọn Quận' },
  { value: 'Quận 1', label: 'Quận 1' },
  { value: 'Quận 3', label: 'Quận 3' },
  { value: 'Quận 4', label: 'Quận 4' },
  { value: 'Quận 5', label: 'Quận 5' },
  { value: 'Quận 6', label: 'Quận 6' },
  { value: 'Quận 7', label: 'Quận 7' },
  { value: 'Quận 8', label: 'Quận 8' },
  { value: 'Quận 10', label: 'Quận 10' },
  { value: 'Quận 11', label: 'Quận 11' },
  { value: 'Quận 12', label: 'Quận 12' },
  { value: 'Bình Thạnh', label: 'Quận Bình Thạnh' },
  { value: 'Bình Tân', label: 'Quận Bình Tân' },
  { value: 'Gò Vấp', label: 'Quận Gò Vấp' },
  { value: 'Phú Nhuận', label: 'Quận Phú Nhuận' },
  { value: 'Tân Bình', label: 'Quận Tân Bình' },
  { value: 'Tân Phú', label: 'Quận Tân Phú' },
  { value: 'Thủ Đức', label: 'Thành phố Thủ Đức' },
  { value: 'Bình Chánh', label: 'Huyện Bình Chánh' },
  { value: 'Cần Giờ', label: 'Huyện Cần Giờ' },
  { value: 'Củ Chi', label: 'Huyện Củ Chi' },
  { value: 'Hóc Môn', label: 'Huyện Hóc Môn' },
  { value: 'Nhà Bè', label: 'Huyện Nhà Bè' },
];