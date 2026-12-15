import { motion } from "framer-motion";
import {
  Folder,
  Calendar,
  Images,
  ArrowUpRight,
  FolderOpen,
} from "lucide-react";

const formatEventDate = (dateValue) => {
  if (!dateValue) return "Date not set";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Date not set";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function EventCardGrid({
  events = [],
  loading = false,
  searchQuery = "",
  onSelectEvent,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden animate-pulse"
          >
            <div className="h-44 bg-slate-200/80" />
            <div className="p-5 space-y-3">
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-3.5 w-1/3 bg-slate-100 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded pt-2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 py-16 px-6 text-center"
      >
        <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200/70 flex items-center justify-center mx-auto mb-4">
          <FolderOpen className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          {searchQuery ? "No matching events found" : "No event folders yet"}
        </h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mt-1.5">
          {searchQuery
            ? `No event folders matched "${searchQuery}". Try searching with a different keyword.`
            : "This station has not published any event albums yet. Check back soon!"}
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
      {events.map((event, index) => {
        const previewUrl = event.previewUrl || event.coverImage?.url || "";
        const photoCount = event.photoCount ?? 0;

        return (
          <motion.button
            key={event._id}
            type="button"
            onClick={() => onSelectEvent(event._id)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: Math.min(index * 0.04, 0.25),
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -4 }}
            className="group text-left rounded-2xl bg-white border border-slate-200/90 hover:border-blue-400 shadow-xs hover:shadow-xl hover:shadow-blue-950/5 transition-all duration-300 overflow-hidden flex flex-col focus:outline-none focus:ring-4 focus:ring-blue-500/15"
          >
            {/* Preview Banner */}
            <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-slate-100 via-blue-50/60 to-amber-50/60">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={event.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-slate-400">
                  <Folder className="w-12 h-12 fill-amber-400/90 text-amber-500 mb-1.5 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-medium text-slate-500">
                    Empty Folder
                  </span>
                </div>
              )}

              {/* Subtle bottom vignette when image is present */}
              {previewUrl && (
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
              )}

              {/* Top-left Folder Badge */}
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-md text-slate-800 text-xs font-semibold shadow-xs">
                <Folder className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>Event Folder</span>
              </div>

              {/* Top-right Photo Count Pill */}
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white text-xs font-semibold">
                <Images className="w-3.5 h-3.5 text-blue-300" />
                <span>
                  {photoCount} {photoCount === 1 ? "Photo" : "Photos"}
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {event.title}
                  </h3>
                  <span className="h-7 w-7 rounded-full bg-slate-50 group-hover:bg-blue-600 text-slate-400 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-blue-500" />
                  <span>{formatEventDate(event.eventDate)}</span>
                </p>

                <p className="mt-2.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {event.description ||
                    "Click to open this event folder and browse captured memories."}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                <span>View Album</span>
                <span className="group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
