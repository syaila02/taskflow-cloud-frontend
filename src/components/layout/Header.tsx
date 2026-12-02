import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Settings,
  ChevronDown,
  FolderKanban,
  CheckSquare,
  X,
  Inbox,
  Loader2,
} from 'lucide-react';
import { env } from '@/config/env';
import { useAuth } from '@/hooks/useAuth';
import { getUserInitials } from '@/lib/user';
import { projectService } from '@/services/project.service';
import { taskService } from '@/services/task.service';
import type { Project } from '@/types/project';
import type { TaskStatus, TaskWithProject } from '@/types/task';
import { Badge } from '@/components/ui/Badge';

export interface HeaderProps {
  onMobileMenuOpen: () => void;
  title?: string;
  subtitle?: string;
}

const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'In Review',
  DONE: 'Done',
};

const TASK_STATUS_BADGE: Record<TaskStatus, 'todo' | 'in_progress' | 'review' | 'done'> = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  REVIEW: 'review',
  DONE: 'done',
};

export const Header: React.FC<HeaderProps> = ({
  onMobileMenuOpen,
  title = 'Overview Workspace',
  subtitle,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Backend status indicator
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Dropdown visibility states (mutually exclusive)
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Global Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [matchedProjects, setMatchedProjects] = useState<Project[]>([]);
  const [matchedTasks, setMatchedTasks] = useState<TaskWithProject[]>([]);

  // Refs for click-outside & keyboard shortcut
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);
  const activeSearchIdRef = useRef(0);

  // Cek kesehatan backend (/health)
  useEffect(() => {
    const backendRoot = env.apiUrl.replace(/\/api\/v1\/?$/, '');
    axios
      .get(`${backendRoot}/health`, { timeout: 3000 })
      .then((res) => {
        if (res.data?.success) {
          setBackendStatus('online');
        } else {
          setBackendStatus('offline');
        }
      })
      .catch(() => {
        setBackendStatus('offline');
      });
  }, []);

  // Tutup semua popover/dropdown saat klik di luar atau menekan Escape
  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setIsSearchOpen(false);
      }
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(target)
      ) {
        setIsNotifOpen(false);
      }
      if (
        profileContainerRef.current &&
        !profileContainerRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      // Shortcut Cmd+K atau Ctrl+K untuk fokus Global Search
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsNotifOpen(false);
        setIsProfileOpen(false);
        setIsMobileSearchOpen(true);
        setIsSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }

      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileSearchOpen(false);
        setIsNotifOpen(false);
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Eksekusi Global Search terhadap data aktual backend (terisolasi sesuai hak user)
  const executeSearch = useCallback(async (rawQuery: string) => {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      setMatchedProjects([]);
      setMatchedTasks([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const requestId = ++activeSearchIdRef.current;
    setIsSearching(true);
    setSearchError(null);

    try {
      const projectResponse = await projectService.getProjects();
      if (requestId !== activeSearchIdRef.current) return;

      const userProjects = projectResponse.data?.projects ?? [];

      const filteredProjects = userProjects.filter((project) => {
        const matchName = project.name.toLowerCase().includes(query);
        const matchDesc = project.description?.toLowerCase().includes(query) ?? false;
        return matchName || matchDesc;
      });

      // Ambil tugas dari proyek yang dapat diakses user secara konkruen
      const taskResponses = await Promise.all(
        userProjects.map(async (project) => {
          try {
            const taskRes = await taskService.getProjectTasks(project.id);
            const tasks = taskRes.data?.tasks ?? [];
            return tasks.map<TaskWithProject>((task) => ({
              ...task,
              projectName: project.name,
              projectOwnerId: project.ownerId,
              userProjectRole: project.currentUserRole,
            }));
          } catch {
            return [];
          }
        }),
      );

      if (requestId !== activeSearchIdRef.current) return;

      const allAccessibleTasks = taskResponses.flat();
      const filteredTasks = allAccessibleTasks.filter((task) => {
        const matchTitle = task.title.toLowerCase().includes(query);
        const matchDesc = task.description?.toLowerCase().includes(query) ?? false;
        const matchProj = task.projectName?.toLowerCase().includes(query) ?? false;
        return matchTitle || matchDesc || matchProj;
      });

      setMatchedProjects(filteredProjects.slice(0, 5));
      setMatchedTasks(filteredTasks.slice(0, 6));
    } catch {
      if (requestId !== activeSearchIdRef.current) return;
      setSearchError('Gagal mengambil data pencarian dari backend.');
      setMatchedProjects([]);
      setMatchedTasks([]);
    } finally {
      if (requestId === activeSearchIdRef.current) {
        setIsSearching(false);
      }
    }
  }, []);

  // Debounce 300ms saat mengetik kata kunci
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      activeSearchIdRef.current += 1;
      setMatchedProjects([]);
      setMatchedTasks([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const timer = window.setTimeout(() => {
      void executeSearch(trimmed);
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchQuery, executeSearch]);

  const handleToggleNotif = () => {
    setIsSearchOpen(false);
    setIsProfileOpen(false);
    setIsNotifOpen((prev) => !prev);
  };

  const handleToggleProfile = () => {
    setIsSearchOpen(false);
    setIsNotifOpen(false);
    setIsProfileOpen((prev) => !prev);
  };

  const handleSelectProject = (projectId: string) => {
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    setSearchQuery('');
    navigate(`/projects/${projectId}`);
  };

  const handleSelectTask = (task: TaskWithProject) => {
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    setSearchQuery('');
    navigate(`/projects/${task.projectId}`);
  };

  const handleGoToSettings = () => {
    setIsProfileOpen(false);
    navigate('/settings');
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setIsProfileOpen(false);
      navigate('/', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const hasSearchQuery = searchQuery.trim().length > 0;
  const hasSearchResults = matchedProjects.length > 0 || matchedTasks.length > 0;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 md:px-8 bg-flow-surface/90 backdrop-blur-md border-b border-flow-border transition-colors">
      {/* Left: Mobile Toggle & Title/Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMobileMenuOpen}
          className="lg:hidden p-2 rounded-lg text-flow-muted hover:text-flow-dark hover:bg-slate-100 transition-colors"
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base md:text-lg font-bold tracking-tight text-flow-dark truncate">
              {title}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-flow-primary border border-blue-200/60 flex-shrink-0">
              <Sparkles className="w-2.5 h-2.5" />
              Cloud Workspace
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-flow-muted hidden sm:block truncate">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: Backend Live Indicator, Global Search, Notifications & Profile */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Indikator Status Koneksi Backend Real-time */}
        {backendStatus === 'checking' && (
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-slate-400 animate-ping" />
            Cek Backend...
          </span>
        )}
        {backendStatus === 'online' && (
          <span
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
            title="Backend aktif di localhost:3000"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Backend Aktif
          </span>
        )}
        {backendStatus === 'offline' && (
          <span
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200"
            title="Backend belum menyala. Jalankan 'npm run dev' di folder backend"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            Backend Offline
          </span>
        )}

        {/* Global Search Input & Results Dropdown */}
        <div ref={searchContainerRef} className="relative">
          {/* Mobile Search Toggle Button */}
          <button
            type="button"
            onClick={() => {
              setIsNotifOpen(false);
              setIsProfileOpen(false);
              setIsMobileSearchOpen((prev) => !prev);
              setIsSearchOpen(true);
              setTimeout(() => searchInputRef.current?.focus(), 0);
            }}
            className="sm:hidden p-2 rounded-lg text-flow-muted hover:text-flow-dark hover:bg-slate-100 transition-colors"
            title="Cari tugas, proyek"
            aria-label="Cari tugas atau proyek"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Search Input Bar (Desktop & Expandable Mobile) */}
          <div
            className={`${
              isMobileSearchOpen
                ? 'fixed inset-x-4 top-16 mt-2 z-30 flex sm:static sm:inset-auto sm:mt-0'
                : 'hidden sm:flex'
            } items-center gap-2 px-3 py-1.5 rounded-lg border border-flow-border bg-slate-50 focus-within:bg-white focus-within:border-flow-primary focus-within:ring-2 focus-within:ring-blue-100 transition-all sm:w-48 md:w-60 shadow-sm sm:shadow-none`}
          >
            {isSearching ? (
              <Loader2 className="w-3.5 h-3.5 flex-shrink-0 text-flow-primary animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
            )}

            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => {
                setIsNotifOpen(false);
                setIsProfileOpen(false);
                setIsSearchOpen(true);
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              placeholder="Cari tugas, proyek..."
              aria-label="Cari tugas, proyek"
              className="flex-1 min-w-0 bg-transparent text-xs text-flow-dark placeholder:text-slate-400 focus:outline-none"
            />

            {hasSearchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMatchedProjects([]);
                  setMatchedTasks([]);
                  setSearchError(null);
                  searchInputRef.current?.focus();
                }}
                className="p-0.5 rounded text-slate-400 hover:text-flow-dark transition-colors"
                aria-label="Bersihkan pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] text-slate-400 font-mono">
                ⌘K
              </kbd>
            )}
          </div>

          {/* Search Results Dropdown */}
          {isSearchOpen && hasSearchQuery && (
            <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 top-28 sm:top-full mt-2 sm:w-80 md:w-96 rounded-xl bg-flow-surface border border-flow-border shadow-xl z-40 overflow-hidden">
              <div className="px-3.5 py-2 border-b border-flow-border bg-slate-50/70 flex items-center justify-between text-[11px] font-semibold text-flow-muted">
                <span>Hasil Pencarian</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    setIsMobileSearchOpen(false);
                  }}
                  className="text-slate-400 hover:text-flow-dark"
                  aria-label="Tutup hasil pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-flow-border/60">
                {isSearching ? (
                  <div className="p-6 flex items-center justify-center gap-2 text-xs text-flow-muted">
                    <Loader2 className="w-4 h-4 animate-spin text-flow-primary" />
                    <span>Mencari di proyek &amp; tugas Anda...</span>
                  </div>
                ) : searchError ? (
                  <div className="p-4 flex items-start gap-2.5 text-xs text-rose-700 bg-rose-50/50">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
                    <div>
                      <p className="font-semibold">Pencarian Gagal</p>
                      <p className="text-rose-600 mt-0.5">{searchError}</p>
                    </div>
                  </div>
                ) : !hasSearchResults ? (
                  <div className="p-6 text-center space-y-1.5">
                    <Search className="w-6 h-6 text-slate-300 mx-auto" />
                    <p className="text-xs font-semibold text-flow-dark">
                      Tidak ditemukan hasil
                    </p>
                    <p className="text-[11px] text-flow-muted">
                      Tidak ada proyek atau tugas yang cocok dengan "{searchQuery.trim()}".
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Matched Projects Section */}
                    {matchedProjects.length > 0 && (
                      <div className="p-2">
                        <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-flow-muted">
                          Proyek ({matchedProjects.length})
                        </p>
                        <div className="space-y-0.5">
                          {matchedProjects.map((project) => (
                            <button
                              key={project.id}
                              type="button"
                              onClick={() => handleSelectProject(project.id)}
                              className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100/80 transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-lg bg-blue-50 text-flow-primary flex items-center justify-center flex-shrink-0">
                                  <FolderKanban className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-flow-dark truncate">
                                    {project.name}
                                  </p>
                                  <p className="text-[10px] text-flow-muted truncate">
                                    {project._count?.tasks ?? 0} tugas &bull; {project.currentUserRole ?? 'MEMBER'}
                                  </p>
                                </div>
                              </div>
                              <Badge variant="primary" size="sm">
                                Project
                              </Badge>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Matched Tasks Section */}
                    {matchedTasks.length > 0 && (
                      <div className="p-2">
                        <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-flow-muted">
                          Tugas ({matchedTasks.length})
                        </p>
                        <div className="space-y-0.5">
                          {matchedTasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => handleSelectTask(task)}
                              className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100/80 transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
                                  <CheckSquare className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-flow-dark truncate">
                                    {task.title}
                                  </p>
                                  <p className="text-[10px] text-flow-muted truncate">
                                    Proyek: {task.projectName || 'Proyek'}
                                  </p>
                                </div>
                              </div>
                              <Badge variant={TASK_STATUS_BADGE[task.status]} size="sm">
                                {TASK_STATUS_LABEL[task.status]}
                              </Badge>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notification Bell & Popover */}
        <div ref={notifContainerRef} className="relative">
          <button
            type="button"
            onClick={handleToggleNotif}
            className={`relative p-2 rounded-lg transition-colors ${
              isNotifOpen
                ? 'bg-slate-100 text-flow-dark'
                : 'text-flow-muted hover:text-flow-dark hover:bg-slate-100'
            }`}
            title="Notifikasi"
            aria-label="Notifikasi"
            aria-expanded={isNotifOpen}
          >
            <Bell className="w-4 h-4" />
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-flow-surface border border-flow-border shadow-xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-flow-border flex items-center justify-between bg-slate-50/70">
                <span className="text-xs font-bold text-flow-dark">Notifikasi</span>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen(false)}
                  className="p-0.5 rounded text-slate-400 hover:text-flow-dark transition-colors"
                  aria-label="Tutup panel notifikasi"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-6 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-flow-muted flex items-center justify-center mx-auto">
                  <Inbox className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-flow-dark">Belum ada notifikasi</p>
                <p className="text-[11px] text-flow-muted leading-relaxed">
                  Riwayat notifikasi aktivitas akan tampil di sini setelah layanan notifikasi
                  disediakan oleh backend.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-flow-border mx-1" />

        {/* User Profile Trigger & Dropdown */}
        <div ref={profileContainerRef} className="relative">
          <button
            type="button"
            onClick={handleToggleProfile}
            className={`flex items-center gap-2 px-1.5 py-1 rounded-lg transition-colors ${
              isProfileOpen ? 'bg-slate-100' : 'hover:bg-slate-100/80'
            }`}
            aria-label="Menu profil pengguna"
            aria-expanded={isProfileOpen}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-flow-primary to-blue-400 text-white flex items-center justify-center font-semibold text-xs shadow-sm flex-shrink-0">
              {getUserInitials(user?.name)}
            </div>
            <div className="hidden xl:flex flex-col text-left max-w-[140px]">
              <span className="text-xs font-semibold text-flow-dark leading-none truncate">
                {user?.name || 'Pengguna'}
              </span>
              <span className="text-[10px] text-flow-muted leading-none mt-1 truncate">
                {user?.email || 'Terautentikasi'}
              </span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-flow-muted transition-transform hidden sm:block ${
                isProfileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl bg-flow-surface border border-flow-border shadow-xl z-40 overflow-hidden">
              {/* User Info Header */}
              <div className="p-3.5 border-b border-flow-border bg-slate-50/70 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-flow-primary to-blue-400 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {getUserInitials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-flow-dark truncate">
                    {user?.name || 'Pengguna'}
                  </p>
                  <p className="text-[11px] text-flow-muted truncate">
                    {user?.email || 'Terautentikasi'}
                  </p>
                </div>
              </div>

              {/* Menu Items */}
              <div className="p-1.5 space-y-0.5 text-xs">
                <button
                  type="button"
                  onClick={handleGoToSettings}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-flow-dark hover:bg-slate-100 font-medium transition-colors text-left"
                >
                  <Settings className="w-4 h-4 text-flow-muted" />
                  <span>My Profile / Settings</span>
                </button>

                <div className="my-1 border-t border-flow-border" />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 font-medium transition-colors text-left disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isLoggingOut ? 'Keluar...' : 'Logout'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
