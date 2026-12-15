import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Images,
  Maximize2,
  ImageOff,
  Share2,
  Check,
} from "lucide-react";
import ImageModal from "./ImageModal";

export default function PhotoGallery({
  event,
  photos = [],
  loading = false,
  onBackToEvents,
}) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [copied, setCopied] = useState(false);

  const formattedDate = event?.eventDate
    ? new Date(event.eventDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    if (event?._id && !url.pathname.includes(event._id)) {
      url.searchParams.set("event", event._id);
    }
    return url.toString();
  };

  const handleShareEvent = async () => {
    const shareUrl = getShareUrl();
    const shareTitle = event?.title || "Event Photo Album";
    const shareText = `Check out photos from ${shareTitle}`;

    // Use native mobile share sheet when supported (e.g., WhatsApp on phones)
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // Ignore if user cancelled the share sheet; fall through to copy on real errors
        if (err?.name === "AbortError") return;
      }
    }

    // Desktop / fallback: copy link to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div>
      {/* Event Sub-Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80">
        <div>
          <button
            type="button"
            onClick={onBackToEvents}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 mb-2 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Event Folders</span>
          </button>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {event?.title || "Event Album"}
          </h2>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500">
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-500" />
                {formattedDate}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <Images className="w-4 h-4 text-amber-500" />
              {photos.length} {photos.length === 1 ? "Photo" : "Photos"}
            </span>
          </div>
        </div>

        {/* Share Event Action */}
        <div className="self-start sm:self-center">
          <button
            type="button"
            onClick={handleShareEvent}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all shadow-xs ${
              copied
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-blue-600" />
                <span>Share Event</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="aspect-square rounded-2xl bg-slate-200/80 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && photos.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 py-16 px-6 text-center">
          <ImageOff className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900">
            No photos in this folder yet
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Photos uploaded to this event by the station admin will appear here.
          </p>
        </div>
      )}

      {/* Photo Grid */}
      {!loading && photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo, index) => (
            <motion.button
              key={photo._id || index}
              type="button"
              onClick={() => setSelectedIndex(index)}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.3,
                delay: Math.min(index * 0.03, 0.25),
              }}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all focus:outline-none focus:ring-4 focus:ring-blue-500/20"
            >
              <img
                src={photo.imageUrl}
                alt={photo.caption || `Photo ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3.5 text-left">
                <div className="self-end h-8 w-8 rounded-full bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center text-white">
                  <Maximize2 className="w-4 h-4" />
                </div>

                {photo.caption && (
                  <p className="text-xs font-medium text-white line-clamp-2">
                    {photo.caption}
                  </p>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Full-Screen Lightbox Modal */}
      <ImageModal
        photos={photos}
        currentIndex={selectedIndex}
        onClose={() => setSelectedIndex(null)}
        onNavigate={(newIndex) => setSelectedIndex(newIndex)}
      />
    </div>
  );
}
