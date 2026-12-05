/** Homepage portrait assets. Shared by HTML preload and picture to avoid duplicate downloads. */
const base = "/static/assets/v6/people/zhao-pengbo-maple";
export const homepagePortrait = {
  desktop: {
    src: `${base}-formal-464.webp`,
    avifSrc: `${base}-formal-464.avif`,
    avifSrcset: `${base}-formal-352.avif 352w, ${base}-formal-464.avif 464w`,
    srcset: `${base}-formal-352.webp 352w, ${base}-formal-464.webp 464w`,
    sizes: "(max-width: 1000px) min(42vw, 352px), 352px",
    media: "(min-width: 769px)",
  },
  mobile: {
    src: `${base}-portrait-590.webp`,
    avifSrc: `${base}-portrait-590.avif`,
    avifSrcset: `${base}-portrait-400.avif 400w, ${base}-portrait-590.avif 590w`,
    srcset: `${base}-portrait-400.webp 400w, ${base}-portrait-590.webp 590w`,
    sizes:
      "(max-width: 359px) calc(100vw - 36px), (max-width: 559px) calc(100vw - 44px), 40vw",
    media: "(max-width: 768px)",
  },
};
