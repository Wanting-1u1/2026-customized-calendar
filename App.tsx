import React, { useState, useEffect, useRef } from 'react';
import { AppStep, MonthData, MONTH_NAMES, MONTH_CONFIGS_2026, UploadedImage, DEFAULT_PALETTES } from './types';
import { generateId, extractColorsFromImage, fileToBase64, urlToBase64 } from './utils';
import { CalendarTemplate } from './components/CalendarTemplate';

// Declare html2pdf globally to avoid TS errors since it's loaded via CDN
declare global {
  interface Window {
    html2pdf: any;
  }
}

// 1. Theme Selection Component
const ThemeSelection = ({ onSelect }: { onSelect: () => void }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-stone-100">
      <div className="max-w-4xl text-center space-y-6 sm:space-y-8">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-stone-800 tracking-tighter uppercase">
          Calendar <span className="text-orange-500">2026</span>
          <br/>Travel Catalog
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed px-4">
          Create a professional, design-forward travel calendar. Upload your favorite memories, match them with AI-extracted color palettes, and export a print-ready PDF.
        </p>

        <button
          onClick={onSelect}
          className="group relative px-8 sm:px-12 py-4 sm:py-6 bg-stone-900 text-white font-bold text-lg sm:text-xl md:text-2xl uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 rounded-sm overflow-hidden"
        >
          <span className="relative z-10">Start Designing</span>
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
        </button>

        <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-8 sm:mt-12 opacity-50 pointer-events-none grayscale blur-[1px] scale-90 px-4">
           <div className="bg-stone-300 aspect-[3/2] rounded-lg"></div>
           <div className="bg-stone-400 aspect-[3/2] rounded-lg"></div>
           <div className="bg-stone-300 aspect-[3/2] rounded-lg"></div>
        </div>
        <p className="text-xs uppercase tracking-widest text-stone-400">Preview of generated layouts</p>
      </div>
    </div>
  );
};

// 2. Image Uploader Component
const ImageUploader = ({ onNext, onImagesUploaded, onLoading }: { onNext: () => void, onImagesUploaded: (imgs: UploadedImage[]) => void, onLoading: (state: boolean) => void }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setIsLoading(true);
      onLoading(true);
      const files = Array.from(e.target.files) as File[];

      try {
        // Filter out HEIC files and warn user
        const heicFiles = files.filter(f => f.name.toLowerCase().endsWith('.heic') || f.name.toLowerCase().endsWith('.heif'));
        const validFiles = files.filter(f => !f.name.toLowerCase().endsWith('.heic') && !f.name.toLowerCase().endsWith('.heif'));

        if (heicFiles.length > 0) {
          alert(`⚠️ HEIC files are not supported by web browsers.\n\n${heicFiles.length} HEIC file(s) were skipped.\n\nPlease convert HEIC images to JPG/PNG first, or use your phone's camera settings to save photos as JPG instead of HEIC.`);
        }

        if (validFiles.length === 0) {
          setIsLoading(false);
          onLoading(false);
          return;
        }

        const newImages: UploadedImage[] = await Promise.all(validFiles.map(async (file) => ({
          id: generateId(),
          url: await fileToBase64(file),
          name: file.name
        })));
        onImagesUploaded(newImages);
      } catch (error) {
        console.error("Error processing files", error);
        alert("Error processing some files. Please try again.");
      } finally {
        setIsLoading(false);
        onLoading(false);
      }
    }
  };

  const handleDemoContent = async () => {
    setIsLoading(true);
    onLoading(true);
    try {
      // Fetch demo images and convert to Base64 to ensure they appear in PDF
      const demoImages: UploadedImage[] = [];
      for (let i = 0; i < 12; i++) {
        // Using simple picsum text to ensure we get an image, but in reality we fetch a blob
        // Use a proxy or CORS friendly URL if needed, but picsum usually works with fetch
        const url = `https://picsum.photos/1200/800?random=${i}`;
        const base64 = await urlToBase64(url);
        if (base64) {
          demoImages.push({
            id: `demo-${i}`,
            url: base64,
            name: `Demo Image ${i+1}`
          });
        }
      }
      
      if (demoImages.length > 0) {
        onImagesUploaded(demoImages);
        onNext();
      } else {
        alert("Failed to load demo images. Please try uploading your own.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      onLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-white">
      <div className="max-w-2xl w-full text-center space-y-6 sm:space-y-8 border-4 border-dashed border-stone-200 rounded-3xl p-8 sm:p-16 hover:border-stone-400 transition-colors relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center rounded-3xl">
            <div className="text-orange-500 font-bold animate-pulse text-lg sm:text-xl">Processing Images...</div>
          </div>
        )}

        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
           <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" className="sm:w-12 sm:h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>

        <h2 className="text-3xl sm:text-4xl font-display font-bold uppercase text-stone-800">Upload Photos</h2>
        <p className="text-sm sm:text-base text-stone-500 px-2">Select at least 12 photos to get started. High resolution recommended.</p>
        <p className="text-xs text-stone-400 px-2 -mt-2">⚠️ HEIC files not supported. Please use JPG, PNG, or WebP format.</p>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <input
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFiles}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 sm:px-8 py-3 sm:py-4 bg-stone-800 text-white rounded-full font-bold hover:bg-stone-700 transition-colors text-sm sm:text-base"
          >
            Choose Files
          </button>

          <button
            onClick={handleDemoContent}
            className="px-6 sm:px-8 py-3 sm:py-4 border-2 border-stone-200 text-stone-600 rounded-full font-bold hover:border-stone-800 hover:text-stone-800 transition-colors text-sm sm:text-base"
          >
            Use Demo Content
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const App = () => {
  const [step, setStep] = useState<AppStep>(AppStep.THEME_SELECTION);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [months, setMonths] = useState<MonthData[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Mobile: selected image for assignment
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

  // Initialize months on mount
  useEffect(() => {
    const initialData: MonthData[] = MONTH_CONFIGS_2026.map((config, idx) => ({
      index: idx,
      name: MONTH_NAMES[idx],
      daysInMonth: config.days,
      startDayOffset: config.start,
      themeColor: DEFAULT_PALETTES[idx % DEFAULT_PALETTES.length].bg,
      textColor: DEFAULT_PALETTES[idx % DEFAULT_PALETTES.length].text,
      accentColor: DEFAULT_PALETTES[idx % DEFAULT_PALETTES.length].accent,
      layout: idx % 2 === 0 ? 'left-image' : 'right-image',
      paletteOptions: DEFAULT_PALETTES,
      currentPaletteIndex: idx % DEFAULT_PALETTES.length
    }));
    setMonths(initialData);
  }, []);

  const handleAddImages = (newImages: UploadedImage[]) => {
    setImages(prev => [...prev, ...newImages]);
    setStep(AppStep.CALENDAR_BUILDER);
  };

  const handleDropImage = async (imageId: string, monthIndex: number) => {
    const img = images.find(i => i.id === imageId);
    if (!img) return;

    // Set image immediately
    setMonths(prev => prev.map((m, i) => {
      if (i === monthIndex) {
        return { ...m, imageId: imageId };
      }
      return m;
    }));

    // Extract palette asynchronously
    const generatedPalettes = await extractColorsFromImage(img.url);

    setMonths(prev => prev.map((m, i) => {
      if (i === monthIndex) {
        const mainPalette = generatedPalettes[0];
        return {
          ...m,
          themeColor: mainPalette.bg,
          textColor: mainPalette.text,
          accentColor: mainPalette.accent,
          paletteOptions: generatedPalettes,
          currentPaletteIndex: 0
        };
      }
      return m;
    }));

    // Clear selection after assignment
    setSelectedImageId(null);
  };

  // Handle mobile tap on calendar month
  const handleMonthTap = (monthIndex: number) => {
    if (selectedImageId) {
      handleDropImage(selectedImageId, monthIndex);
    }
  };

  const handleRemoveImage = (monthIndex: number) => {
    setMonths(prev => prev.map((m, i) => {
      if (i === monthIndex) {
        const defaultPalette = DEFAULT_PALETTES[i % DEFAULT_PALETTES.length];
        return { 
          ...m, 
          imageId: undefined,
          themeColor: defaultPalette.bg,
          textColor: defaultPalette.text,
          accentColor: defaultPalette.accent,
          paletteOptions: DEFAULT_PALETTES,
          currentPaletteIndex: 0
        };
      }
      return m;
    }));
  };

  const handleCycleColor = (monthIndex: number) => {
    setMonths(prev => prev.map((m, i) => {
      if (i === monthIndex && m.paletteOptions) {
        const nextIndex = ((m.currentPaletteIndex || 0) + 1) % m.paletteOptions.length;
        const nextPalette = m.paletteOptions[nextIndex];
        return {
          ...m,
          currentPaletteIndex: nextIndex,
          themeColor: nextPalette.bg,
          textColor: nextPalette.text,
          accentColor: nextPalette.accent
        };
      }
      return m;
    }));
  };

  const handleDragStart = (e: React.DragEvent, imageId: string) => {
    e.dataTransfer.setData("imageId", imageId);
    e.dataTransfer.effectAllowed = "copy";
  };

  const onDropHandler = (e: React.DragEvent, monthIndex: number) => {
    const imageId = e.dataTransfer.getData("imageId");
    if (imageId) {
      handleDropImage(imageId, monthIndex);
    }
  };

  const handleFinish = () => {
    setStep(AppStep.PREVIEW_DOWNLOAD);
  };

  const handleDownloadPDF = () => {
    // Use browser's native print dialog which produces better PDFs
    // Users can save as PDF from the print dialog
    window.print();
  };

  // --- Render Steps ---

  if (step === AppStep.THEME_SELECTION) {
    return <ThemeSelection onSelect={() => setStep(AppStep.IMAGE_UPLOAD)} />;
  }

  if (step === AppStep.IMAGE_UPLOAD) {
    return (
        <ImageUploader 
            onNext={() => setStep(AppStep.CALENDAR_BUILDER)} 
            onImagesUploaded={handleAddImages} 
            onLoading={setIsLoadingImages}
        />
    );
  }

  if (step === AppStep.PREVIEW_DOWNLOAD) {
    return (
      <div className="bg-stone-800 min-h-screen">
        <div className="bg-stone-900 text-white p-3 sm:p-4 sticky top-0 z-50 shadow-lg no-print flex justify-between items-center">
           <button onClick={() => setStep(AppStep.CALENDAR_BUILDER)} className="flex items-center gap-1 sm:gap-2 hover:text-orange-400 font-bold uppercase tracking-wider text-xs sm:text-sm">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
             <span className="hidden sm:inline">Back to Edit</span>
             <span className="sm:hidden">Back</span>
           </button>
           <div className="flex gap-2 sm:gap-4 items-center">
             <span className="text-stone-400 text-xs uppercase tracking-wider hidden lg:inline">
                Use Print Dialog → Save as PDF
             </span>
             <button
               onClick={handleDownloadPDF}
               className="bg-orange-500 hover:bg-orange-600 text-white px-4 sm:px-8 py-2 rounded-full font-bold uppercase tracking-wider transition-colors flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
               <span className="hidden sm:inline">Print / Save PDF</span>
               <span className="sm:hidden">Print</span>
             </button>
           </div>
        </div>

        {/* Mobile: Show scrollable preview, Desktop: Show centered */}
        <div className="overflow-auto p-4 sm:p-6 md:p-8 flex justify-center bg-stone-800">
            {/* Main Printable Container */}
            {/* We add spacing around each page for better visual separation */}
            <div id="printable-area" className="bg-stone-800 w-full sm:w-auto space-y-4 sm:space-y-6 pb-8">
                
                {/* Cover Page */}
                <div className="w-[90%] sm:w-[280mm] sm:aspect-auto aspect-[1.414] sm:h-[200mm] bg-stone-900 flex flex-col items-center justify-center text-white relative overflow-hidden break-after-page print-color-adjust-exact shadow-lg sm:shadow-2xl mx-auto my-4 sm:my-6 rounded-lg" style={{ backgroundColor: '#1c1917' }}>
                    {/* Cover image also needs to be safe, usually default static or user selected. Using a static one for now but safe */}
                    <img 
                        src="https://picsum.photos/1600/900?grayscale&blur=2" 
                        className="absolute inset-0 w-full h-full object-cover opacity-40" 
                        alt="Cover" 
                        crossOrigin="anonymous" 
                    />
                    <div className="relative z-10 text-center border-4 border-white p-12 m-12">
                        <h1 className="text-[8rem] font-display font-bold leading-none">2026</h1>
                        <p className="text-3xl tracking-[0.8rem] uppercase font-light mt-4">Travel Calendar</p>
                    </div>
                </div>

                {/* Month Pages */}
                {months.map((month) => (
                    <CalendarTemplate 
                        key={month.index}
                        monthData={month} 
                        image={images.find(img => img.id === month.imageId)} 
                        isPrint={true}
                    />
                ))}
            </div>
        </div>
      </div>
    );
  }

  // --- Builder View ---
  return (
    <div className="flex h-screen overflow-hidden bg-stone-100 font-sans">

      {/* Left Sidebar: Image Pool - Desktop Only */}
      <div className={`hidden sm:flex bg-white shadow-xl z-20 transition-all duration-300 flex-col ${sidebarOpen ? 'w-80' : 'w-0'}`}>
        <div className="p-6 border-b border-stone-100 flex justify-between items-center">
          <h3 className="font-display font-bold text-xl uppercase tracking-wider">My Photos</h3>
          <span className="text-xs bg-stone-100 px-2 py-1 rounded-full text-stone-500">{images.length}</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {images.length === 0 && (
            <div className="text-center text-stone-400 mt-10">
              <p>No photos yet.</p>
              <label className="mt-4 inline-block cursor-pointer text-orange-500 font-bold underline text-sm">
                Upload more
                <input type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" className="hidden" onChange={async (e) => {
                  if(e.target.files) {
                    setIsLoadingImages(true);
                    const files = Array.from(e.target.files) as File[];
                    const newImgs = await Promise.all(files.map(async (f) => ({
                       id: generateId(), url: await fileToBase64(f), name: f.name
                    })));
                    setImages(prev => [...prev, ...newImgs]);
                    setIsLoadingImages(false);
                  }
                }} />
              </label>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-3">
            {images.map(img => (
              <div 
                key={img.id}
                draggable 
                onDragStart={(e) => handleDragStart(e, img.id)}
                className="aspect-square rounded-lg overflow-hidden cursor-grab active:cursor-grabbing hover:ring-4 hover:ring-orange-400 transition-all relative group"
              >
                <img src={img.url} alt="thumbnail" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <span className="text-white text-xs font-bold uppercase tracking-widest">Drag Me</span>
                </div>
              </div>
            ))}
             {/* Add more button */}
             <label className="aspect-square rounded-lg border-2 border-dashed border-stone-300 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:text-orange-500 transition-colors text-stone-400 relative">
                {isLoadingImages ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span className="text-xs font-bold mt-2">ADD</span>
                  </>
                )}
                <input type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" className="hidden" onChange={async (e) => {
                  if(e.target.files) {
                    setIsLoadingImages(true);
                    const files = Array.from(e.target.files) as File[];
                    const newImgs = await Promise.all(files.map(async (f) => ({
                       id: generateId(), url: await fileToBase64(f), name: f.name
                    })));
                    setImages(prev => [...prev, ...newImgs]);
                    setIsLoadingImages(false);
                  }
                }} />
             </label>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">

        {/* Header */}
        <header className="h-14 sm:h-16 bg-white shadow-sm flex items-center justify-between px-3 sm:px-8 z-10">
           <div className="flex items-center gap-2 sm:gap-4">
             <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden sm:block p-2 hover:bg-stone-100 rounded-md">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
             </button>
             <h2 className="font-display font-bold text-base sm:text-xl text-stone-800">
               <span className="hidden sm:inline">Calendar Builder </span>
               <span className="text-orange-500">2026</span>
             </h2>
           </div>

           <div className="flex items-center gap-2 sm:gap-4">
              <div className="text-xs sm:text-sm text-stone-500 hidden lg:block">
                <span className="font-bold text-stone-900">{months.filter(m => m.imageId).length}</span> / 12 Months
              </div>
              <button
                onClick={handleFinish}
                disabled={months.filter(m => m.imageId).length === 0}
                className="bg-stone-900 text-white px-4 sm:px-6 py-2 rounded-full font-bold uppercase tracking-wider text-xs sm:text-sm hover:bg-orange-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="hidden sm:inline">Finish & Preview</span>
                <span className="sm:hidden">Preview</span>
              </button>
           </div>
        </header>

        {/* Scrollable Canvas */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 bg-stone-100 pb-24 sm:pb-8">
          <div className="max-w-5xl mx-auto space-y-6 sm:space-y-12 pb-4 sm:pb-20">
            {months.map((month) => (
              <div key={month.index} id={`month-${month.index}`}>
                <CalendarTemplate
                  monthData={month}
                  image={images.find(img => img.id === month.imageId)}
                  onDrop={onDropHandler}
                  onRemoveImage={handleRemoveImage}
                  onCycleColor={handleCycleColor}
                  onMonthTap={handleMonthTap}
                  isSelected={selectedImageId !== null && !month.imageId}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Bottom Bar - Photos */}
        <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t-2 border-stone-200 z-30 shadow-2xl">
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider">
                {selectedImageId ? 'Tap a month to assign' : `My Photos (${images.length})`}
              </h3>
              {selectedImageId && (
                <button onClick={() => setSelectedImageId(null)} className="text-xs text-red-500 font-bold">
                  CANCEL
                </button>
              )}
              {!selectedImageId && (
                <label className="cursor-pointer">
                  <div className="flex items-center gap-1 text-xs text-orange-500 font-bold">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    ADD
                  </div>
                  <input type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" className="hidden" onChange={async (e) => {
                    if(e.target.files) {
                      setIsLoadingImages(true);
                      const files = Array.from(e.target.files) as File[];
                      const newImgs = await Promise.all(files.map(async (f) => ({
                         id: generateId(), url: await fileToBase64(f), name: f.name
                      })));
                      setImages(prev => [...prev, ...newImgs]);
                      setIsLoadingImages(false);
                    }
                  }} />
                </label>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
              {images.length === 0 ? (
                <div className="text-center text-stone-400 text-xs py-4 w-full">
                  No photos yet. Tap ADD to upload.
                </div>
              ) : (
                images.map(img => (
                  <div
                    key={img.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, img.id)}
                    onClick={() => setSelectedImageId(img.id === selectedImageId ? null : img.id)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer transition-all relative ${
                      selectedImageId === img.id ? 'ring-4 ring-orange-500 scale-110' : 'hover:ring-2 hover:ring-orange-400'
                    }`}
                  >
                    <img src={img.url} alt="thumbnail" className="w-full h-full object-cover" />
                    {selectedImageId === img.id && (
                      <div className="absolute inset-0 bg-orange-500/20 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;