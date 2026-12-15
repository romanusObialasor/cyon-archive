import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  ShieldCheck,
  ArrowLeft,
  Building2,
  UserPlus,
  FolderOpen,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  Upload,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

const INITIAL_STATION_FORM = {
  name: "",
  location: "",
  description: "",
  coverImage: null,
  profilePic: null,
};

const INITIAL_ADMIN_FORM = {
  name: "",
  email: "",
  password: "",
  assignedStation: "",
};

export default function SuperAdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stations, setStations] = useState([]);
  const [events, setEvents] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("stations"); // 'stations' | 'admins'
  const [statusBanner, setStatusBanner] = useState(null); // { type: 'success' | 'error', text: string }

  // Station create / edit form state
  const [showStationForm, setShowStationForm] = useState(false);
  const [editingStationId, setEditingStationId] = useState(null);
  const [stationForm, setStationForm] = useState(INITIAL_STATION_FORM);
  const [savingStation, setSavingStation] = useState(false);

  // Delete confirmation modal state
  const [stationToDelete, setStationToDelete] = useState(null); // { _id, name }
  const [deletingStation, setDeletingStation] = useState(false);

  // Station Admin creation state
  const [adminForm, setAdminForm] = useState(INITIAL_ADMIN_FORM);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const notify = (type, text) => {
    setStatusBanner({ type, text });
  };

  const refreshDashboardData = async () => {
    try {
      const [stationsRes, eventsRes, usersRes] = await Promise.all([
        api.get("/stations"),
        api.get("/events"),
        api.get("/auth/users"),
      ]);

      const stationList = stationsRes.data?.stations || [];
      setStations(stationList);
      setEvents(eventsRes.data?.events || []);

      if (Array.isArray(usersRes.data?.users)) {
        setAdmins(
          usersRes.data.users.filter((u) => u.role === "STATION_ADMIN"),
        );
      }

      setAdminForm((prev) => ({
        ...prev,
        assignedStation: prev.assignedStation || stationList[0]?._id || "",
      }));
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Failed to refresh dashboard data.",
      );
    }
  };

  useEffect(() => {
    let active = true;

    const initLoad = async () => {
      try {
        const [stationsRes, eventsRes, usersRes] = await Promise.all([
          api.get("/stations"),
          api.get("/events"),
          api.get("/auth/users"),
        ]);

        if (!active) return;

        const stationList = stationsRes.data?.stations || [];
        setStations(stationList);
        setEvents(eventsRes.data?.events || []);

        if (Array.isArray(usersRes.data?.users)) {
          setAdmins(
            usersRes.data.users.filter((u) => u.role === "STATION_ADMIN"),
          );
        }

        setAdminForm((prev) => ({
          ...prev,
          assignedStation: prev.assignedStation || stationList[0]?._id || "",
        }));
      } catch (err) {
        if (active) {
          notify(
            "error",
            err.response?.data?.message || "Failed to load dashboard data.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initLoad();
    return () => {
      active = false;
    };
  }, []);

  const eventCountByStation = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const stId =
        typeof ev.stationId === "object" ? ev.stationId?._id : ev.stationId;
      if (stId) map[stId] = (map[stId] || 0) + 1;
    }
    return map;
  }, [events]);

  const openCreateStation = () => {
    setEditingStationId(null);
    setStationForm(INITIAL_STATION_FORM);
    setShowStationForm(true);
  };

  const openEditStation = (station) => {
    setEditingStationId(station._id);
    setStationForm({
      name: station.name || "",
      location: station.location || "",
      description: station.description || "",
      coverImage: null,
      profilePic: null,
    });
    setShowStationForm(true);
  };

  const handleStationSubmit = async (e) => {
    e.preventDefault();
    setSavingStation(true);
    setStatusBanner(null);

    try {
      const formData = new FormData();
      formData.append("name", stationForm.name.trim());
      formData.append("location", stationForm.location.trim());
      formData.append("description", stationForm.description.trim());
      if (stationForm.coverImage) {
        formData.append("coverImage", stationForm.coverImage);
      }
      if (stationForm.profilePic) {
        formData.append("profilePic", stationForm.profilePic);
      }

      if (editingStationId) {
        await api.put(`/stations/${editingStationId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        notify("success", "Station updated successfully.");
      } else {
        await api.post("/stations", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        notify("success", "New CYON station created.");
      }

      setShowStationForm(false);
      setEditingStationId(null);
      setStationForm(INITIAL_STATION_FORM);
      await refreshDashboardData();
    } catch (err) {
      notify("error", err.response?.data?.message || "Unable to save station.");
    } finally {
      setSavingStation(false);
    }
  };

  const confirmDeleteStation = async () => {
    if (!stationToDelete) return;

    setDeletingStation(true);
    setStatusBanner(null);

    try {
      await api.delete(`/stations/${stationToDelete._id}`);
      const deletedName = stationToDelete.name;
      setStationToDelete(null);
      notify("success", `"${deletedName}" has been deleted.`);
      await refreshDashboardData();
    } catch (err) {
      setStationToDelete(null);
      notify(
        "error",
        err.response?.data?.message || "Failed to delete station.",
      );
    } finally {
      setDeletingStation(false);
    }
  };

  const handleCreateStationAdmin = async (e) => {
    e.preventDefault();
    setCreatingAdmin(true);
    setStatusBanner(null);

    try {
      const payload = {
        name: adminForm.name.trim(),
        email: adminForm.email.trim(),
        password: adminForm.password,
        role: "STATION_ADMIN",
        assignedStationId: adminForm.assignedStation,
      };

      await api.post("/auth/station-admins", payload);

      setAdminForm((prev) => ({
        name: "",
        email: "",
        password: "",
        assignedStation: prev.assignedStation,
      }));
      await refreshDashboardData();
      notify("success", `Station Admin account created for ${payload.email}.`);
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Could not create Station Admin.",
      );
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      {/* Mobile-Responsive Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-8 py-3.5 sm:py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
                Superadmin Console
              </h1>
              <p className="text-xs text-slate-500 truncate">
                {user?.name || user?.email} • Full Repository Access
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200/80 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Status Banner */}
        {statusBanner && (
          <div
            className={`rounded-2xl px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium border ${
              statusBanner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {statusBanner.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{statusBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="p-1 rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Stations
              </span>
              <span className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? "—" : stations.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Event Folders
              </span>
              <span className="h-9 w-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                <FolderOpen className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? "—" : events.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Station Admins
              </span>
              <span className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? "—" : admins.length}
            </p>
          </div>
        </div>

        {/* Section Switcher Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("stations")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                activeTab === "stations"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Stations Directory</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("admins")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                activeTab === "admins"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Assign Station Admins</span>
            </button>
          </div>

          {activeTab === "stations" && (
            <button
              type="button"
              onClick={openCreateStation}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Station</span>
            </button>
          )}
        </div>

        {/* TAB 1: STATIONS MANAGEMENT */}
        {activeTab === "stations" && (
          <div className="space-y-6">
            {showStationForm && (
              <form
                onSubmit={handleStationSubmit}
                className="rounded-2xl bg-white border border-blue-200 shadow-lg shadow-blue-950/5 p-5 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    {editingStationId
                      ? "Edit CYON Station"
                      : "Create New CYON Station"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowStationForm(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Station Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={stationForm.name}
                      onChange={(e) =>
                        setStationForm({ ...stationForm, name: e.target.value })
                      }
                      placeholder="e.g., St. Augustine Station"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={stationForm.location}
                      onChange={(e) =>
                        setStationForm({
                          ...stationForm,
                          location: e.target.value,
                        })
                      }
                      placeholder="e.g., Makurdi Deanery"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={stationForm.description}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="Short overview of this station's youth activities and archive..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <label className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-300 hover:border-blue-400 bg-slate-50/70 cursor-pointer transition">
                    <Upload className="w-5 h-5 text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700">
                        Cover Photo
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {stationForm.coverImage?.name ||
                          "Choose banner image (optional)"}
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        setStationForm({
                          ...stationForm,
                          coverImage: e.target.files?.[0] || null,
                        })
                      }
                    />
                  </label>

                  <label className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-300 hover:border-blue-400 bg-slate-50/70 cursor-pointer transition">
                    <Upload className="w-5 h-5 text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700">
                        Station Emblem / Avatar
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {stationForm.profilePic?.name ||
                          "Choose logo or profile pic (optional)"}
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        setStationForm({
                          ...stationForm,
                          profilePic: e.target.files?.[0] || null,
                        })
                      }
                    />
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowStationForm(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingStation}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                  >
                    {savingStation && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <span>
                      {savingStation
                        ? "Saving..."
                        : editingStationId
                          ? "Update Station"
                          : "Create Station"}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* Stations List Table */}
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4 sm:px-6">Station</th>
                      <th className="py-3.5 px-4 sm:px-6">Location</th>
                      <th className="py-3.5 px-4 sm:px-6">Events</th>
                      <th className="py-3.5 px-4 sm:px-6 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-10 text-center text-slate-400"
                        >
                          Loading stations...
                        </td>
                      </tr>
                    ) : stations.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-10 text-center text-slate-500"
                        >
                          No stations created yet. Click &ldquo;New
                          Station&rdquo; to get started.
                        </td>
                      </tr>
                    ) : (
                      stations.map((st) => (
                        <tr
                          key={st._id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-4 px-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <span className="h-9 w-9 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center font-bold text-amber-600 shrink-0">
                                {st.name?.charAt(0)?.toUpperCase() || "S"}
                              </span>
                              <div className="min-w-0">
                                <Link
                                  to={`/stations/${st._id}`}
                                  className="font-bold text-slate-900 hover:text-blue-600 block truncate"
                                >
                                  {st.name}
                                </Link>
                                <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                                  {st.description || "No description"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 sm:px-6 text-slate-600 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                              <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                              {st.location || "—"}
                            </span>
                          </td>
                          <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                              {eventCountByStation[st._id] || 0} Events
                            </span>
                          </td>
                          <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditStation(st)}
                                className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                                title="Edit station"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setStationToDelete({
                                    _id: st._id,
                                    name: st.name,
                                  })
                                }
                                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Delete station"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ASSIGN STATION ADMINS */}
        {activeTab === "admins" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7">
            <form
              onSubmit={handleCreateStationAdmin}
              className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-8 shadow-xs space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">
                Create Station Admin Account
              </h2>
              <p className="text-xs text-slate-500">
                Provision credentials and assign the admin to a specific CYON
                station.
              </p>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={adminForm.name}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, name: e.target.value })
                  }
                  placeholder="e.g., John Okafor"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={adminForm.email}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, email: e.target.value })
                  }
                  placeholder="station.admin@cyonarchive.org"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Temporary Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={adminForm.password}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, password: e.target.value })
                  }
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Assigned Station *
                </label>
                <select
                  required
                  value={adminForm.assignedStation}
                  onChange={(e) =>
                    setAdminForm({
                      ...adminForm,
                      assignedStation: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                >
                  <option value="">Select a station...</option>
                  {stations.map((st) => (
                    <option key={st._id} value={st._id}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={creatingAdmin || stations.length === 0}
                className="w-full py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white font-semibold text-sm shadow-sm transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {creatingAdmin && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {creatingAdmin
                    ? "Creating Account..."
                    : "Create Station Admin"}
                </span>
              </button>
            </form>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-8 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Station Admins Directory
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                All registered Station Admin accounts and their assigned
                parishes.
              </p>

              {admins.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
                  No station admins created yet. Use the form to add one.
                </div>
              ) : (
                <div className="space-y-3">
                  {admins.map((adm) => {
                    const populatedName =
                      typeof adm.assignedStation === "object"
                        ? adm.assignedStation?.name
                        : null;
                    const matchedStation = stations.find(
                      (s) =>
                        s._id ===
                        (typeof adm.assignedStation === "object"
                          ? adm.assignedStation?._id
                          : adm.assignedStation),
                    );

                    return (
                      <div
                        key={adm._id || adm.email}
                        className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-slate-900 truncate">
                            {adm.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {adm.email}
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold shrink-0">
                          {populatedName ||
                            matchedStation?.name ||
                            "Station Assigned"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Delete Confirmation Popup Modal */}
      <AnimatePresence>
        {stationToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!deletingStation) setStationToDelete(null);
              }}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100"
            >
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Delete Station?
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Are you sure you want to delete{" "}
                    <span className="font-bold text-slate-900">
                      &ldquo;{stationToDelete.name}&rdquo;
                    </span>
                    ? This will permanently remove the station and its
                    associated folders and photos.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={deletingStation}
                  onClick={() => setStationToDelete(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingStation}
                  onClick={confirmDeleteStation}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-red-400 text-white text-sm font-semibold shadow-sm transition cursor-pointer min-w-[132px]"
                >
                  {deletingStation ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Station</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
