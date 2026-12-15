import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Folder,
  FolderOpen,
  ChevronDown,
  Sparkles,
  Home,
  X,
} from "lucide-react";

export default function FolderSidebar({
  stations = [],
  eventsByStation = {},
  activeStationId,
  activeEventId,
  onSelectStation,
  onSelectEvent,
  mobileOpen = false,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const [rootExpanded, setRootExpanded] = useState(true);

  // Keep active station expanded automatically, while letting user toggle others
  const [manuallyToggled, setManuallyToggled] = useState({});

  const isStationExpanded = (stationId) => {
    if (Object.prototype.hasOwnProperty.call(manuallyToggled, stationId)) {
      return manuallyToggled[stationId];
    }
    return stationId === activeStationId;
  };

  const toggleStationExpand = (e, stationId) => {
    e.stopPropagation();
    setManuallyToggled((prev) => ({
      ...prev,
      [stationId]: !isStationExpanded(stationId),
    }));
  };

  const handleStationClick = (stationId) => {
    setManuallyToggled((prev) => ({ ...prev, [stationId]: true }));
    if (onSelectStation) {
      onSelectStation(stationId);
    } else {
      navigate(`/stations/${stationId}`);
    }
    if (onCloseMobile) onCloseMobile();
  };

  const handleEventClick = (stationId, eventId) => {
    if (onSelectEvent) {
      onSelectEvent(stationId, eventId);
    } else {
      navigate(`/stations/${stationId}?event=${eventId}`);
    }
    if (onCloseMobile) onCloseMobile();
  };

  const totalEventsCount = Object.values(eventsByStation).reduce(
    (sum, list) => sum + (list?.length || 0),
    0,
  );

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200/80 select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 font-bold text-lg tracking-tight group"
        >
          <span className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-white" />
          </span>
          <span>
            CYON <span className="text-blue-600 font-semibold">Archive</span>
          </span>
        </Link>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close folder sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Tree Container */}
      <div className="flex-1 overflow-y-auto px-3.5 py-2 space-y-1">
        {/* Root Node: "All Stations" (Styled like "All Files" in reference) */}
        <button
          type="button"
          onClick={() => setRootExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-blue-50/75 hover:bg-blue-50 text-blue-600 transition-colors"
        >
          <span className="flex items-center gap-2.5 font-semibold text-sm">
            <Folder className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
            <span>All Stations</span>
          </span>

          <span className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700 text-[11px] font-bold">
              {totalEventsCount || stations.length}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                rootExpanded ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {/* Stations List with Vertical Tree Guide Line */}
        <AnimatePresence initial={false}>
          {rootExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="ml-4 pl-3 border-l border-slate-200/90 space-y-1 pt-1">
                {stations.map((station) => {
                  const isCurrentStation = station._id === activeStationId;
                  const expanded = isStationExpanded(station._id);
                  const stationEvents = eventsByStation[station._id] || [];

                  return (
                    <div key={station._id} className="relative">
                      {/* Horizontal branch connector */}
                      <span className="absolute -left-3 top-4 w-2.5 h-px bg-slate-200/90" />

                      {/* Station Folder Row */}
                      <div
                        onClick={() => handleStationClick(station._id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter")
                            handleStationClick(station._id);
                        }}
                        className={`group flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all ${
                          isCurrentStation
                            ? "bg-blue-50/90 text-blue-600 font-semibold shadow-[inset_0_0_0_1px_rgba(37,99,235,0.14)]"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0 text-sm">
                          {expanded ? (
                            <FolderOpen className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                          ) : (
                            <Folder className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                          )}
                          <span className="truncate">{station.name}</span>
                        </span>

                        <span className="flex items-center gap-1.5 shrink-0 ml-2">
                          {stationEvents.length > 0 && (
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                isCurrentStation
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {stationEvents.length}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => toggleStationExpand(e, station._id)}
                            className="p-0.5 rounded hover:bg-slate-200/60 text-slate-400 hover:text-slate-700"
                            aria-label={`Toggle ${station.name} events`}
                          >
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                expanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </span>
                      </div>

                      {/* Nested Events Sub-tree */}
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="ml-4 pl-3 border-l border-slate-200/90 space-y-0.5 py-1">
                              {stationEvents.length === 0 ? (
                                <p className="text-xs text-slate-400 py-1.5 pl-2 italic">
                                  No events yet
                                </p>
                              ) : (
                                stationEvents.map((event) => {
                                  const isCurrentEvent =
                                    event._id === activeEventId;
                                  const photoCount = event.photoCount ?? 0;

                                  return (
                                    <div key={event._id} className="relative">
                                      <span className="absolute -left-3 top-3.5 w-2.5 h-px bg-slate-200/90" />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleEventClick(
                                            station._id,
                                            event._id,
                                          )
                                        }
                                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[13px] transition-all ${
                                          isCurrentEvent
                                            ? "bg-blue-50 text-blue-600 font-semibold"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                        }`}
                                      >
                                        <span className="flex items-center gap-2 min-w-0">
                                          <Folder className="w-3.5 h-3.5 fill-amber-400 text-amber-500 shrink-0" />
                                          <span className="truncate">
                                            {event.title}
                                          </span>
                                        </span>

                                        <span
                                          className={`ml-2 px-1.5 py-0.2 rounded-full text-[10px] font-semibold shrink-0 ${
                                            isCurrentEvent
                                              ? "bg-blue-100 text-blue-700"
                                              : "bg-slate-100 text-slate-500"
                                          }`}
                                        >
                                          {photoCount}
                                        </span>
                                      </button>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Back-to-Home Footer */}
      <div className="p-3.5 border-t border-slate-100">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Back to Landing Page</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative z-10 w-72 max-w-[85vw] h-full"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
