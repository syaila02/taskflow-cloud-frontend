import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Menu,
  X,
  ArrowRight,
  FolderKanban,
  CheckSquare,
  Kanban,
  Users,
  Calendar,
  Activity,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Clock,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

interface FeatureItem {
  title: string;
  description: string;
  icon: React.ElementType;
  accentClass: string;
}

const FEATURES: FeatureItem[] = [
  {
    title: 'Project Management',
    description:
      'Kelola seluruh proyek tim dari satu workspace terpusat dengan struktur anggota, peran, dan target yang jelas.',
    icon: FolderKanban,
    accentClass: 'bg-blue-50 text-flow-primary border-blue-200/70',
  },
  {
    title: 'Task Management',
    description:
      'Buat, tugaskan, dan prioritaskan pekerjaan dengan kontrol status, deadline, serta pencarian dan filter cepat.',
    icon: CheckSquare,
    accentClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
  },
  {
    title: 'Kanban Board',
    description:
      'Visualisasikan alur kerja dari To Do hingga Done dengan papan Kanban interaktif yang responsif dan mudah dipindahkan.',
    icon: Kanban,
    accentClass: 'bg-sky-50 text-sky-600 border-sky-200/70',
  },
  {
    title: 'Team Collaboration',
    description:
      'Undang anggota tim ke proyek menggunakan token aman dan atur hak akses berbasis role: Owner, Admin, dan Member.',
    icon: Users,
    accentClass: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
  },
  {
    title: 'Calendar & Deadline Tracking',
    description:
      'Pantau jadwal jatuh tempo seluruh tugas secara bulanan dan identifikasi pekerjaan yang mendekati atau melewati tenggat.',
    icon: Calendar,
    accentClass: 'bg-amber-50 text-amber-600 border-amber-200/70',
  },
  {
    title: 'Progress Monitoring',
    description:
      'Dapatkan ringkasan metrik penyelesaian tugas, jumlah proyek aktif, dan beban kerja tim secara real-time di dashboard.',
    icon: Activity,
    accentClass: 'bg-rose-50 text-rose-600 border-rose-200/70',
  },
];

const WORKFLOW_PILLARS = [
  {
    title: 'Satu Workspace untuk Semua Alur Kerja',
    description:
      'Berpindah dengan mulus antara daftar tugas terstruktur, papan Kanban, dan kalender deadline menggunakan sumber data yang saling terhubung.',
    icon: Sparkles,
  },
  {
    title: 'Isolasi Data & Kontrol Akses RBAC',
    description:
      'Setiap proyek terisolasi ke anggota resminya dengan otorisasi peran Owner, Admin, dan Member yang diverifikasi langsung di server.',
    icon: ShieldCheck,
  },
  {
    title: 'Akses Langsung dari Browser',
    description:
      'Dibangun sebagai produk SaaS berbasis web sehingga tim dapat langsung berkolaborasi kapan saja tanpa instalasi aplikasi tambahan.',
    icon: Lock,
  },
];

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div id="home" className="min-h-screen bg-flow-canvas text-flow-dark flex flex-col">
      {/* A. Navbar */}
      <header className="sticky top-0 z-40 bg-flow-surface/90 backdrop-blur-md border-b border-flow-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <a href="#home" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-flow-primary flex items-center justify-center text-white shadow-sm group-hover:bg-flow-primary-hover transition-colors">
              <Layers className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-bold tracking-tight text-flow-dark leading-none">
                TaskFlow Cloud
              </span>
              <span className="text-[10px] font-medium text-flow-muted mt-0.5">
                SaaS Project Workspace
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-flow-muted">
            <a href="#home" className="hover:text-flow-dark transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-flow-dark transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-flow-dark transition-colors">
              About
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated && (
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  Dashboard
                </Button>
              </Link>
            )}
            <Link to="/login">
              <Button variant="outline" size="sm">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-flow-muted hover:text-flow-dark hover:bg-slate-100 transition-colors"
            aria-label={isMobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-flow-border bg-flow-surface px-4 py-4 space-y-3 shadow-lg">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-flow-muted">
              <a
                href="#home"
                onClick={closeMobileMenu}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-flow-dark transition-colors"
              >
                Home
              </a>
              <a
                href="#features"
                onClick={closeMobileMenu}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-flow-dark transition-colors"
              >
                Features
              </a>
              <a
                href="#about"
                onClick={closeMobileMenu}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-flow-dark transition-colors"
              >
                About
              </a>
            </nav>

            <div className="pt-3 border-t border-flow-border flex flex-col gap-2">
              {isAuthenticated && (
                <Link to="/dashboard" onClick={closeMobileMenu}>
                  <Button variant="secondary" size="md" className="w-full">
                    Buka Dashboard
                  </Button>
                </Link>
              )}
              <Link to="/login" onClick={closeMobileMenu}>
                <Button variant="outline" size="md" className="w-full">
                  Login
                </Button>
              </Link>
              <Link to="/register" onClick={closeMobileMenu}>
                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* B. Hero Section */}
        <section className="relative overflow-hidden border-b border-flow-border bg-gradient-to-b from-flow-surface via-flow-canvas to-flow-canvas">
          {/* Subtle Decorative Accents */}
          <div className="absolute -top-24 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-flow-primary border border-blue-200/70 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Cloud-Based Project &amp; Task Management SaaS</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-flow-dark leading-[1.15]">
                Manage Your Projects.{' '}
                <span className="text-flow-primary">Empower Your Team.</span>{' '}
                Achieve More.
              </h1>

              <p className="text-sm sm:text-base text-flow-muted max-w-2xl mx-auto leading-relaxed">
                TaskFlow Cloud menyatukan manajemen proyek, pelacakan tugas, papan Kanban, kalender
                tenggat waktu, dan kolaborasi tim dalam satu workspace modern yang cepat dan
                terstruktur.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Get Started
                  </Button>
                </Link>
                <a href="#features" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Explore Features
                  </Button>
                </a>
              </div>
            </div>

            {/* Static Product Preview Mockup (Ilustrasi Workspace) */}
            <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
              <div className="rounded-2xl border border-flow-border bg-flow-surface shadow-xl overflow-hidden">
                {/* Mock Window Topbar */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-flow-border bg-slate-50/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] font-medium text-flow-muted">
                      TaskFlow Cloud &bull; Workspace Preview
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-flow-primary border border-blue-200/70">
                    Static Illustration
                  </span>
                </div>

                {/* Mock Workspace Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px]">
                  {/* Mock Mini Sidebar */}
                  <div className="hidden lg:flex lg:col-span-3 bg-flow-dark text-slate-300 p-4 flex-col justify-between border-r border-slate-800">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2.5 px-2">
                        <div className="w-7 h-7 rounded-lg bg-flow-primary text-white flex items-center justify-center">
                          <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-white">TaskFlow Cloud</span>
                      </div>

                      <div className="space-y-1 text-xs">
                        <div className="px-2.5 py-2 rounded-lg bg-flow-primary text-white font-medium flex items-center gap-2">
                          <Activity className="w-3.5 h-3.5" />
                          <span>Overview</span>
                        </div>
                        <div className="px-2.5 py-2 rounded-lg text-slate-400 flex items-center gap-2">
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>My Tasks</span>
                        </div>
                        <div className="px-2.5 py-2 rounded-lg text-slate-400 flex items-center gap-2">
                          <FolderKanban className="w-3.5 h-3.5" />
                          <span>Projects</span>
                        </div>
                        <div className="px-2.5 py-2 rounded-lg text-slate-400 flex items-center gap-2">
                          <Kanban className="w-3.5 h-3.5" />
                          <span>Board</span>
                        </div>
                        <div className="px-2.5 py-2 rounded-lg text-slate-400 flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Calendar</span>
                        </div>
                        <div className="px-2.5 py-2 rounded-lg text-slate-400 flex items-center gap-2">
                          <Users className="w-3.5 h-3.5" />
                          <span>Team</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-[11px] text-slate-400">
                      RBAC Workspace &bull; Isolated Data
                    </div>
                  </div>

                  {/* Mock Workspace Canvas */}
                  <div className="lg:col-span-9 p-5 sm:p-6 bg-flow-canvas/60 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-flow-primary">
                          Ilustrasi Alur Kerja Tim
                        </p>
                        <h2 className="text-base sm:text-lg font-bold text-flow-dark">
                          Sprint &amp; Project Overview
                        </h2>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-medium text-flow-muted">
                        <span className="px-2.5 py-1 rounded-md bg-white border border-flow-border">
                          Table
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-flow-primary text-white">
                          Board
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-white border border-flow-border">
                          Calendar
                        </span>
                      </div>
                    </div>

                    {/* Mock Kanban Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {/* Column 1 */}
                      <div className="rounded-xl bg-white border border-flow-border p-3 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-flow-dark">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-slate-400" />
                            To Do
                          </span>
                          <span className="text-[11px] text-flow-muted">2</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-flow-canvas border border-flow-border space-y-1.5">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-50 text-sky-700">
                            Medium
                          </span>
                          <p className="text-xs font-semibold text-flow-dark">
                            Susun struktur proyek Q4
                          </p>
                          <div className="flex items-center gap-1 text-[10px] text-flow-muted">
                            <Clock className="w-3 h-3" />
                            <span>Jadwal fleksibel</span>
                          </div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-flow-canvas border border-flow-border space-y-1.5">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-orange-50 text-orange-700">
                            High
                          </span>
                          <p className="text-xs font-semibold text-flow-dark">
                            Undang anggota tim inti
                          </p>
                        </div>
                      </div>

                      {/* Column 2 */}
                      <div className="rounded-xl bg-white border border-flow-border p-3 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-flow-dark">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-flow-primary" />
                            In Progress
                          </span>
                          <span className="text-[11px] text-flow-muted">1</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-blue-50/40 border border-blue-200/70 space-y-1.5">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700">
                            Urgent
                          </span>
                          <p className="text-xs font-semibold text-flow-dark">
                            Review API &amp; isolasi data
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-flow-muted pt-1">
                            <span>Progres aktif</span>
                            <span className="font-semibold text-flow-primary">68%</span>
                          </div>
                        </div>
                      </div>

                      {/* Column 3 */}
                      <div className="rounded-xl bg-white border border-flow-border p-3 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-flow-dark">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Done
                          </span>
                          <span className="text-[11px] text-flow-muted">1</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-emerald-50/40 border border-emerald-200/70 space-y-1.5">
                          <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Selesai</span>
                          </div>
                          <p className="text-xs font-semibold text-flow-dark">
                            Setup autentikasi workspace
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. Features Section */}
        <section id="features" className="py-16 sm:py-24 bg-flow-canvas">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center space-y-3 mb-12 sm:mb-14">
              <span className="text-xs font-semibold uppercase tracking-wider text-flow-primary">
                Core Capabilities
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-flow-dark">
                Semua yang Dibutuhkan Tim dalam Satu Platform
              </h2>
              <p className="text-sm text-flow-muted leading-relaxed">
                Dirancang dengan estetika bersih ala workspace modern agar tim dapat fokus pada
                eksekusi tugas tanpa kerumitan alat yang terpisah.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="p-6 rounded-2xl bg-flow-surface border border-flow-border shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-150 flex flex-col gap-4"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center ${feature.accentClass}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-flow-dark tracking-tight">
                        {feature.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-flow-muted leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* D. About / Why TaskFlow Cloud */}
        <section id="about" className="py-16 sm:py-24 bg-flow-surface border-y border-flow-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-flow-dark border border-flow-border">
                  Why TaskFlow Cloud
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-flow-dark leading-tight">
                  Kelola Proyek, Tugas, dan Kolaborasi Tim Tanpa Kehilangan Konteks
                </h2>
                <p className="text-sm text-flow-muted leading-relaxed">
                  TaskFlow Cloud adalah aplikasi SaaS berbasis web yang membantu tim merencanakan
                  proyek, membagi tanggung jawab tugas, memantau tenggat waktu, dan menjaga keamanan
                  hak akses setiap anggota di dalam satu workspace terpadu.
                </p>
                <div className="pt-2">
                  <Link to="/register">
                    <Button
                      variant="primary"
                      size="md"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Mulai Bangun Workspace
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {WORKFLOW_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="p-5 rounded-xl bg-flow-canvas border border-flow-border flex items-start gap-4"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-flow-primary border border-blue-200/70 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm sm:text-base font-bold text-flow-dark">
                          {pillar.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-flow-muted leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* E. Call to Action */}
        <section className="py-16 sm:py-20 bg-flow-canvas">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-flow-dark text-white p-8 sm:p-12 lg:p-14 border border-slate-800 shadow-xl">
              <div className="absolute -top-24 -right-24 w-80 h-80 bg-flow-primary/25 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="max-w-2xl space-y-2.5">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Siap Mengatur Proyek Tim Anda dengan Lebih Terstruktur?
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Daftarkan akun Anda sekarang untuk mulai membuat proyek, membagikan tugas ke
                    rekan tim, dan memantau progres secara langsung.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0">
                  <Link to="/register">
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full sm:w-auto"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Register Sekarang
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto bg-transparent text-white border-slate-600 hover:bg-slate-800 hover:text-white"
                    >
                      Login
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* F. Footer */}
      <footer className="bg-flow-surface border-t border-flow-border py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-flow-border">
            <div className="space-y-2 max-w-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-flow-primary text-white flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-flow-dark">TaskFlow Cloud</span>
              </div>
              <p className="text-xs text-flow-muted leading-relaxed">
                Platform manajemen proyek, tugas, dan kolaborasi tim berbasis cloud yang modern,
                terstruktur, dan aman.
              </p>
            </div>

            <nav className="flex flex-wrap items-center gap-5 text-xs font-medium text-flow-muted">
              <a href="#home" className="hover:text-flow-dark transition-colors">
                Home
              </a>
              <a href="#features" className="hover:text-flow-dark transition-colors">
                Features
              </a>
              <a href="#about" className="hover:text-flow-dark transition-colors">
                About
              </a>
              <Link to="/login" className="hover:text-flow-dark transition-colors">
                Login
              </Link>
              <Link to="/register" className="hover:text-flow-primary transition-colors">
                Register
              </Link>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-flow-muted">
            <p>&copy; {new Date().getFullYear()} TaskFlow Cloud. All rights reserved.</p>
            <p>Cloud-Based Project &amp; Task Management SaaS</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
