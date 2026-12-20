/// <reference types="vite/client" />

declare module 'virtual:public-assets' {
  export const hasBgMusic: boolean;
  export const hasOutroMusic: boolean;
  export const outroMusicFile: string | null;
  export const hasOutroVideo: boolean;
  export const outroVideoFile: string | null;
  export const hasHeroImage: boolean;
  export const heroImageFile: string | null;
  export const availableMemoryImages: number[];
  export const availableMemoryFiles: Record<number, string>;
}
