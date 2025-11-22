import React from 'react';
import { MonthData, MONTH_ABBR, MONTH_NAMES, UploadedImage, MONTH_CONFIGS_2026 } from '../types';

// Helper functions for color manipulation
const adjustColorBrightness = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + percent));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + percent));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};

const adjustColorHue = (hex: string, degrees: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = (num >> 16) / 255;
  const g = ((num >> 8) & 0x00FF) / 255;
  const b = (num & 0x0000FF) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  h = (h * 360 + degrees) % 360 / 360;

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  let newR, newG, newB;
  if (s === 0) {
    newR = newG = newB = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    newR = hue2rgb(p, q, h + 1 / 3);
    newG = hue2rgb(p, q, h);
    newB = hue2rgb(p, q, h - 1 / 3);
  }

  return `#${Math.round(newR * 255).toString(16).padStart(2, '0')}${Math.round(newG * 255).toString(16).padStart(2, '0')}${Math.round(newB * 255).toString(16).padStart(2, '0')}`;
};

interface CalendarTemplateProps {
  monthData: MonthData;
  image?: UploadedImage;
  onDrop?: (e: React.DragEvent, monthIndex: number) => void;
  onRemoveImage?: (monthIndex: number) => void;
  onCycleColor?: (monthIndex: number) => void;
  isPrint?: boolean;
  onMonthTap?: (monthIndex: number) => void;
  isSelected?: boolean;
}

export const CalendarTemplate: React.FC<CalendarTemplateProps> = ({
  monthData,
  image,
  onDrop,
  onRemoveImage,
  onCycleColor,
  isPrint = false,
  onMonthTap,
  isSelected = false
}) => {
  const { index, daysInMonth, startDayOffset, layout, themeColor, textColor, accentColor } = monthData;

  const holidays = MONTH_CONFIGS_2026[index].holidays || [];

  // Generate multiple accent colors for dates
  // We'll use 3 distinct colors: main accent, a secondary accent, and a tertiary
  const accentColorA = accentColor; // Sundays
  const accentColorB = adjustColorBrightness(accentColor, -30); // Saturdays - darker variant
  const accentColorC = adjustColorHue(accentColor, 40); // Holidays - different hue

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDrop) onDrop(e, index);
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyStartSlots = Array.from({ length: startDayOffset }, (_, i) => i);

  // Dynamic styles
  // We use !important to force these colors during print generation where stylesheets might conflict
  const containerStyle = {
    backgroundColor: themeColor,
    color: textColor,
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact'
  } as React.CSSProperties;

  const tabStyle = {
    backgroundColor: themeColor,
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact'
  } as React.CSSProperties;

  const accentStyle = {
    backgroundColor: accentColor,
    color: themeColor,
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact'
  } as React.CSSProperties;

  // Split layout direction
  const isLeftImage = layout === 'left-image';

  // Print-specific classes vs Screen classes
  // A4 Landscape is exactly 297mm x 210mm (aspect ratio 1.414:1 or 297:210).
  // We use specific classes for the print view to ensure it matches the PDF page size exactly.
  // For mobile preview (isPrint=true in preview), we make it responsive with proper aspect ratio and margins
  const wrapperClasses = isPrint
    ? 'w-[90%] sm:w-[280mm] sm:aspect-auto aspect-[1.414] sm:h-[200mm] flex flex-col break-after-page overflow-visible bg-white relative shadow-lg sm:shadow-2xl mx-auto my-4 sm:my-6 p-0 rounded-lg'
    : `w-full max-w-5xl mx-auto aspect-[3/2] sm:aspect-[3/2] flex flex-col mb-4 sm:mb-8 shadow-lg sm:shadow-2xl relative bg-white rounded-lg sm:rounded-xl overflow-hidden ${isSelected ? 'ring-4 ring-orange-500' : ''}`;

  const handleClick = () => {
    if (!isPrint && onMonthTap) {
      onMonthTap(index);
    }
  };

  return (
    <div className={wrapperClasses} onClick={handleClick}>

      {/* Tab Decoration (Scaled down slightly for print to avoid bleed issues) */}
      <div className="h-[8%] relative z-10 shrink-0">
        <div
          style={tabStyle}
          className={`absolute bottom-0 ${isLeftImage ? 'left-0' : 'right-0'} w-2/5 sm:w-1/3 h-full rounded-t-2xl sm:rounded-t-3xl flex items-center justify-center px-3 sm:px-6`}
        >
          <span className="font-bold text-sm sm:text-base md:text-lg tracking-wider uppercase opacity-90" style={{ color: textColor }}>
            {MONTH_NAMES[index]}
          </span>
        </div>
      </div>

      {/* Main Card Body */}
      <div
        className="flex-1 flex rounded-b-3xl rounded-t-none overflow-hidden relative bg-white"
        style={isLeftImage ? {} : { flexDirection: 'row-reverse' }}
      >

        {/* Image Side */}
        <div
          className={`w-1/2 h-full relative bg-stone-200 group transition-all duration-300 ${!image && !isPrint ? 'border-2 sm:border-4 border-dashed border-stone-300 m-1 sm:m-2 rounded-lg sm:rounded-xl flex flex-col items-center justify-center' : ''}`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {image ? (
            <>
              {/* crossOrigin undefined here because we are using Base64 strings which don't need it */}
              <img
                src={image.url}
                alt={image.name}
                className="w-full h-full object-cover absolute inset-0"
              />
              <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-4 sm:left-6 md:left-8 z-10 pointer-events-none">
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl print:text-6xl font-bold text-white drop-shadow-lg leading-none">
                  {MONTH_ABBR[index]}
                </h2>
                <p className="font-display text-xl sm:text-2xl md:text-3xl lg:text-4xl print:text-4xl text-white/90 drop-shadow-md mt-[-3px] sm:mt-[-5px]">
                  2026
                </p>
              </div>

              {/* Controls (Hidden on print) */}
              {!isPrint && (
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 opacity-0 sm:opacity-0 group-hover:opacity-100 flex gap-1 sm:gap-2 z-20">
                  <button
                    onClick={() => onCycleColor && onCycleColor(index)}
                    className="p-1.5 sm:p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/40 text-white shadow-lg"
                    title="Cycle Color Palette"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.85.83 6.72 2.25" /><path d="M21 3v9h-9" /></svg>
                  </button>
                  <button
                    onClick={() => onRemoveImage && onRemoveImage(index)}
                    className="p-1.5 sm:p-2 bg-red-500/80 rounded-full hover:bg-red-600 text-white shadow-lg"
                    title="Remove Image"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-1 1-1h4c1 0 1 1 1 1v2" /></svg>
                  </button>
                </div>
              )}
            </>
          ) : (
            !isPrint && (
              <div className="text-stone-400 text-center p-3 sm:p-6 pointer-events-none">
                <svg className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-1 sm:mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest">Drag photo here</span>
              </div>
            )
          )}
        </div>

        {/* Calendar Side */}
        <div style={containerStyle} className="w-1/2 h-full p-3 sm:p-6 md:p-8 flex flex-col justify-between relative transition-colors duration-500 print:p-6">

          {/* Giant Month Header */}
          <div className="flex justify-between items-end border-b border-current pb-2 sm:pb-4 mb-2 sm:mb-4 opacity-90">
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-[8rem] print:text-[8rem] leading-[0.8] font-bold uppercase opacity-40 select-none transform -ml-1 sm:-ml-2">
              {MONTH_ABBR[index]}
            </h1>
            <div className="text-right mb-1 sm:mb-2">
              <span className="block font-bold text-base sm:text-xl md:text-2xl print:text-2xl tracking-tight">{MONTH_NAMES[index]}.</span>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 md:gap-3 text-center flex-1 items-center content-center">
            {/* Weekday Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
              <div key={day} className="font-sans text-[0.6rem] sm:text-xs md:text-sm font-medium opacity-80 mb-0.5 sm:mb-1">
                {day}.
              </div>
            ))}

            {/* Empty Slots */}
            {emptyStartSlots.map(i => <div key={`empty-${i}`} />)}

            {/* Days */}
            {daysArray.map(day => {
              // Determine if weekend
              const dayOfWeek = (startDayOffset + day - 1) % 7;
              const isSunday = dayOfWeek === 0;
              const isSaturday = dayOfWeek === 6;
              const holiday = holidays.find(h => h.date === day);

              // Determine circle color: Holidays > Sundays > Saturdays > Weekdays
              let circleStyle: React.CSSProperties;
              if (holiday) {
                circleStyle = {
                  backgroundColor: accentColorC,
                  color: textColor,
                  printColorAdjust: 'exact',
                  WebkitPrintColorAdjust: 'exact'
                };
              } else if (isSunday) {
                circleStyle = {
                  backgroundColor: accentColorA,
                  color: themeColor,
                  printColorAdjust: 'exact',
                  WebkitPrintColorAdjust: 'exact'
                };
              } else if (isSaturday) {
                circleStyle = {
                  backgroundColor: accentColorB,
                  color: themeColor,
                  printColorAdjust: 'exact',
                  WebkitPrintColorAdjust: 'exact'
                };
              } else {
                circleStyle = {
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: textColor
                };
              }

              return (
                <div key={day} className="flex flex-col items-center justify-center relative">
                  <div
                    className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm md:text-base lg:text-lg print:text-lg font-bold transition-transform"
                    style={circleStyle}
                  >
                    {day}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};