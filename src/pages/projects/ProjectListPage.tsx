
import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Plus,
  Users,
  ArrowRight,
  CalendarDays,
  RefreshCw,
  Pencil,
  Trash2,
} from 'lucide-react';
import { AxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

import { projectService } from '@/services/project.service';
import type { ApiErrorResponse } from '@/types/api';
import type { Project } from '@/types/project';

function extractErrorMessage(err: unknown, fallback: string): string {
  const axiosError = err as AxiosError<ApiErrorResponse>;
  const data = axiosError.response?.data;
  if (data?.errors && data.errors.length > 0 && data.errors[0]?.message) {
    return data.errors[0].message;
  }
  return data?.message || fallback;
}

export const ProjectListPage: React.FC = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [modalError, setModalError] = useState('');

  // Edit Modal state
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editError, setEditError] = useState('');

  // Delete Confirmation Modal state
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await projectService.getProjects();
      setProjects(response.data.projects);
    } catch (err) {
      console.error('Gagal mengambil proyek:', err);
      setError(extractErrorMessage(err, 'Gagal memuat daftar proyek. Silakan coba lagi.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setProjectName('');
    setDescription('');
    setModalError('');
  };

  const handleCreateProject = async () => {
    const trimmedName = projectName.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setModalError('Nama proyek wajib diisi.');
      return;
    }
    if (trimmedName.length > 100) {
      setModalError('Nama proyek maksimal 100 karakter.');
      return;
    }
    if (trimmedDescription.length > 1000) {
      setModalError('Deskripsi proyek maksimal 1000 karakter.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      setModalError('');
      setSuccessMessage('');

      await projectService.createProject({
        name: trimmedName,
        description: trimmedDescription || undefined,
      });

      handleCloseModal();
      setSuccessMessage(`Proyek "${trimmedName}" berhasil dibuat.`);
      await fetchProjects();
    } catch (err) {
      console.error('Gagal membuat proyek:', err);
      setModalError(extractErrorMessage(err, 'Gagal membuat proyek. Periksa koneksi dan coba lagi.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenEditModal = (project: Project) => {
    setEditingProject(project);
    setEditName(project.name);
    setEditDescription(project.description ?? '');
    setEditError('');
  };

  const handleCloseEditModal = () => {
    if (isSaving) return;
    setEditingProject(null);
    setEditName('');
    setEditDescription('');
    setEditError('');
  };

  const handleUpdateProject = async () => {
    if (!editingProject) return;

    const trimmedName = editName.trim();
    const trimmedDescription = editDescription.trim();

    if (!trimmedName) {
      setEditError('Nama proyek tidak boleh kosong.');
      return;
    }
    if (trimmedName.length > 100) {
      setEditError('Nama proyek maksimal 100 karakter.');
      return;
    }
    if (trimmedDescription.length > 1000) {
      setEditError('Deskripsi proyek maksimal 1000 karakter.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      setEditError('');
      setSuccessMessage('');

      await projectService.updateProject(editingProject.id, {
        name: trimmedName,
        description: trimmedDescription ? trimmedDescription : null,
      });

      handleCloseEditModal();
      setSuccessMessage(`Proyek "${trimmedName}" berhasil diperbarui.`);
      await fetchProjects();
    } catch (err) {
      console.error('Gagal memperbarui proyek:', err);
      setEditError(extractErrorMessage(err, 'Gagal memperbarui proyek. Silakan coba lagi.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteModal = (project: Project) => {
    setDeletingProject(project);
    setDeleteError('');
  };

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;
    setDeletingProject(null);
    setDeleteError('');
  };

  const handleDeleteProject = async () => {
    if (!deletingProject) return;

    try {
      setIsDeleting(true);
      setError('');
      setDeleteError('');
      setSuccessMessage('');

      const deletedName = deletingProject.name;
      await projectService.deleteProject(deletingProject.id);

      handleCloseDeleteModal();
      setSuccessMessage(`Proyek "${deletedName}" berhasil dihapus.`);
      await fetchProjects();
    } catch (err) {
      console.error('Gagal menghapus proyek:', err);
      setDeleteError(extractErrorMessage(err, 'Gagal menghapus proyek. Pastikan Anda memiliki izin OWNER.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const totalMembers = projects.reduce(
    (total, project) => total + (project._count?.members ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-flow-dark">
            My Projects
          </h2>
          <p className="text-sm text-flow-muted mt-1">
            Kelola dan pantau semua proyek dalam workspace kamu.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchProjects}
            disabled={isLoading}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>

          <Button
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Project
          </Button>
        </div>
      </div>

      {/* Error & Success Messages */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={fetchProjects}>
            Coba Lagi
          </Button>
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      {/* Project Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-flow-primary flex items-center justify-center">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-flow-muted">Total Projects</p>
              <p className="text-lg font-bold text-flow-dark">
                {isLoading ? '...' : projects.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-flow-muted">Total Members</p>
              <p className="text-lg font-bold text-flow-dark">
                {isLoading ? '...' : totalMembers}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project List */}
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-flow-dark">
            All Projects
          </h3>
          <p className="text-xs text-flow-muted mt-1">
            Daftar proyek yang kamu ikuti.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-flow-border p-8 text-center text-sm text-flow-muted">
            Memuat daftar proyek...
          </div>
        ) : error && projects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6 text-rose-500" />}
            title="Gagal memuat daftar proyek"
            description={error}
            action={
              <Button size="sm" variant="outline" onClick={fetchProjects} leftIcon={<RefreshCw className="w-4 h-4" />}>
                Coba Lagi
              </Button>
            }
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6 text-flow-primary" />}
            title="Belum ada proyek"
            description="Proyek yang kamu buat atau ikuti akan muncul di sini. Mulai dengan membuat proyek baru."
            action={
              <Button
                size="sm"
                onClick={() => setIsModalOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Buat Proyek Pertama
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((project) => (
              <Card key={project.id}>
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-flow-primary flex items-center justify-center">
                      <FolderKanban className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-flow-primary">
                        {project.currentUserRole ?? 'MEMBER'}
                      </span>

                      {(project.currentUserRole === 'OWNER' || project.currentUserRole === 'ADMIN') && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(project)}
                          className="p-1.5 rounded-lg text-flow-muted hover:text-flow-primary hover:bg-blue-50 transition-colors"
                          title="Edit Proyek"
                          aria-label={`Edit proyek ${project.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {project.currentUserRole === 'OWNER' && (
                        <button
                          type="button"
                          onClick={() => handleOpenDeleteModal(project)}
                          className="p-1.5 rounded-lg text-flow-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Hapus Proyek"
                          aria-label={`Hapus proyek ${project.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-flow-dark">
                      {project.name}
                    </h4>
                    <p className="mt-1 text-sm text-flow-muted line-clamp-2">
                      {project.description || 'Tidak ada deskripsi proyek.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-flow-muted">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {project._count?.members ?? 0} Members
                    </span>

                    <span className="flex items-center gap-1">
                      <CalendarDays className="w-4 h-4" />
                      {new Date(project.createdAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>

                  <Button
                      variant="outline"
                      onClick={() => navigate(`/projects/${project.id}`)}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      className="w-full"
                  >
                    Lihat Proyek
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Buat Proyek Baru"
        description="Masukkan informasi dasar untuk proyek baru kamu."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={handleCloseModal}
              disabled={isSaving}
            >
              Batal
            </Button>

            <Button
              onClick={handleCreateProject}
              disabled={!projectName.trim() || isSaving}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Proyek'}
              {!isSaving && <ArrowRight className="w-4 h-4" />}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {modalError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
              {modalError}
            </div>
          )}

          <Input
            label="Nama Proyek"
            placeholder="Contoh: Website Development"
            value={projectName}
            maxLength={100}
            onChange={(e) => setProjectName(e.target.value)}
          />

          <div>
            <label
              htmlFor="project-description"
              className="block text-xs font-semibold text-flow-dark mb-1.5"
            >
              Deskripsi Proyek
            </label>

            <textarea
              id="project-description"
              rows={4}
              maxLength={1000}
              placeholder="Jelaskan tujuan proyek..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm text-flow-dark focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-flow-primary resize-none"
            />
          </div>
        </div>
      </Modal>

      {/* Edit Project Modal (OWNER & ADMIN) */}
      <Modal
        isOpen={!!editingProject}
        onClose={handleCloseEditModal}
        title="Edit Proyek"
        description="Perbarui nama atau deskripsi proyek."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={handleCloseEditModal}
              disabled={isSaving}
            >
              Batal
            </Button>

            <Button
              onClick={handleUpdateProject}
              disabled={!editName.trim() || isSaving}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {editError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
              {editError}
            </div>
          )}

          <Input
            label="Nama Proyek"
            placeholder="Nama proyek"
            value={editName}
            maxLength={100}
            onChange={(e) => setEditName(e.target.value)}
          />

          <div>
            <label
              htmlFor="edit-project-description"
              className="block text-xs font-semibold text-flow-dark mb-1.5"
            >
              Deskripsi Proyek
            </label>

            <textarea
              id="edit-project-description"
              rows={4}
              maxLength={1000}
              placeholder="Jelaskan tujuan proyek..."
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full rounded-lg border border-flow-border bg-flow-surface px-3 py-2 text-sm text-flow-dark focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-flow-primary resize-none"
            />
          </div>
        </div>
      </Modal>

      {/* Delete Project Confirmation Modal (OWNER only) */}
      <Modal
        isOpen={!!deletingProject}
        onClose={handleCloseDeleteModal}
        title="Hapus Proyek"
        description="Tindakan ini permanen dan tidak dapat dibatalkan."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={handleCloseDeleteModal}
              disabled={isDeleting}
            >
              Batal
            </Button>

            <Button
              variant="danger"
              onClick={handleDeleteProject}
              isLoading={isDeleting}
            >
              Ya, Hapus Proyek
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          {deleteError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-600">
              {deleteError}
            </div>
          )}

          <p className="text-flow-dark">
            Apakah Anda yakin ingin menghapus proyek{' '}
            <strong className="font-semibold">{deletingProject?.name}</strong>?
          </p>
          <p className="text-xs text-flow-muted leading-relaxed">
            Seluruh tugas, keanggotaan tim, dan undangan yang terhubung pada proyek ini akan ikut
            terhapus sesuai aturan relasi database.
          </p>
        </div>
      </Modal>
    </div>
  );
};
