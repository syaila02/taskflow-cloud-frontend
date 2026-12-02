import React, { useCallback, useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import {
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  Clock,
  Shield,
  Pencil,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Copy,
  KeyRound,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getUserInitials } from '@/lib/user';
import { userService } from '@/services/user.service';
import type { ApiErrorResponse } from '@/types/api';
import type { User } from '@/types/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';

function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

function extractApiError(err: unknown, fallback: string): string {
  const axiosError = err as AxiosError<ApiErrorResponse>;
  const data = axiosError.response?.data;
  if (data?.errors && data.errors.length > 0 && data.errors[0]?.message) {
    return data.errors[0].message;
  }
  return data?.message || fallback;
}

export const SettingsPage: React.FC = () => {
  const { user: authUser, refreshUser } = useAuth();

  // Data profil dari GET /api/v1/users/me
  const [profile, setProfile] = useState<User | null>(authUser);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // State Edit Profile
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [profileCurrentPassword, setProfileCurrentPassword] = useState('');
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // State Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // State Copy User ID
  const [copiedId, setCopiedId] = useState(false);

  const fetchProfile = useCallback(async () => {
    setIsLoadingProfile(true);
    setLoadError(null);
    try {
      const response = await userService.getProfile();
      const fetchedUser = response.data.user;
      setProfile(fetchedUser);
      setEditName(fetchedUser.name);
      setEditEmail(fetchedUser.email);
    } catch (err) {
      setLoadError(extractApiError(err, 'Gagal memuat data profil pengguna dari server.'));
    } finally {
      setIsLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  const normalizedOriginalEmail = (profile?.email ?? '').trim().toLowerCase();
  const normalizedEditedEmail = editEmail.trim().toLowerCase();
  const isEmailChanged =
    Boolean(profile) &&
    normalizedEditedEmail.length > 0 &&
    normalizedEditedEmail !== normalizedOriginalEmail;

  const handleStartEditProfile = () => {
    if (!profile) return;
    setEditName(profile.name);
    setEditEmail(profile.email);
    setProfileCurrentPassword('');
    setShowProfilePassword(false);
    setProfileError(null);
    setProfileSuccess(null);
    setIsEditingProfile(true);
  };

  const handleCancelEditProfile = () => {
    if (isSavingProfile) return;
    setIsEditingProfile(false);
    setProfileCurrentPassword('');
    setShowProfilePassword(false);
    setProfileError(null);
    if (profile) {
      setEditName(profile.name);
      setEditEmail(profile.email);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setProfileError(null);
    setProfileSuccess(null);

    const trimmedName = editName.trim();
    const trimmedEmail = editEmail.trim().toLowerCase();

    if (!trimmedName) {
      setProfileError('Nama lengkap wajib diisi.');
      return;
    }
    if (trimmedName.length > 100) {
      setProfileError('Nama lengkap maksimal 100 karakter.');
      return;
    }

    if (!trimmedEmail) {
      setProfileError('Email wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setProfileError('Format email tidak valid.');
      return;
    }
    if (trimmedEmail.length > 255) {
      setProfileError('Email maksimal 255 karakter.');
      return;
    }

    const nameChanged = trimmedName !== profile.name;
    const emailChanged = trimmedEmail !== profile.email.toLowerCase();

    if (!nameChanged && !emailChanged) {
      setProfileError('Tidak ada perubahan pada nama atau email.');
      return;
    }

    if (emailChanged && !profileCurrentPassword) {
      setProfileError('Password saat ini wajib diisi untuk mengubah email.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const response = await userService.updateProfile({
        ...(nameChanged ? { name: trimmedName } : {}),
        ...(emailChanged
          ? { email: trimmedEmail, currentPassword: profileCurrentPassword }
          : {}),
      });

      const updatedUser = response.data.user;
      setProfile(updatedUser);
      setEditName(updatedUser.name);
      setEditEmail(updatedUser.email);
      setProfileCurrentPassword('');
      setShowProfilePassword(false);
      setIsEditingProfile(false);
      setProfileSuccess('Profil berhasil diperbarui dan disinkronkan.');

      // Sinkronkan perubahan ke AuthContext (Header & Sidebar otomatis ter-update)
      await refreshUser();
    } catch (err) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      if (axiosError.response?.status === 403) {
        setProfileError(axiosError.response.data?.message || 'Password saat ini salah.');
      } else if (axiosError.response?.status === 409) {
        setProfileError(axiosError.response.data?.message || 'Email sudah digunakan pengguna lain.');
      } else {
        setProfileError(extractApiError(err, 'Gagal memperbarui profil. Silakan coba lagi.'));
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Password saat ini wajib diisi.');
      return;
    }
    if (!newPassword) {
      setPasswordError('Password baru wajib diisi.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword.length > 72) {
      setPasswordError('Password baru maksimal 72 karakter.');
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('Password baru tidak boleh sama dengan password saat ini.');
      return;
    }
    if (confirmNewPassword !== newPassword) {
      setPasswordError('Konfirmasi password baru tidak cocok.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await userService.changePassword({
        currentPassword,
        newPassword,
      });

      // Kosongkan seluruh input password setelah sukses
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setPasswordSuccess('Password berhasil diperbarui.');
    } catch (err) {
      const axiosError = err as AxiosError<ApiErrorResponse>;
      if (axiosError.response?.status === 403) {
        setPasswordError(axiosError.response.data?.message || 'Password saat ini salah.');
      } else {
        setPasswordError(extractApiError(err, 'Gagal mengubah password. Silakan coba lagi.'));
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleCopyUserId = () => {
    if (!profile?.id) return;
    navigator.clipboard.writeText(profile.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header Page */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-flow-dark">Settings</h1>
            <Badge variant="primary" size="sm">
              Account &amp; Profile
            </Badge>
          </div>
          <p className="text-sm text-flow-muted mt-1">
            Kelola informasi profil, keamanan kata sandi, dan detail akun TaskFlow Cloud Anda.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchProfile}
          isLoading={isLoadingProfile}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Segarkan
        </Button>
      </div>

      {/* Error Loading Profile */}
      {loadError && (
        <div className="flex items-start justify-between gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
            <div>
              <p className="font-semibold">Gagal Memuat Profil</p>
              <p className="mt-0.5">{loadError}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={fetchProfile}>
            Coba Lagi
          </Button>
        </div>
      )}

      {/* A. PROFILE INFORMATION */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              Identitas akun yang ditampilkan di workspace, Header, dan Sidebar.
            </CardDescription>
          </div>

          {!isLoadingProfile && profile && !isEditingProfile && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartEditProfile}
              leftIcon={<Pencil className="w-3.5 h-3.5" />}
            >
              Edit Profile
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-5">
          {profileSuccess && (
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{profileError}</span>
            </div>
          )}

          {isLoadingProfile ? (
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-3 w-40" />
              </div>
            </div>
          ) : profile ? (
            isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center gap-4 pb-2">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-flow-primary to-blue-400 text-white flex items-center justify-center font-bold text-lg shadow-sm flex-shrink-0">
                    {getUserInitials(editName || profile.name)}
                  </div>
                  <div className="text-xs text-flow-muted">
                    <p className="font-semibold text-flow-dark">Perbarui Identitas Profil</p>
                    <p>Perubahan akan langsung tersinkronisasi ke seluruh workspace.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Nama Lengkap"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={100}
                    leftIcon={<UserIcon className="w-4 h-4" />}
                    disabled={isSavingProfile}
                    required
                  />

                  <Input
                    label="Email"
                    type="email"
                    value={editEmail}
                    onChange={(e) => {
                      setEditEmail(e.target.value);
                      if (e.target.value.trim().toLowerCase() === normalizedOriginalEmail) {
                        setProfileCurrentPassword('');
                      }
                    }}
                    maxLength={255}
                    leftIcon={<Mail className="w-4 h-4" />}
                    disabled={isSavingProfile}
                    required
                  />
                </div>

                {isEmailChanged && (
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                    <p className="text-xs font-medium text-amber-800">
                      Karena Anda mengubah alamat email, masukkan password saat ini untuk verifikasi keamanan.
                    </p>
                    <Input
                      label="Current Password"
                      type={showProfilePassword ? 'text' : 'password'}
                      placeholder="Masukkan password saat ini"
                      value={profileCurrentPassword}
                      onChange={(e) => setProfileCurrentPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowProfilePassword((prev) => !prev)}
                          className="p-1 text-slate-400 hover:text-flow-dark focus:outline-none"
                          tabIndex={-1}
                          aria-label={showProfilePassword ? 'Sembunyikan password' : 'Tampilkan password'}
                        >
                          {showProfilePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      }
                      disabled={isSavingProfile}
                      required
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-flow-border">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCancelEditProfile}
                    disabled={isSavingProfile}
                    leftIcon={<X className="w-3.5 h-3.5" />}
                  >
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" size="sm" isLoading={isSavingProfile}>
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-flow-primary to-blue-400 text-white flex items-center justify-center font-bold text-xl shadow-sm flex-shrink-0">
                    {getUserInitials(profile.name)}
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-flow-dark leading-tight">{profile.name}</h2>
                    <p className="text-sm text-flow-muted flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{profile.email}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-flow-canvas p-3.5 rounded-xl border border-flow-border">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-flow-muted">Tanggal Bergabung</p>
                      <p className="font-semibold text-flow-dark mt-0.5">
                        {formatDateTime(profile.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-flow-muted">Terakhir Diperbarui</p>
                      <p className="font-semibold text-flow-dark mt-0.5">
                        {formatDateTime(profile.updatedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )
          ) : null}
        </CardContent>
      </Card>

      {/* B & C: Two Column Grid for Security & Account Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* B. SECURITY & PASSWORD */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-flow-primary flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <CardTitle>Security &amp; Password</CardTitle>
                <CardDescription>
                  Perbarui kata sandi Anda secara berkala untuk menjaga keamanan akun.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              {passwordSuccess && (
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              {passwordError && (
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                  <span>{passwordError}</span>
                </div>
              )}

              <Input
                label="Current Password"
                type={showCurrentPassword ? 'text' : 'password'}
                placeholder="Masukkan password saat ini"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    className="p-1 text-slate-400 hover:text-flow-dark focus:outline-none"
                    tabIndex={-1}
                    aria-label={showCurrentPassword ? 'Sembunyikan password saat ini' : 'Tampilkan password saat ini'}
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                autoComplete="current-password"
                disabled={isSavingPassword}
              />

              <Input
                label="New Password"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                helperText="Gunakan 8–72 karakter dan berbeda dari password saat ini."
                leftIcon={<KeyRound className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="p-1 text-slate-400 hover:text-flow-dark focus:outline-none"
                    tabIndex={-1}
                    aria-label={showNewPassword ? 'Sembunyikan password baru' : 'Tampilkan password baru'}
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                autoComplete="new-password"
                disabled={isSavingPassword}
              />

              <Input
                label="Confirm New Password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Ketik ulang password baru"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                leftIcon={<KeyRound className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="p-1 text-slate-400 hover:text-flow-dark focus:outline-none"
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                autoComplete="new-password"
                disabled={isSavingPassword}
              />

              <div className="pt-2 flex justify-end border-t border-flow-border">
                <Button type="submit" variant="primary" size="sm" isLoading={isSavingPassword}>
                  Ubah Password
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* C. ACCOUNT INFORMATION */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>
              Metadata akun resmi yang tersimpan di database PostgreSQL.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {isLoadingProfile ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ) : profile ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-flow-canvas border border-flow-border space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-flow-muted font-medium">User ID</span>
                    <button
                      type="button"
                      onClick={handleCopyUserId}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-flow-primary hover:underline"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedId ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                  <p className="font-mono text-[11px] text-flow-dark break-all select-all">
                    {profile.id}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-flow-canvas border border-flow-border flex items-center justify-between gap-2">
                  <span className="text-flow-muted font-medium">Tanggal Akun Dibuat</span>
                  <span className="font-semibold text-flow-dark text-right">
                    {formatDateTime(profile.createdAt)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-flow-canvas border border-flow-border flex items-center justify-between gap-2">
                  <span className="text-flow-muted font-medium">Terakhir Diperbarui</span>
                  <span className="font-semibold text-flow-dark text-right">
                    {formatDateTime(profile.updatedAt)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-flow-muted">Data akun tidak tersedia.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
