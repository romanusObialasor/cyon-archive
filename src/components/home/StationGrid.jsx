import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MapPin,
  FolderOpen,
  ArrowUpRight,
  Search,
  Building2,
} from "lucide-react";
import api from "../../api/axios";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1200&q=80";

export default function StationGrid() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchStations = async () => {
      try {
        const { data } = await api.get("/stations");
        if (isMounted && data.success) {
          setStations(data.stations || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Unable to load stations right now.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchStations();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredStations = stations.filter((station) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      station.name?.toLowerCase().includes(q) ||
      station.location?.toLowerCase().includes(q) ||
      station.description?.toLowerCase().includes(q)
    );
  });

  return (
    <section
      id="stations"
      className="relative z-10 bg-white pt-6 pb-24 px-4 sm:px-8 border-t border-slate-100/80"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">
              Parish Directory
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Explore CYON Stations
            </h2>
            <p className="mt-2 text-slate-500 max-w-xl text-sm sm:text-base">
              Select a station below to open its folder directory, browse event
              albums, and view high-resolution memories.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search station or location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
            />
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm animate-pulse"
              >
                <div className="h-48 bg-slate-200" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-2/3 bg-slate-200 rounded" />
                  <div className="h-4 w-1/2 bg-slate-100 rounded" />
                  <div className="h-10 w-full bg-slate-100 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50/70 p-8 text-center text-red-700">
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredStations.length === 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-14 text-center">
            <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">
              No stations found
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {search
                ? `No stations matched "${search}". Try another keyword.`
                : "No stations have been added yet."}
            </p>
          </div>
        )}

        {/* Stations Card Grid */}
        {!loading && !error && filteredStations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredStations.map((station, index) => {
              const coverUrl = station.coverImage?.url || FALLBACK_COVER;
              const profileUrl = station.profilePic?.url;
              const eventCount =
                station.eventCount ?? station.events?.length ?? 0;

              return (
                <motion.div
                  key={station._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.06, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    to={`/stations/${station._id}`}
                    className="group block h-full rounded-2xl bg-white border border-slate-200/80 hover:border-blue-300 shadow-sm hover:shadow-xl hover:shadow-blue-950/5 transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    {/* Cover Image */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                      <img
                        src={coverUrl}
                        alt={station.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />

                      {/* Event Count Pill */}
                      <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-slate-800 text-xs font-semibold shadow-sm">
                        <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
                        <span>
                          {eventCount} {eventCount === 1 ? "Event" : "Events"}
                        </span>
                      </div>

                      {/* Overlapping Profile Emblem */}
                      <div className="absolute -bottom-6 left-6 h-14 w-14 rounded-2xl border-4 border-white bg-blue-600 shadow-md overflow-hidden flex items-center justify-center">
                        {profileUrl ? (
                          <img
                            src={profileUrl}
                            alt={`${station.name} emblem`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-bold text-lg">
                            {station.name?.charAt(0)?.toUpperCase() || "S"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="pt-9 pb-6 px-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                            {station.name}
                          </h3>
                          <span className="h-8 w-8 rounded-full bg-slate-50 group-hover:bg-blue-600 text-slate-400 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>

                        {station.location && (
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span className="line-clamp-1">
                              {station.location}
                            </span>
                          </p>
                        )}

                        <p className="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {station.description ||
                            "Official CYON station event archive and media repository."}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                        <span>Open Station Folder</span>
                        <span className="group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
