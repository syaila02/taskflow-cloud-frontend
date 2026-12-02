import { apiClient } from '@/services/api/apiClient';
import type { ApiSuccessResponse } from '@/types/api';
import type {
  ChangePasswordInput,
  UpdateProfileInput,
  UserResponse,
} from '@/types/auth';

/**
 * Service komunikasi API profil dan pengaturan akun (/api/v1/users).
 */

export async function getProfile(): Promise<ApiSuccessResponse<UserResponse>> {
  const response = await apiClient.get<ApiSuccessResponse<UserResponse>>('/users/me');
  return response.data;
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<ApiSuccessResponse<UserResponse>> {
  const payload: UpdateProfileInput = {};

  if (input.name !== undefined) {
    payload.name = input.name.trim();
  }

  if (input.email !== undefined) {
    payload.email = input.email.trim().toLowerCase();
  }

  if (input.currentPassword !== undefined && input.currentPassword.length > 0) {
    payload.currentPassword = input.currentPassword;
  }

  const response = await apiClient.patch<ApiSuccessResponse<UserResponse>>(
    '/users/me',
    payload,
  );
  return response.data;
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<ApiSuccessResponse<null>> {
  const response = await apiClient.patch<ApiSuccessResponse<null>>(
    '/users/me/password',
    {
      currentPassword: input.currentPassword,
      newPassword: input.newPassword,
    },
  );
  return response.data;
}

export const userService = {
  getProfile,
  updateProfile,
  changePassword,
};
