import { useState } from "react";

const GalleryLightbox = ({ photos = [], startIndex = 0, onClose }) => {
  const [index, setIndex] = useState(startIndex);

  if (!photos.length) return null;

  const current = photos[index];

  const goPrev = (event) => {
    event.stopPropagation();
    setIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const goNext = (event) => {
    event.stopPropagation();
    setIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20"
      >
        ×
      </button>

      {photos.length > 1 ? (
        <p className="absolute left-4 top-4 text-sm font-medium text-white">
          {index + 1} / {photos.length}
        </p>
      ) : null}

      {photos.length > 1 ? (
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous photo"
          className="absolute left-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
        >
          ‹
        </button>
      ) : null}

      <img
        src={current?.url}
        alt="Gallery"
        className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
        onClick={(event) => event.stopPropagation()}
      />

      {photos.length > 1 ? (
        <button
          type="button"
          onClick={goNext}
          aria-label="Next photo"
          className="absolute right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20"
        >
          ›
        </button>
      ) : null}
    </div>
  );
};

export default GalleryLightbox;
