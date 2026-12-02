
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  List,
  Kanban,
  CalendarDays,
  FolderKanban,
  Plus,
  UserPlus,
  Trash2,
  Pencil,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import { AxiosError } from 'axios';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

import { useAuth } from '@/hooks/useAuth';
import { projectService } from '@/services/project.service';
import { taskService } from '@/services/task.service';
import { teamService } from '@/services/team.service';
import type { ApiErrorResponse } from '@/types/api';
import type { Project, ProjectRole } from '@/types/project';
import type { Task, TaskStatus, TaskPriority } from '@/types/task';

type ViewMode = 'table' | 'kanban' | 'calendar';

const statusLabels: Record<TaskStatus, string> = {
  TODO: 'Todo',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'Review',
  DONE: 'Done',
};

const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Project Update & Delete Modal state
  const [isEditProjectModalOpen, setIsEditProjectModalOpen] = useState(false);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectDescription, setEditProjectDescription] = useState('');
  const [isUpdatingProject, setIsUpdatingProject] = useState(false);
  const [editProjectError, setEditProjectError] = useState('');

  const [isDeleteProjectModalOpen, setIsDeleteProjectModalOpen] = useState(false);
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  const [deleteProjectError, setDeleteProjectError] = useState('');

  const [activeView, setActiveView] = useState<ViewMode>('table');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'MEMBER'>('MEMBER');
  const [isInviting, setIsInviting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [taskModalError, setTaskModalError] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isDeletingTask, setIsDeletingTask] = useState(false);

  const tabs = [
    { id: 'table' as ViewMode, label: 'Table View', icon: List },
    { id: 'kanban' as ViewMode, label: 'Kanban Board', icon: Kanban },
    { id: 'calendar' as ViewMode, label: 'Calendar', icon: CalendarDays },
  ];

  const fetchProjectData = async () => {
    if (!projectId) return;

    try {
      setIsLoading(true);
      setError('');

      const [projectResponse, taskResponse] = await Promise.all([
        projectService.getProjectDetail(projectId),
        taskService.getProjectTasks(projectId),
      ]);

      setProject(projectResponse.data.project);
      setTasks(taskResponse.data.tasks);
    } catch (err) {
      console.error('Gagal mengambil data proyek:', err);
      setError('Gagal memuat data proyek atau tugas.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [projectId]);

  const handleOpenCreateTask = () => {
    setSelectedTaskId(null);
    setTitle('');
    setDescription('');
    setStatus('TODO');
    setPriority('MEDIUM');
    setAssigneeId('');
    setDueDate('');
    setTaskModalError('');
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setSelectedTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? '');
    setStatus(task.status);
    setPriority(task.priority);
    setAssigneeId(task.assigneeId ?? '');
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : '');
    setTaskModalError('');
    setIsTaskModalOpen(true);
  };

  const handleCreateTask = async () => {
    if (!projectId) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const isEditing = Boolean(selectedTaskId);
    const isMemberEditingOnlyStatus = isEditing && currentUserRole === 'MEMBER';

    if (!isMemberEditingOnlyStatus) {
      if (!trimmedTitle) {
        setTaskModalError('Judul tugas wajib diisi.');
        return;
      }
      if (trimmedTitle.length > 150) {
        setTaskModalError('Judul tugas maksimal 150 karakter.');
        return;
      }
      if (trimmedDescription.length > 2000) {
        setTaskModalError('Deskripsi tugas maksimal 2000 karakter.');
        return;
      }
    }

    try {
      setIsSaving(true);
      setError('');
      setTaskModalError('');
      setSuccessMessage('');

      if (selectedTaskId) {
        const updatePayload = isMemberEditingOnlyStatus
          ? { status }
          : {
              title: trimmedTitle,
              description: trimmedDescription ? trimmedDescription : null,
              status,
              priority,
              assigneeId: assigneeId || null,
              dueDate: dueDate ? new Date(dueDate).toISOString() : null,
            };

        await taskService.updateTask(selectedTaskId, updatePayload);
        setSuccessMessage('Tugas berhasil diperbarui.');
      } else {
        await taskService.createTask(projectId, {
          title: trimmedTitle,
          description: trimmedDescription || undefined,
          status,
          priority,
          assigneeId: assigneeId || null,
          dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        });
        setSuccessMessage(`Tugas "${trimmedTitle}" berhasil dibuat.`);
      }

      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setAssigneeId('');
      setDueDate('');
      setSelectedTaskId(null);
      setIsTaskModalOpen(false);

      await fetchProjectData();
    } catch (err) {
      console.error('Gagal menyimpan tugas:', err);
      const axiosError = err as AxiosError<ApiErrorResponse>;
      setTaskModalError(
        axiosError.response?.data?.message || 'Gagal menyimpan tugas. Silakan coba lagi.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDeleteTask = async () => {
    if (!deletingTask) return;

    try {
      setIsDeletingTask(true);
      setError('');
      setSuccessMessage('');

      const deletedTitle = deletingTask.title;
      await taskService.deleteTask(deletingTask.id);

      setDeletingTask(null);
      setSuccessMessage(`Tugas "${deletedTitle}" berhasil dihapus.`);
      await fetchProjectData();
    } catch (err) {
      console.error('Gagal menghapus tugas:', err);
      const axiosError = err as AxiosError<ApiErrorResponse>;
      setError(
        axiosError.response?.data?.message || 'Gagal menghapus tugas. Silakan coba lagi.',
      );
      setDeletingTask(null);
    } finally {
      setIsDeletingTask(false);
    }
  };

  const handleInviteTeam = async () => {
    if (!projectId || !inviteEmail.trim()) return;

    try {
      setIsInviting(true);
      setError('');
      setSuccessMessage('');

      await teamService.createInvitation(projectId, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });

      setSuccessMessage('Undangan berhasil dikirim.');
      setInviteEmail('');
      setInviteRole('MEMBER');
      setIsInviteModalOpen(false);

      await fetchProjectData();
    } catch (err) {
      console.error('Gagal mengirim undangan:', err);
      setError('Gagal mengirim undangan. Silakan coba lagi.');
    } finally {
      setIsInviting(false);
    }
  };

  const currentUserRole: ProjectRole | undefined =
    project?.currentUserRole ??
    project?.members?.find((member) => member.userId === user?.id)?.role ??
    (project && user && project.ownerId === user.id ? 'OWNER' : undefined);

  const canEditProject = currentUserRole === 'OWNER' || currentUserRole === 'ADMIN';
  const canDeleteProject = currentUserRole === 'OWNER';
  const canManageAllTasks = currentUserRole === 'OWNER' || currentUserRole === 'ADMIN';
  const canModifyTask = (task: Task) => canManageAllTasks || task.assigneeId === user?.id;

  const handleOpenEditProject = () => {
    if (!project) return;
    setEditProjectName(project.name);
    setEditProjectDescription(project.description ?? '');
    setEditProjectError('');
    setIsEditProjectModalOpen(true);
  };

  const handleUpdateProject = async () => {
    if (!projectId) return;
    const trimmedName = editProjectName.trim();
    const trimmedDescription = editProjectDescription.trim();

    if (!trimmedName) {
      setEditProjectError('Nama proyek wajib diisi.');
      return;
    }
    if (trimmedName.length > 100) {
      setEditProjectError('Nama proyek maksimal 100 karakter.');
      return;
    }
    if (trimmedDescription.length > 1000) {
      setEditProjectError('Deskripsi proyek maksimal 1000 karakter.');
      return;
    }

    try {
      setIsUpdatingProject(true);
      setEditProjectError('');
      setError('');
      setSuccessMessage('');

      await projectService.updateProject(projectId, {
        name: trimmedName,
        description: trimmedDescription ? trimmedDescription : null,
      });

      setIsEditProjectModalOpen(false);
      setSuccessMessage('Informasi proyek berhasil diperbarui.');
      await fetchProjectData();
    } catch (err) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      setEditProjectError(
        axiosError.response?.data?.message || 'Gagal memperbarui informasi proyek.',
      );
    } finally {
      setIsUpdatingProject(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!projectId) return;

    try {
      setIsDeletingProject(true);
      setDeleteProjectError('');

      await projectService.deleteProject(projectId);
      navigate('/projects', { replace: true });
    } catch (err) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      setDeleteProjectError(
        axiosError.response?.data?.message || 'Gagal menghapus proyek. Hanya OWNER yang diizinkan.',
      );
    } finally {
      setIsDeletingProject(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-flow-muted mb-2">
            <FolderKanban className="w-4 h-4" />
            <Link to="/projects" className="hover:text-flow-primary transition-colors">
              Projects
            </Link>
            <span>/</span>
            <span>Project Detail</span>
          </div>

          <h2 className="text-2xl font-bold text-flow-dark">
            {project?.name ?? 'Project Detail'}
          </h2>

          <p className="text-sm text-flow-muted mt-1">
            {project?.description || 'Kelola tugas dan aktivitas dalam proyek ini.'}
          </p>

          {project && (
            <p className="text-xs text-flow-muted mt-2">
              Role: {currentUserRole ?? 'MEMBER'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {canEditProject && (
            <Button
              variant="outline"
              onClick={handleOpenEditProject}
              leftIcon={<Pencil className="w-4 h-4" />}
            >
              Edit Proyek
            </Button>
          )}

          {canDeleteProject && (
            <Button
              variant="outline"
              onClick={() => {
                setDeleteProjectError('');
                setIsDeleteProjectModalOpen(true);
              }}
              className="text-rose-600 border-rose-200 hover:bg-rose-50"
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              Hapus Proyek
            </Button>
          )}

          <Button
            variant="outline"
            onClick={() => setIsInviteModalOpen(true)}
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            Invite Team
          </Button>

          <Button
            onClick={handleOpenCreateTask}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Task
          </Button>
        </div>
      </div>

      {!isLoading && !project && error && (
        <EmptyState
          icon={<FolderKanban className="w-6 h-6 text-rose-500" />}
          title="Proyek tidak dapat dimuat"
          description={error}
          action={
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={fetchProjectData} leftIcon={<RefreshCw className="w-4 h-4" />}>
                Coba Lagi
              </Button>
              <Button size="sm" variant="primary" onClick={() => navigate('/projects')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Kembali ke Projects
              </Button>
            </div>
          }
        />
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* Project Information */}
      <Card>
        <CardContent className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-flow-primary flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>

          <div>
            <h3 className="font-semibold text-flow-dark">
              Informasi Proyek
            </h3>
            <p className="text-sm text-flow-muted mt-1">
              {isLoading
                ? 'Memuat informasi proyek...'
                : `${project?._count?.members ?? 0} anggota dan ${tasks.length} tugas`}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-flow-border pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <Button
              key={tab.id}
              size="sm"
              variant={activeView === tab.id ? 'primary' : 'outline'}
              onClick={() => setActiveView(tab.id)}
              leftIcon={<Icon className="w-4 h-4" />}
            >
              {tab.label}
            </Button>
          );
        })}
      </div>

      {isLoading ? (
        <Card>
          <CardContent>
            <p className="py-8 text-center text-sm text-flow-muted">
              Memuat data tugas...
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Table View */}
          {activeView === 'table' && (
            <Card>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-flow-border text-flow-muted">
                        <th className="py-3 px-3">Task</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Priority</th>
                        <th className="py-3 px-3">Assignee</th>
                        <th className="py-3 px-3">Deadline</th>
                        <th className="py-3 px-3">Aksi</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tasks.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-flow-muted">
                            Belum ada tugas dalam proyek ini.
                          </td>
                        </tr>
                      ) : (
                        tasks.map((task) => (
                          <tr key={task.id} className="border-b border-flow-border">
                            <td className="py-3 px-3 font-medium text-flow-dark">
                              {task.title}
                            </td>
                            <td className="py-3 px-3">
                              {statusLabels[task.status]}
                            </td>
                            <td className="py-3 px-3">
                              {priorityLabels[task.priority]}
                            </td>
                            <td className="py-3 px-3">
                              {task.assignee?.name ?? '-'}
                            </td>
                            <td className="py-3 px-3">
                              {task.dueDate
                                ? new Date(task.dueDate).toLocaleDateString('id-ID')
                                : '-'}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-3">
                                {canModifyTask(task) && (
                                  <button
                                    type="button"
                                    onClick={() => handleEditTask(task)}
                                    className="text-flow-primary hover:underline font-medium"
                                  >
                                    Edit
                                  </button>
                                )}

                                {canManageAllTasks && (
                                  <button
                                    type="button"
                                    onClick={() => setDeletingTask(task)}
                                    className="text-red-600 hover:underline font-medium"
                                  >
                                    <Trash2 className="w-4 h-4 inline mr-1" />
                                    Hapus
                                  </button>
                                )}

                                {!canModifyTask(task) && !canManageAllTasks && (
                                  <span className="text-xs text-flow-muted">-</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Kanban View */}
          {activeView === 'kanban' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] as TaskStatus[]).map((columnStatus) => {
                const columnTasks = tasks.filter(
                  (task) => task.status === columnStatus
                );

                return (
                  <div
                    key={columnStatus}
                    className="rounded-xl border border-flow-border bg-flow-surface p-3 min-h-48"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-sm text-flow-dark">
                        {statusLabels[columnStatus]}
                      </h3>
                      <span className="text-xs text-flow-muted">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {columnTasks.length === 0 ? (
                        <div className="rounded-lg bg-slate-100 p-4 text-center text-xs text-flow-muted">
                          Belum ada tugas
                        </div>
                      ) : (
                        columnTasks.map((task) => (
                          <div
                            key={task.id}
                            onClick={() => canModifyTask(task) && handleEditTask(task)}
                            className={`rounded-lg border border-flow-border bg-white p-3 ${
                              canModifyTask(task) ? 'cursor-pointer hover:border-slate-300 transition-colors' : ''
                            }`}
                          >
                            <p className="text-sm font-medium text-flow-dark">
                              {task.title}
                            </p>
                            <div className="mt-2 flex items-center justify-between text-xs text-flow-muted">
                              <span>{priorityLabels[task.priority]}</span>
                              {task.assignee && <span className="truncate max-w-[110px]">{task.assignee.name}</span>}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Calendar View */}
          {activeView === 'calendar' && (
            <Card>
              <CardContent>
                {tasks.filter((task) => task.dueDate).length === 0 ? (
                  <EmptyState
                    icon={<CalendarDays className="w-6 h-6 text-flow-primary" />}
                    title="Belum ada deadline"
                    description="Tugas yang memiliki deadline akan ditampilkan di sini."
                  />
                ) : (
                  <div className="space-y-3">
                    {tasks
                      .filter((task) => task.dueDate)
                      .sort((a, b) =>
                        new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()
                      )
                      .map((task) => (
                        <div
                          key={task.id}
                          onClick={() => canModifyTask(task) && handleEditTask(task)}
                          className={`flex flex-col sm:flex-row sm:justify-between gap-2 border-b border-flow-border pb-3 ${
                            canModifyTask(task) ? 'cursor-pointer hover:text-flow-primary' : ''
                          }`}
                        >
                          <span className="font-medium text-flow-dark">
                            {task.title}
                          </span>
                          <span className="text-sm text-flow-muted">
                            {new Date(task.dueDate!).toLocaleDateString('id-ID')}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => {
          if (isSaving) return;
          setIsTaskModalOpen(false);
          setSelectedTaskId(null);
          setTaskModalError('');
        }}
        title={selectedTaskId ? 'Edit Tugas' : 'Tambah Tugas Baru'}
        description="Masukkan informasi tugas yang akan dikerjakan."
        size="lg"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setIsTaskModalOpen(false);
                setSelectedTaskId(null);
                setTaskModalError('');
              }}
              disabled={isSaving}
            >
              Batal
            </Button>

            <Button
              onClick={handleCreateTask}
              disabled={(!title.trim() && !(selectedTaskId && !canManageAllTasks)) || isSaving}
            >
              {isSaving
                ? 'Menyimpan...'
                : selectedTaskId
                  ? 'Simpan Perubahan'
                  : 'Simpan Tugas'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {taskModalError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
              {taskModalError}
            </div>
          )}

          {selectedTaskId && !canManageAllTasks && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
              Sesuai kebijakan RBAC, anggota tim (MEMBER) hanya dapat memperbarui status tugas yang ditugaskan kepada Anda.
            </div>
          )}

          <Input
            label="Judul Tugas"
            placeholder="Contoh: Membuat desain halaman login"
            value={title}
            maxLength={150}
            disabled={Boolean(selectedTaskId && !canManageAllTasks)}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-flow-dark mb-1.5">
              Deskripsi
            </label>
            <textarea
              rows={3}
              maxLength={2000}
              value={description}
              disabled={Boolean(selectedTaskId && !canManageAllTasks)}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan detail tugas..."
              className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm resize-none disabled:bg-slate-100 disabled:cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-flow-dark mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm"
              >
                <option value="TODO">Todo</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Review</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-flow-dark mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                disabled={Boolean(selectedTaskId && !canManageAllTasks)}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm disabled:bg-slate-100 disabled:cursor-not-allowed"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-flow-dark mb-1.5">
                Assignee
              </label>
              <select
                value={assigneeId}
                disabled={Boolean(selectedTaskId && !canManageAllTasks)}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm disabled:bg-slate-100 disabled:cursor-not-allowed"
              >
                <option value="">Belum ditugaskan</option>
                {(project?.members ?? []).map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.user.name} ({member.role})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Deadline"
              type="date"
              value={dueDate}
              disabled={Boolean(selectedTaskId && !canManageAllTasks)}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      {/* Delete Task Confirmation Modal */}
      <Modal
        isOpen={!!deletingTask}
        onClose={() => !isDeletingTask && setDeletingTask(null)}
        title="Hapus Tugas"
        description="Apakah Anda yakin ingin menghapus tugas ini secara permanen?"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeletingTask(null)}
              disabled={isDeletingTask}
            >
              Batal
            </Button>

            <Button
              variant="danger"
              onClick={handleConfirmDeleteTask}
              isLoading={isDeletingTask}
            >
              Ya, Hapus Tugas
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-sm">
          <p className="text-flow-dark">
            Tugas: <strong className="font-semibold">{deletingTask?.title}</strong>
          </p>
          <p className="text-xs text-flow-muted">
            Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>
      </Modal>

      {/* Invite Team Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => !isInviting && setIsInviteModalOpen(false)}
        title="Undang Anggota Tim"
        description="Undang anggota baru untuk bergabung ke proyek ini."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setIsInviteModalOpen(false)}
              disabled={isInviting}
            >
              Batal
            </Button>

            <Button
              onClick={handleInviteTeam}
              disabled={!inviteEmail.trim() || isInviting}
            >
              {isInviting ? 'Mengirim...' : 'Kirim Undangan'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Email Anggota"
            type="email"
            placeholder="nama@email.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-flow-dark mb-1.5">
              Role Anggota
            </label>

            <select
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as 'ADMIN' | 'MEMBER')
              }
              className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm"
            >
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Edit Project Modal (OWNER & ADMIN) */}
      <Modal
        isOpen={isEditProjectModalOpen}
        onClose={() => !isUpdatingProject && setIsEditProjectModalOpen(false)}
        title="Edit Informasi Proyek"
        description="Perbarui nama atau deskripsi proyek ini."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setIsEditProjectModalOpen(false)}
              disabled={isUpdatingProject}
            >
              Batal
            </Button>

            <Button
              onClick={handleUpdateProject}
              disabled={!editProjectName.trim() || isUpdatingProject}
            >
              {isUpdatingProject ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {editProjectError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
              {editProjectError}
            </div>
          )}

          <Input
            label="Nama Proyek"
            placeholder="Nama proyek"
            value={editProjectName}
            maxLength={100}
            onChange={(e) => setEditProjectName(e.target.value)}
          />

          <div>
            <label
              htmlFor="detail-edit-project-description"
              className="block text-xs font-semibold text-flow-dark mb-1.5"
            >
              Deskripsi Proyek
            </label>
            <textarea
              id="detail-edit-project-description"
              rows={4}
              maxLength={1000}
              value={editProjectDescription}
              onChange={(e) => setEditProjectDescription(e.target.value)}
              placeholder="Jelaskan deskripsi proyek..."
              className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm resize-none"
            />
          </div>
        </div>
      </Modal>

      {/* Delete Project Confirmation Modal (OWNER only) */}
      <Modal
        isOpen={isDeleteProjectModalOpen}
        onClose={() => !isDeletingProject && setIsDeleteProjectModalOpen(false)}
        title="Hapus Proyek"
        description="Tindakan ini tidak dapat dibatalkan."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setIsDeleteProjectModalOpen(false)}
              disabled={isDeletingProject}
            >
              Batal
            </Button>

            <Button
              variant="danger"
              onClick={handleDeleteProject}
              isLoading={isDeletingProject}
            >
              Ya, Hapus Proyek
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          {deleteProjectError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
              {deleteProjectError}
            </div>
          )}

          <p className="text-flow-dark">
            Apakah Anda yakin ingin menghapus proyek{' '}
            <strong className="font-semibold">{project?.name}</strong>?
          </p>
          <p className="text-xs text-flow-muted leading-relaxed">
            Seluruh tugas, keanggotaan tim, dan undangan pada proyek ini akan ikut terhapus sesuai
            aturan database.
          </p>
        </div>
      </Modal>
    </div>
  );
};
