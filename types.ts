export enum AppStep {
  THEME_SELECTION = 'THEME_SELECTION',
  IMAGE_UPLOAD = 'IMAGE_UPLOAD',
  CALENDAR_BUILDER = 'CALENDAR_BUILDER',
  PREVIEW_DOWNLOAD = 'PREVIEW_DOWNLOAD'
}

export interface UploadedImage {
  id: string;
  url: string;
  name: string;
}

export interface MonthData {
  index: number; // 0-11
  name: string;
  daysInMonth: number;
  startDayOffset: number; // 0 = Sunday, 1 = Monday, etc.
  imageId?: string;
  themeColor: string;
  textColor: string;
  accentColor: string;
  layout: 'left-image' | 'right-image';
  paletteOptions?: Palette[]; // Store generated options for cycling
  currentPaletteIndex?: number;
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  previewColor: string;
}

export interface Holiday {
  date: number; // Day of the month
  name: string;
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const MONTH_ABBR = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

// 2026 Calendar Data
// Jan 1st 2026 is a Thursday (4)
export const MONTH_CONFIGS_2026: { days: number, start: number, holidays: Holiday[] }[] = [
  { 
    days: 31, 
    start: 4, 
    holidays: [
      { date: 1, name: "New Year's Day" },
      { date: 26, name: "Australia Day" }
    ] 
  }, // Jan
  { 
    days: 28, 
    start: 0,
    holidays: [] 
  }, // Feb
  { 
    days: 31, 
    start: 0,
    holidays: [] 
  }, // Mar
  { 
    days: 30, 
    start: 3,
    holidays: [
      { date: 3, name: "Good Friday" },
      { date: 4, name: "Easter Sat" },
      { date: 5, name: "Easter Sun" },
      { date: 6, name: "Easter Mon" },
      { date: 25, name: "Anzac Day" }
    ] 
  }, // Apr
  { 
    days: 31, 
    start: 5,
    holidays: [] 
  }, // May
  { 
    days: 30, 
    start: 1,
    holidays: [
      { date: 8, name: "King's Bday" }
    ] 
  }, // Jun
  { 
    days: 31, 
    start: 3,
    holidays: [] 
  }, // Jul
  { 
    days: 31, 
    start: 6,
    holidays: [] 
  }, // Aug
  { 
    days: 30, 
    start: 2,
    holidays: [] 
  }, // Sep
  { 
    days: 31, 
    start: 4,
    holidays: [
      { date: 5, name: "Labour Day" } // NSW/ACT/SA
    ] 
  }, // Oct
  { 
    days: 30, 
    start: 0,
    holidays: [] 
  }, // Nov
  { 
    days: 31, 
    start: 2,
    holidays: [
      { date: 25, name: "Christmas" },
      { date: 26, name: "Boxing Day" }
    ] 
  }, // Dec
];

export interface Palette {
  bg: string;
  text: string;
  accent: string;
}

// Default fallback palettes - MORE VIBRANT colors with higher saturation
export const DEFAULT_PALETTES: Palette[] = [
  { bg: '#0D47A1', text: '#FFFFFF', accent: '#FF5722' },      // Electric Blue + Orange Red
  { bg: '#C62828', text: '#FFF8DC', accent: '#FFC107' },      // Crimson Red + Amber Gold
  { bg: '#00695C', text: '#F0FFF0', accent: '#FF6F00' },      // Teal + Vivid Orange
  { bg: '#6A1B9A', text: '#F3E5F5', accent: '#00E676' },      // Deep Purple + Neon Green
  { bg: '#D84315', text: '#FFFAF0', accent: '#00BCD4' },      // Deep Orange + Cyan
  { bg: '#1565C0', text: '#E3F2FD', accent: '#FFEB3B' },      // Blue + Bright Yellow
  { bg: '#2E7D32', text: '#E8F5E9', accent: '#E91E63' },      // Forest Green + Pink
  { bg: '#AD1457', text: '#FCE4EC', accent: '#00E5FF' },      // Magenta + Electric Cyan
  { bg: '#F57C00', text: '#FFF3E0', accent: '#7C4DFF' },      // Bright Orange + Purple
  { bg: '#00838F', text: '#E0F7FA', accent: '#FF1744' },      // Dark Cyan + Bright Red
  { bg: '#5E35B1', text: '#EDE7F6', accent: '#76FF03' },      // Deep Purple + Lime
  { bg: '#BF360C', text: '#FBE9E7', accent: '#00B8D4' },      // Deep Orange-Red + Cyan
];