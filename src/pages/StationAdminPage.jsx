import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  FolderKanban,
  ArrowLeft,
  FolderPlus,
  Folder,
  Calendar,
  Images,
  Upload,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

const INITIAL_EVENT_FORM = {
  title: "",
  eventDate: "",
  description: "",
  coverImage: null,
};

export default function StationAdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const assignedStationId = useMemo(() => {
    if (!user?.assignedStation) return "";
    return typeof user.assignedStation === "object"
      ? user.assignedStation._id
      : user.assignedStation;
  }, [user]);

  const [station, setStation] = useState(
    typeof user?.assignedStation === "object" ? user.assignedStation : null,
  );
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const [selectedEventId, setSelectedEventId] = useState("");
  const [photosState, setPhotosState] = useState({ eventId: null, list: [] });
  const [loadedEventId, setLoadedEventId] = useState(null);

  const [statusBanner, setStatusBanner] = useState(null);

  // Create / Edit Event Folder state
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState(INITIAL_EVENT_FORM);
  const [savingEvent, setSavingEvent] = useState(false);

  // Delete confirmation popup state (supports both 'event' and 'photo')
  const [deleteModal, setDeleteModal] = useState(null); // { type: 'event' | 'photo', id: string, title: string, eventObj?: object }
  const [deletingItem, setDeletingItem] = useState(false);

  // Multi-photo upload state
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [batchCaption, setBatchCaption] = useState("");
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const notify = (type, text) => {
    setStatusBanner({ type, text });
  };

  const refreshStationAndEvents = async () => {
    if (!assignedStationId) return;
    try {
      const [stationsRes, eventsRes] = await Promise.all([
        api.get("/stations"),
        api.get("/events"),
      ]);

      const stationList = stationsRes.data?.stations || [];
      const matched = stationList.find((s) => s._id === assignedStationId);
      if (matched) setStation(matched);

      const allEvents = eventsRes.data?.events || [];
      const mine = allEvents.filter((ev) => {
        const stId =
          typeof ev.stationId === "object" ? ev.stationId?._id : ev.stationId;
        return stId === assignedStationId;
      });
      setEvents(mine);
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Unable to refresh station events.",
      );
    }
  };

  // 1. Initial fetch for assigned station & its events
  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      if (!assignedStationId) {
        if (active) setLoadingEvents(false);
        return;
      }

      try {
        const [stationsRes, eventsRes] = await Promise.all([
          api.get("/stations"),
          api.get("/events"),
        ]);

        if (!active) return;

        const stationList = stationsRes.data?.stations || [];
        const matched = stationList.find((s) => s._id === assignedStationId);
        if (matched) setStation(matched);

        const allEvents = eventsRes.data?.events || [];
        const mine = allEvents.filter((ev) => {
          const stId =
            typeof ev.stationId === "object" ? ev.stationId?._id : ev.stationId;
          return stId === assignedStationId;
        });

        setEvents(mine);
        if (mine.length > 0) {
          setSelectedEventId((prev) => prev || mine[0]._id);
        }
      } catch (err) {
        if (active) {
          notify(
            "error",
            err.response?.data?.message || "Failed to load station events.",
          );
        }
      } finally {
        if (active) setLoadingEvents(false);
      }
    };

    loadInitial();
    return () => {
      active = false;
    };
  }, [assignedStationId]);

  // 2. Load photos when an event folder is selected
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
      .catch(() => {
        if (!active) return;
        setPhotosState({ eventId: selectedEventId, list: [] });
      })
      .finally(() => {
        if (active) setLoadedEventId(selectedEventId);
      });

    return () => {
      active = false;
    };
  }, [selectedEventId]);

  const photos =
    selectedEventId && photosState.eventId === selectedEventId
      ? photosState.list
      : [];
  const loadingPhotos = Boolean(
    selectedEventId && loadedEventId !== selectedEventId,
  );

  const selectedEvent = useMemo(
    () => events.find((ev) => ev._id === selectedEventId) || null,
    [events, selectedEventId],
  );

  const openCreateEvent = () => {
    setEditingEventId(null);
    setEventForm(INITIAL_EVENT_FORM);
    setShowEventForm(true);
  };

  const openEditEvent = (ev) => {
    setEditingEventId(ev._id);
    setEventForm({
      title: ev.title || "",
      eventDate: ev.eventDate ? String(ev.eventDate).slice(0, 10) : "",
      description: ev.description || "",
      coverImage: null,
    });
    setShowEventForm(true);
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    if (!assignedStationId) {
      notify("error", "No station is assigned to your account.");
      return;
    }

    setSavingEvent(true);
    setStatusBanner(null);

    try {
      const formData = new FormData();
      formData.append("title", eventForm.title.trim());
      formData.append("stationId", assignedStationId);
      if (eventForm.eventDate) {
        formData.append("eventDate", eventForm.eventDate);
      }
      if (eventForm.description.trim()) {
        formData.append("description", eventForm.description.trim());
      }
      if (eventForm.coverImage) {
        formData.append("coverImage", eventForm.coverImage);
      }

      if (editingEventId) {
        await api.put(`/events/${editingEventId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        notify("success", "Event folder updated.");
      } else {
        const { data } = await api.post("/events", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (data?.event?._id) {
          setSelectedEventId(data.event._id);
        }
        notify("success", "New event folder created.");
      }

      setShowEventForm(false);
      setEditingEventId(null);
      setEventForm(INITIAL_EVENT_FORM);
      await refreshStationAndEvents();
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Unable to save event folder.",
      );
    } finally {
      setSavingEvent(false);
    }
  };

  const confirmDeleteItem = async () => {
    if (!deleteModal) return;

    setDeletingItem(true);
    setStatusBanner(null);

    try {
      if (deleteModal.type === "event") {
        await api.delete(`/events/${deleteModal.id}`);
        if (selectedEventId === deleteModal.id) {
          setSelectedEventId("");
        }
        await refreshStationAndEvents();
        notify("success", `"${deleteModal.title}" deleted.`);
      } else if (deleteModal.type === "photo") {
        await api.delete(`/media/${deleteModal.id}`);
        setPhotosState((prev) => ({
          eventId: prev.eventId,
          list: prev.list.filter((item) => item._id !== deleteModal.id),
        }));
        await refreshStationAndEvents();
        notify("success", "Photo deleted.");
      }
      setDeleteModal(null);
    } catch (err) {
      setDeleteModal(null);
      notify(
        "error",
        err.response?.data?.message ||
          (deleteModal.type === "event"
            ? "Failed to delete event folder."
            : "Failed to delete photo."),
      );
    } finally {
      setDeletingItem(false);
    }
  };

  const handleBatchUpload = async (e) => {
    e.preventDefault();
    if (!selectedEventId || selectedFiles.length === 0) return;

    setUploadingPhotos(true);
    setStatusBanner(null);

    try {
      const formData = new FormData();
      formData.append("eventId", selectedEventId);
      if (batchCaption.trim()) {
        formData.append("caption", batchCaption.trim());
      }
      for (const file of selectedFiles) {
        formData.append("images", file);
      }

      await api.post(`/media/upload/${selectedEventId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const refreshed = await api.get(`/events/${selectedEventId}`);
      setPhotosState({
        eventId: selectedEventId,
        list: refreshed.data?.photos || [],
      });

      console.log("Batch upload successful:", refreshed.data);
      setSelectedFiles([]);
      setBatchCaption("");
      await refreshStationAndEvents();
      notify("success", "Photos uploaded to Cloudinary successfully.");
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Photo upload failed. Please try again.",
      );
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const stationDisplayName = station?.name || "Assigned Station";

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-8 py-3.5 sm:py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-10 w-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
              <FolderKanban className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
                {stationDisplayName} — Admin Workspace
              </h1>
              <p className="text-xs text-slate-500 truncate">
                {user?.name || user?.email} • Station Media Manager
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            {assignedStationId && (
              <Link
                to={`/stations/${assignedStationId}`}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Public Page</span>
              </Link>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200/80 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Status Alert */}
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

        {/* Create / Edit Event Folder Form */}
        {showEventForm && (
          <form
            onSubmit={handleEventSubmit}
            className="rounded-2xl bg-white border border-blue-200 shadow-lg shadow-blue-950/5 p-5 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {editingEventId
                  ? "Edit Event Folder"
                  : `New Event Folder in ${stationDisplayName}`}
              </h2>
              <button
                type="button"
                onClick={() => setShowEventForm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, title: e.target.value })
                  }
                  placeholder="e.g., 2026 Youth Week Celebration"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Event Date
                </label>
                <input
                  type="date"
                  value={eventForm.eventDate}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, eventDate: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={eventForm.description}
                onChange={(e) =>
                  setEventForm({ ...eventForm, description: e.target.value })
                }
                placeholder="Brief summary of the event..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <label className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-300 hover:border-blue-400 bg-slate-50/70 cursor-pointer transition">
              <Upload className="w-5 h-5 text-blue-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-700">
                  Folder Cover Photo (Optional)
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {eventForm.coverImage?.name ||
                    "Select a thumbnail cover for this event card"}
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  setEventForm({
                    ...eventForm,
                    coverImage: e.target.files?.[0] || null,
                  })
                }
              />
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowEventForm(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEvent}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                {savingEvent && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {savingEvent
                    ? "Saving..."
                    : editingEventId
                      ? "Update Folder"
                      : "Create Folder"}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Two-Column Workspace: Left Event Folders List + Right Photo Uploader & Album */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
          {/* Left Column: Event Folders */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Event Folders
                </h2>
                <p className="text-xs text-slate-500">
                  {events.length} {events.length === 1 ? "folder" : "folders"}{" "}
                  in your station
                </p>
              </div>

              <button
                type="button"
                onClick={openCreateEvent}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                <span>New Folder</span>
              </button>
            </div>

            {loadingEvents ? (
              <div className="py-10 text-center text-sm text-slate-400">
                Loading event folders...
              </div>
            ) : events.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                <Folder className="w-9 h-9 fill-amber-400 text-amber-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800">
                  No event folders yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Click &ldquo;New Folder&rdquo; to create your first album.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {events.map((ev) => {
                  const isActive = ev._id === selectedEventId;
                  return (
                    <div
                      key={ev._id}
                      onClick={() => setSelectedEventId(ev._id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setSelectedEventId(ev._id);
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? "bg-blue-50/90 border-blue-300 shadow-2xs"
                          : "bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50/70"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Folder className="w-5 h-5 fill-amber-400 text-amber-500 shrink-0" />
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold truncate ${
                              isActive ? "text-blue-700" : "text-slate-900"
                            }`}
                          >
                            {ev.title}
                          </p>
                          <p className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{ev.photoCount ?? 0} photos</span>
                            {ev.eventDate && (
                              <>
                                <span>•</span>
                                <span>
                                  {new Date(ev.eventDate).toLocaleDateString()}
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditEvent(ev)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white transition cursor-pointer"
                          title="Edit folder"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteModal({
                              type: "event",
                              id: ev._id,
                              title: ev.title,
                            })
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white transition cursor-pointer"
                          title="Delete folder"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Upload Dropzone & Folder Photos */}
          <div className="lg:col-span-8 space-y-6">
            {!selectedEvent ? (
              <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
                <Images className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">
                  Select or Create an Event Folder
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Choose an event folder on the left to upload photos and manage
                  its gallery.
                </p>
              </div>
            ) : (
              <>
                {/* Batch Upload Card */}
                <form
                  onSubmit={handleBatchUpload}
                  className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                        Active Event Folder
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        {selectedEvent.title}
                      </h2>
                    </div>

                    {selectedEvent.eventDate && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        {new Date(selectedEvent.eventDate).toLocaleDateString(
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

                  {/* File Picker */}
                  <label className="block rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/70 hover:bg-blue-50/30 p-7 text-center cursor-pointer transition">
                    <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-800">
                      {selectedFiles.length > 0
                        ? `${selectedFiles.length} ${
                            selectedFiles.length === 1 ? "photo" : "photos"
                          } ready to upload`
                        : "Click to select event photos"}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Supports selecting multiple JPG, PNG, or WEBP files at
                      once
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) =>
                        setSelectedFiles(Array.from(e.target.files || []))
                      }
                    />
                  </label>

                  {/* Optional Batch Caption + Submit */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={batchCaption}
                      onChange={(e) => setBatchCaption(e.target.value)}
                      placeholder="Optional caption for uploaded photos..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600"
                    />
                    <button
                      type="submit"
                      disabled={uploadingPhotos || selectedFiles.length === 0}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
                    >
                      {uploadingPhotos ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>
                            Upload{" "}
                            {selectedFiles.length > 0
                              ? `(${selectedFiles.length})`
                              : ""}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Current Folder Photo Grid */}
                <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900">
                      Uploaded Photos ({photos.length})
                    </h3>
                  </div>

                  {loadingPhotos ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="aspect-square rounded-xl bg-slate-200/80 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : photos.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-400">
                      No photos in &ldquo;{selectedEvent.title}&rdquo; yet.
                      Upload images above!
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {photos.map((photo) => (
                        <div
                          key={photo._id}
                          className="group relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80"
                        >
                          <img
                            src={photo.imageUrl}
                            alt={photo.caption || "Uploaded event photo"}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-between">
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteModal({
                                  type: "photo",
                                  id: photo._id,
                                  title: photo.caption || "this photo",
                                })
                              }
                              title="Delete photo"
                              className="self-end p-2 rounded-lg bg-red-600 hover:bg-red-500 text-white shadow-sm transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            {photo.caption && (
                              <p className="text-[11px] text-white font-medium line-clamp-2">
                                {photo.caption}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirmation Popup Modal */}
      <AnimatePresence>
        {deleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!deletingItem) setDeleteModal(null);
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
                    {deleteModal.type === "event"
                      ? "Delete Event Folder?"
                      : "Delete Photo?"}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {deleteModal.type === "event" ? (
                      <>
                        Are you sure you want to delete{" "}
                        <span className="font-bold text-slate-900">
                          &ldquo;{deleteModal.title}&rdquo;
                        </span>{" "}
                        and all photos inside it? This cannot be undone.
                      </>
                    ) : (
                      <>
                        Are you sure you want to remove{" "}
                        <span className="font-bold text-slate-900">
                          &ldquo;{deleteModal.title}&rdquo;
                        </span>{" "}
                        from this event album?
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={deletingItem}
                  onClick={() => setDeleteModal(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingItem}
                  onClick={confirmDeleteItem}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-red-400 text-white text-sm font-semibold shadow-sm transition cursor-pointer min-w-[126px]"
                >
                  {deletingItem ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>
                        {deleteModal.type === "event"
                          ? "Delete Folder"
                          : "Delete Photo"}
                      </span>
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
