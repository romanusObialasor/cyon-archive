import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Lock, LayoutDashboard } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import CYON_LOGO from "/cyonlogo.png";

// High-resolution atmospheric church/community hero backdrop (swap with your own CYON photo anytime)
const HERO_BG_IMAGE =
  "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=2000&q=85";

export default function HeroSection() {
  const { user, isSuperAdmin } = useAuth();
  const { scrollY } = useScroll();

  // Subtle parallax & fade on hero text as the white stations section rises over it
  const textY = useTransform(scrollY, [0, 500], [0, 95]);
  const textOpacity = useTransform(scrollY, [0, 380], [1, 0.15]);

  const dashboardPath = isSuperAdmin ? "/superadmin" : "/station-admin";

  return (
    <section
      id="hero"
      className="relative min-h-[94vh] w-full flex flex-col justify-between overflow-hidden bg-slate-950"
    >
      {/* Fixed Parallax Background Image */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat scale-105 pointer-events-none"
        style={{ backgroundImage: `url(${HERO_BG_IMAGE})` }}
      >
        {/* Deep atmospheric overlay for crisp typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-900/55 to-slate-950/40" />
      </div>

      {/* Top Navigation Bar: Centered Nav Pill + Top-Right Login Button */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-6 flex items-center justify-between"
      >
        {/* Left Brand Mark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white font-semibold tracking-tight group"
        >
          <span className="h-9 w-9 rounded-xl bg-blue-600/90 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-105 transition-transform">
            <img
              src={CYON_LOGO}
              alt="CYON Logo"
              className="w-full h-full object-contain p-1"
            />
          </span>
          <span className="text-base sm:text-lg font-bold tracking-tight">
            CYON <span className="text-blue-300 font-medium">Archive</span>
          </span>
        </Link>

        {/* Centered Glassmorphic Nav */}
        <nav className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl shadow-black/10">
          <a
            href="#hero"
            className="px-4 py-1.5 rounded-full text-sm font-medium text-white bg-white/15 transition"
          >
            Home
          </a>
          <a
            href="#stations"
            className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition"
          >
            Stations
          </a>
          <a
            href="#stations"
            className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition"
          >
            Events Gallery
          </a>
        </nav>

        {/* Top-Right Login / Dashboard CTA */}
        <div>
          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-900 bg-white hover:bg-blue-50 shadow-lg shadow-black/20 transition-all hover:scale-[1.03] active:scale-[0.98]"
            >
              <LayoutDashboard className="w-4 h-4 text-blue-600" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold text-white bg-white/15 hover:bg-white hover:text-slate-900 backdrop-blur-xl border border-white/25 shadow-lg shadow-black/15 transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Login</span>
            </Link>
          )}
        </div>
      </motion.header>

      {/* Center Hero Header & Subheader */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 max-w-4xl mx-auto px-6 text-center my-auto pt-12 pb-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-300/30 backdrop-blur-md text-blue-100 text-xs sm:text-sm font-medium mb-6"
        >
          <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
          Catholic Youth Organization of Nigeria • Media Repository
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.08]"
        >
          Every Station. Every Moment.{" "}
          <span className="bg-gradient-to-r from-blue-300 via-sky-200 to-amber-200 bg-clip-text text-transparent">
            Preserved Forever.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-base sm:text-xl text-slate-200/90 max-w-2xl mx-auto leading-relaxed font-normal"
        >
          Explore official event archives, youth gatherings, and parish
          milestones organized seamlessly across every CYON station.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-9 flex items-center justify-center gap-4"
        >
          <a
            href="#stations"
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm sm:text-base shadow-xl shadow-blue-600/30 transition-all duration-300 hover:-translate-y-0.5"
          >
            <span>Browse Stations</span>
            <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
          </a>
        </motion.div>
      </motion.div>

      {/* Bottom White Blend Mask so the White Stations Section Melts Over the Fixed Hero */}
      <div className="relative z-10 h-36 w-full bg-gradient-to-b from-transparent via-white/75 to-white pointer-events-none" />
    </section>
  );
}
