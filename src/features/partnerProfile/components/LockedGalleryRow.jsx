import lockRedIcon from "../../../assets/images/lockRed.png";
import GalleryPreviewGrid from "../../../components/profile/GalleryPreviewGrid";

const LockedPreview = ({ count, onUnlockClick }) => {
  const visibleCount = Math.min(3, count);
  const remaining = count - 2;
  const showOverlayOnLast = count > 3;

  return (
    <div className="mt-4">
      <p className="mb-2 text-xs font-semibold text-gray-500">Gallery Photos</p>
      <div className="flex gap-3">
        {Array.from({ length: visibleCount }).map((_, index) => {
          const isLastTile = index === 2 && showOverlayOnLast;

          return (
            <button
              key={index}
              type="button"
              onClick={onUnlockClick}
              className="relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-gray-200"
            >
              <div className="absolute inset-0 bg-gray-300 blur-sm" />
              {isLastTile ? (
                <span className="relative z-10 text-xs font-semibold text-white drop-shadow">
                  +{remaining} More
                </span>
              ) : (
                <img src={lockRedIcon} alt="Locked" className="relative z-10 h-4 w-4" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const LockedGalleryRow = ({ photos = [], onUnlockClick }) => {
  if (!Array.isArray(photos) || photos.length === 0) return null;

  const isLocked = Boolean(photos[0]?.locked);

  if (isLocked) {
    return <LockedPreview count={photos.length} onUnlockClick={onUnlockClick} />;
  }

  return <GalleryPreviewGrid photos={photos} />;
};

export default LockedGalleryRow;
