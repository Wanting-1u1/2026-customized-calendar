import { DEFAULT_PALETTES, Palette } from './types';

export const generateId = () => Math.random().toString(36).substring(2, 9);

// Helper to calculate luminance
const getLuminance = (r: number, g: number, b: number) => {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const rgbToHex = (r: number, g: number, b: number) => {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

// Lighten or darken a color
const adjustBrightness = (r: number, g: number, b: number, amount: number) => {
    return {
        r: Math.min(255, Math.max(0, r + amount)),
        g: Math.min(255, Math.max(0, g + amount)),
        b: Math.min(255, Math.max(0, b + amount))
    };
};

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

// Convert File to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Convert URL to Base64 (for demo images)
export const urlToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error converting URL to base64", error);
    return "";
  }
};

// Analyzes an image and returns 8 palette variations
export const extractColorsFromImage = (imageUrl: string): Promise<Palette[]> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageUrl;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(DEFAULT_PALETTES);
        return;
      }

      // Resize for performance
      canvas.width = 100;
      canvas.height = 100;
      ctx.drawImage(img, 0, 0, 100, 100);

      try {
        const imageData = ctx.getImageData(0, 0, 100, 100);
        const data = imageData.data;
        
        // Simple sampling of dominant color (averaged)
        let r = 0, g = 0, b = 0;
        let count = 0;
        
        for (let i = 0; i < data.length; i += 40) { // sample every 10th pixel
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }

        r = Math.floor(r / count);
        g = Math.floor(g / count);
        b = Math.floor(b / count);

        const dominantHex = rgbToHex(r, g, b);
        const luminance = getLuminance(r, g, b);
        const isDark = luminance < 128;

        // --- Helpers for generation ---
        const compR = 255 - r;
        const compG = 255 - g;
        const compB = 255 - b;
        const compHex = rgbToHex(compR, compG, compB);

        const lighter = adjustBrightness(r, g, b, 40);
        const darker = adjustBrightness(r, g, b, -40);
        const lighterHex = rgbToHex(lighter.r, lighter.g, lighter.b);
        const darkerHex = rgbToHex(darker.r, darker.g, darker.b);

        // --- Generate 8 Variations ---
        
        // 1. Monochromatic / Natural (Dominant color as BG)
        const p1: Palette = {
            bg: dominantHex,
            text: isDark ? '#ffffff' : '#1a1a1a',
            accent: isDark ? '#FFD700' : '#FF4500' // Gold or Orange
        };

        // 2. Inverted (Dominant color as Accent)
        const p2: Palette = {
            bg: isDark ? '#f5f5f5' : '#1a1a1a',
            text: isDark ? '#1a1a1a' : '#f5f5f5',
            accent: dominantHex
        };

        // 3. Muted/Paper (Desaturated look)
        const p3: Palette = {
            bg: isDark ? lighterHex : '#fdfbf7', 
            text: '#2d2d2d',
            accent: dominantHex
        };

        // 4. Vibrant Complementary
        const p4: Palette = {
            bg: compHex,
            text: getLuminance(compR, compG, compB) < 128 ? '#ffffff' : '#000000',
            accent: dominantHex
        };

        // 5. Deep & Moody (Dark background regardless of image)
        const p5: Palette = {
            bg: '#1c1917', // Stone 900
            text: '#e7e5e4', // Stone 200
            accent: dominantHex
        };

        // 6. Pastel / Soft (Light background, colored text)
        const p6: Palette = {
            bg: isDark ? '#ffffff' : '#fafafa',
            text: darkerHex,
            accent: dominantHex
        };

        // 7. Analogous Warm (Shift Red/Yellow)
        // Simplified shift
        const p7: Palette = {
            bg: rgbToHex(Math.min(255, r + 30), g, Math.max(0, b - 30)),
            text: isDark ? '#ffffff' : '#000000',
            accent: '#FDBA74' // Orange 300
        };

        // 8. Bold Contrast
        const p8: Palette = {
            bg: isDark ? '#000000' : '#ffffff',
            text: isDark ? '#ffffff' : '#000000',
            accent: compHex
        };

        resolve([p1, p2, p3, p4, p5, p6, p7, p8]);

      } catch (e) {
        console.error("Error analyzing image", e);
        resolve(DEFAULT_PALETTES);
      }
    };

    img.onerror = () => {
      resolve(DEFAULT_PALETTES);
    };
  });
};