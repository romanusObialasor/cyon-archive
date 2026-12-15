import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  FolderTree,
  MapPin,
  Lock,
  LayoutDashboard,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import FolderSidebar from "../components/explorer/FolderSidebar";
import EventCardGrid from "../components/explorer/EventCardGrid";
import PhotoGallery from "../components/explorer/PhotoGallery";

export default function StationExplorerPage() {
  const { stationId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isSuperAdmin } = useAuth();

  const selectedEventId = searchParams.get("event");

  const [stations, setStations] = useState([]);
  const [eventsByStation, setEventsByStation] = useState({});
  const [photosState, setPhotosState] = useState({ eventId: null, list: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loadingStations, setLoadingStations] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadedEventId, setLoadedEventId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // 1. Fetch all stations & all events (for sidebar tree + current station events)
  useEffect(() => {
    let active = true;

    const loadDirectory = async () => {
      try {
        const [stationsRes, eventsRes] = await Promise.all([
          api.get("/stations"),
          api.get("/events"),
        ]);

        if (!active) return;

        const stationList = stationsRes.data?.stations || [];
        const allEvents = eventsRes.data?.events || [];

        setStations(stationList);

        const grouped = {};
        for (const st of stationList) {
          grouped[st._id] = [];
        }
        for (const ev of allEvents) {
          const stId =
            typeof ev.stationId === "object" ? ev.stationId?._id : ev.stationId;
          if (stId) {
            if (!grouped[stId]) grouped[stId] = [];
            grouped[stId].push(ev);
          }
        }
        setEventsByStation(grouped);
      } catch (err) {
        if (active) {
          setErrorMessage(
            err.response?.data?.message || "Failed to load station directory.",
          );
        }
      } finally {
        if (active) {
          setLoadingStations(false);
          setLoadingEvents(false);
        }
      }
    };

    loadDirectory();
    return () => {
      active = false;
    };
  }, []);

  // 2. Fetch photos whenever an event folder is opened (async callbacks only)
  useEffect(() => {
    if (!selectedEventId) return;

    let active = true;

    api
      .get(`/events/${selectedEventId}`)
      .then(({ data }) => {
        if (!active) return;
        setPhotosState({
          eventId: selectedEventId,
          list: data?.success ? data.photos || [] : [],
        });
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load event photos:", err);
        setPhotosState({ eventId: selectedEventId, list: [] });
      })
      .finally(() => {
        if (active) setLoadedEventId(selectedEventId);
      });

    return () => {
      active = false;
    };
  }, [selectedEventId]);

  // Derived photo list & loading flag (no synchronous setState needed)
  const photos =
    selectedEventId && photosState.eventId === selectedEventId
      ? photosState.list
      : [];
  const loadingPhotos = Boolean(
    selectedEventId && loadedEventId !== selectedEventId,
  );

  const currentStation = useMemo(
    () => stations.find((s) => s._id === stationId) || null,
    [stations, stationId],
  );

  const stationEvents = useMemo(
    () => eventsByStation[stationId] || [],
    [eventsByStation, stationId],
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return stationEvents;
    return stationEvents.filter(
      (ev) =>
        ev.title?.toLowerCase().includes(q) ||
        ev.description?.toLowerCase().includes(q),
    );
  }, [stationEvents, searchQuery]);

  const activeEvent = useMemo(
    () => stationEvents.find((ev) => ev._id === selectedEventId) || null,
    [stationEvents, selectedEventId],
  );

  const handleSelectStation = (targetStationId) => {
    setSearchQuery("");
    navigate(`/stations/${targetStationId}`);
  };

  const handleSelectEvent = (targetStationId, targetEventId) => {
    if (targetStationId !== stationId) {
      navigate(`/stations/${targetStationId}?event=${targetEventId}`);
    } else {
      setSearchParams({ event: targetEventId });
    }
  };

  const handleBackToEvents = () => {
    setSearchParams({});
  };

  const dashboardPath = isSuperAdmin ? "/superadmin" : "/station-admin";

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex">
      {/* Left Folder Tree Sidebar */}
      <FolderSidebar
        stations={stations}
        eventsByStation={eventsByStation}
        activeStationId={stationId}
        activeEventId={selectedEventId}
        onSelectStation={handleSelectStation}
        onSelectEvent={handleSelectEvent}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right / Middle Main Explorer Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Explorer Bar with Search & Auth Action */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-8 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            {/* Mobile Folder Drawer Button + Search Bar */}
            <div className="flex items-center gap-3 flex-1 max-w-xl">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0"
              >
                <FolderTree className="w-4 h-4 text-amber-500" />
                <span>Folders</span>
              </button>

              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    currentStation
                      ? `Search events in ${currentStation.name}...`
                      : "Search event folders..."
                  }
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100/80 border border-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Top-Right Login / Dashboard CTA */}
            <div className="shrink-0">
              {user ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 shadow-sm transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 transition"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Middle Content Area */}
        <main className="flex-1 px-4 sm:px-8 py-8">
          <div className="max-w-6xl mx-auto">
            {errorMessage ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 font-medium">
                {errorMessage}
              </div>
            ) : (
              <>
                {/* Station Context Banner */}
                {!selectedEventId && (
                  <div className="mb-8">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1.5">
                      <span>Station Folder</span>
                      {currentStation?.location && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="inline-flex items-center gap-1 text-slate-500 normal-case tracking-normal font-medium">
                            <MapPin className="w-3.5 h-3.5 text-blue-500" />
                            {currentStation.location}
                          </span>
                        </>
                      )}
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                      {loadingStations
                        ? "Loading Station..."
                        : currentStation?.name || "Station Archive"}
                    </h1>

                    {currentStation?.description && (
                      <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
                        {currentStation.description}
                      </p>
                    )}
                  </div>
                )}

                {/* Switch Between Event Cards and Photo Gallery */}
                <AnimatePresence mode="wait">
                  {selectedEventId ? (
                    <motion.div
                      key={`gallery-${selectedEventId}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                    >
                      <PhotoGallery
                        event={
                          activeEvent || {
                            _id: selectedEventId,
                            title: "Event Album",
                          }
                        }
                        photos={photos}
                        loading={loadingPhotos}
                        onBackToEvents={handleBackToEvents}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`events-${stationId}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                    >
                      <EventCardGrid
                        events={filteredEvents}
                        loading={loadingEvents}
                        searchQuery={searchQuery}
                        onSelectEvent={(eventId) =>
                          handleSelectEvent(stationId, eventId)
                        }
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
