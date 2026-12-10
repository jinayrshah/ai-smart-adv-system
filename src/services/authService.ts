import i18n from '../i18n';
import { User, AuthResponse } from '../types/auth';

const API_URL = '/api/auth';

/** The server's error message, or a plain one when the reply is not JSON (a crashed or sleeping server). */
async function readError(response: Response): Promise<{ error: string }> {
  try {
    const body = await response.json();
    return { error: body?.error || body?.detail || '' };
  } catch {
    return {
      error: response.status >= 500
        ? i18n.t('errors.serverDown')
        : i18n.t('errors.requestFailed', { status: response.status }),
    };
  }
}
const APP_STORAGE_KEY = 'agri_app_data';

export const authService = {
  async login(identifier: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });

    if (!response.ok) {
      const error = await readError(response);
      throw new Error(error.error || i18n.t('errors.login'));
    }

    const data = await response.json();
    localStorage.setItem('agri_auth_token', data.token);
    return data.status === 'ok' ? data : { ...data, status: 'ok' };
  },

  async register(identifier: string, password: string, type: 'email' | 'mobile'): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password, type }),
    });

    if (!response.ok) {
      const error = await readError(response);
      throw new Error(error.error || i18n.t('errors.register'));
    }

    const data = await response.json();
    localStorage.setItem('agri_auth_token', data.token);
    return data.status === 'ok' ? data : { ...data, status: 'ok' };
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<{ message: string }> {
    const token = localStorage.getItem('agri_auth_token');
    if (!token) throw new Error('No token found');

    const response = await fetch(`${API_URL}/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ oldPassword, newPassword }),
    });

    if (!response.ok) {
      const error = await readError(response);
      throw new Error(error.error || i18n.t('errors.changePassword'));
    }

    return response.json();
  },

  async resetPasswordRequest(identifier: string): Promise<{ message: string; expiresAt: number }> {
    const response = await fetch(`${API_URL}/reset-password-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier }),
    });

    if (!response.ok) {
      const error = await readError(response);
      throw new Error(error.error || i18n.t('errors.resetRequest'));
    }

    return response.json();
  },

  async resetPasswordConfirm(data: any): Promise<{ message: string }> {
    const response = await fetch(`${API_URL}/reset-password-confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await readError(response);
      throw new Error(error.error || i18n.t('errors.reset'));
    }

    return response.json();
  },

  async getProfile(): Promise<User | null> {
    const token = localStorage.getItem('agri_auth_token');
    if (!token) return null;

    try {
      const response = await fetch(`${API_URL}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('agri_auth_token');
        }
        return null;
      }

      const data = await response.json();
      if (data.status === 'ok') {
        const { status, ...user } = data;
        return user as User;
      }
      return data;
    } catch (err) {
      console.error('Network error while fetching profile:', err);
      // Do not remove token on network error (e.g. server restart)
      return null;
    }
  },

  async updateProfile(data: { name: string; location: string; farmType: string }): Promise<User> {
    const token = localStorage.getItem('agri_auth_token');
    if (!token) throw new Error('No token found');

    const response = await fetch(`${API_URL}/update-profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(i18n.t('errors.profile'));
    }

    const resData = await response.json();
    if (resData.status === 'ok') {
      const { status, ...user } = resData;
      return user as User;
    }
    return resData;
  },

  logout() {
    localStorage.removeItem('agri_auth_token');
    localStorage.removeItem(APP_STORAGE_KEY);
    localStorage.removeItem('farmer_onboarding_profile');
  },

  getToken() {
    return localStorage.getItem('agri_auth_token');
  }
};
