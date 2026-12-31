import { useRef } from "react";
import { PROFILE_PHOTO_ACCEPT, prepareGalleryPhotoFile } from "../../lib/profilePhotoValidation";

const MAX_GALLERY_PHOTOS = 3;

const GalleryPhotoRow = ({
  photos = [],
  onAdd,
  onRemove,
  maxCount = MAX_GALLERY_PHOTOS,
  uploadingSlotIndex = null,
  error = "",
  title = "Add up to 3 more photos (optional)",
  readOnly = false,
}) => {
  const inputRefs = useRef([]);
  const emptySlots = readOnly ? 0 : Math.max(0, maxCount - photos.length);

  const handlePick = async (event, index) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    // Any size is allowed: large photos are compressed before upload.
    const { file: readyFile, error: validationError } = await prepareGalleryPhotoFile(file);
    if (validationError || !readyFile) {
      onAdd?.(null, validationError);
      return;
    }

    onAdd?.(readyFile);
  };

  // Read-only (Edit Profile) always shows exactly maxCount tiles in a single
  // row regardless of container width, so the grid is sized to that fixed
  // column count instead of wrapping fixed-size tiles like the editable
  // (onboarding) layout does.
  const containerClassName = readOnly
    ? "mt-3 grid grid-cols-3 gap-2"
    : "mt-3 flex flex-wrap justify-center gap-3";
  const tileClassName = readOnly
    ? "relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100"
    : "relative h-16 w-16 overflow-hidden rounded-lg bg-gray-100";

  return (
    <div className="mt-6">
      <p className="text-sm font-semibold text-gray-700">{title}</p>
      <div className={containerClassName}>
        {photos.map((photo, index) => (
          <div
            key={photo.publicId || photo.url || index}
            className={tileClassName}
          >
            <img src={photo.url} alt="Gallery" className="h-full w-full object-cover" />
            {!readOnly ? (
              <button
                type="button"
                onClick={() => onRemove?.(photo.publicId)}
                className="absolute right-0 top-0 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/60 text-xs font-bold text-white"
                aria-label="Remove photo"
              >
                ×
              </button>
            ) : null}
          </div>
        ))}

        {Array.from({ length: emptySlots }).map((_, i) => {
          const slotIndex = photos.length + i;
          const isUploading = uploadingSlotIndex === slotIndex;
          return (
            <button
              key={`empty-${slotIndex}`}
              type="button"
              onClick={() => inputRefs.current[slotIndex]?.click()}
              disabled={isUploading}
              className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-xl font-semibold text-gray-400 transition hover:border-[#dc003d] hover:text-[#dc003d] disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="Add photo"
            >
              {isUploading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#dc003d]" />
              ) : (
                "+"
              )}
              <input
                ref={(el) => (inputRefs.current[slotIndex] = el)}
                type="file"
                accept={PROFILE_PHOTO_ACCEPT}
                className="hidden"
                onChange={(event) => handlePick(event, slotIndex)}
              />
            </button>
          );
        })}
      </div>

      {error ? (
        <p className="mt-2 text-center text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
};

export default GalleryPhotoRow;
