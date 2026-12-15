import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Download, Calendar } from "lucide-react";

export default function ImageModal({
  photos = [],
  currentIndex = null,
  onClose,
  onNavigate,
}) {
  const isOpen = currentIndex !== null && photos[currentIndex];
  const currentPhoto = isOpen ? photos[currentIndex] : null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && photos.length > 1) {
        onNavigate((currentIndex + 1) % photos.length);
      }
      if (e.key === "ArrowLeft" && photos.length > 1) {
        onNavigate((currentIndex - 1 + photos.length) % photos.length);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, currentIndex, photos.length, onClose, onNavigate]);

  const handleDownload = async () => {
    if (!currentPhoto?.imageUrl) return;
    try {
      const response = await fetch(currentPhoto.imageUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${currentPhoto.caption || "cyon-photo"}-${currentIndex + 1}.jpg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(currentPhoto.imageUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && currentPhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between text-white z-10 max-w-7xl w-full mx-auto"
          >
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wide">
                {currentIndex + 1} / {photos.length}
              </span>
              {currentPhoto.createdAt && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  {new Date(currentPhoto.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-medium text-white transition"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close full-screen viewer"
                className="p-2.5 rounded-full bg-white/10 hover:bg-red-500/80 border border-white/15 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Image Stage + Left/Right Controls */}
          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(
                    (currentIndex - 1 + photos.length) % photos.length,
                  );
                }}
                aria-label="Previous photo"
                className="absolute left-1 sm:left-4 z-10 p-3 rounded-full bg-white/10 hover:bg-white/25 border border-white/15 text-white backdrop-blur-md transition hover:scale-105"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <motion.img
              key={currentPhoto._id || currentPhoto.imageUrl}
              src={currentPhoto.imageUrl}
              alt={currentPhoto.caption || "Event memory"}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78vh] max-w-[90vw] sm:max-w-[82vw] object-contain rounded-xl shadow-2xl"
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate((currentIndex + 1) % photos.length);
                }}
                aria-label="Next photo"
                className="absolute right-1 sm:right-4 z-10 p-3 rounded-full bg-white/10 hover:bg-white/25 border border-white/15 text-white backdrop-blur-md transition hover:scale-105"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="text-center max-w-2xl mx-auto min-h-6"
          >
            {currentPhoto.caption && (
              <p className="text-sm sm:text-base text-slate-200 font-medium bg-white/5 border border-white/10 px-4 py-2 rounded-full inline-block">
                {currentPhoto.caption}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
