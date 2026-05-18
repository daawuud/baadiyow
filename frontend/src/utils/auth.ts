export const AUTH_CHANGED_EVENT = 'family-auth-change';

export const notifyAuthChanged = () => {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
};

export const getPrivateAccessToken = () => {
  return localStorage.getItem('family_token') || localStorage.getItem('admin_token') || '';
};

export const getPrivateAccessHeaders = () => {
  const token = getPrivateAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const clearFamilySession = () => {
  localStorage.removeItem('family_token');
  localStorage.removeItem('family_user');
  notifyAuthChanged();
};

export const handlePrivateAccessError = (error: unknown) => {
  const status = (error as { response?: { status?: number } }).response?.status;

  if (status === 401 || status === 403) {
    clearFamilySession();
    window.location.href = '/family-login';
    return true;
  }

  return false;
};
