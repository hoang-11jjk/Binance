const TOKEN_KEY = 'token';
const REMEMBERED_EMAIL_KEY = 'rememberedEmail';
const REMEMBERED_PASSWORD_KEY = 'rememberedPassword';

const isBrowser = typeof window !== 'undefined';

const getStorage = (type: 'local' | 'session') => {
  if (!isBrowser) {
    return undefined;
  }
  return type === 'local' ? window.localStorage : window.sessionStorage;
};

export const getStoredToken = (): string | null => {
  const local = getStorage('local');
  const session = getStorage('session');
  return local?.getItem(TOKEN_KEY) ?? session?.getItem(TOKEN_KEY) ?? null;
};

export const setStoredToken = (token: string, remember: boolean): void => {
  const local = getStorage('local');
  const session = getStorage('session');

  session?.removeItem(TOKEN_KEY);
  local?.removeItem(TOKEN_KEY);

  if (remember) {
    local?.setItem(TOKEN_KEY, token);
  } else {
    session?.setItem(TOKEN_KEY, token);
  }
};

export const clearStoredToken = (): void => {
  const local = getStorage('local');
  const session = getStorage('session');
  local?.removeItem(TOKEN_KEY);
  session?.removeItem(TOKEN_KEY);
  // Also clear remembered credentials on logout
  local?.removeItem(REMEMBERED_EMAIL_KEY);
  local?.removeItem(REMEMBERED_PASSWORD_KEY);
};

export const saveRememberedEmail = (email: string | null): void => {
  const local = getStorage('local');
  if (!local) {
    return;
  }

  if (email) {
    local.setItem(REMEMBERED_EMAIL_KEY, email);
  } else {
    local.removeItem(REMEMBERED_EMAIL_KEY);
  }
};

export const loadRememberedEmail = (): string | null => {
  const local = getStorage('local');
  return local?.getItem(REMEMBERED_EMAIL_KEY) ?? null;
};

export const isTokenRemembered = (): boolean => {
  const local = getStorage('local');
  return Boolean(local?.getItem(TOKEN_KEY));
};

export const saveRememberedPassword = (password: string | null): void => {
  const local = getStorage('local');
  if (!local) {
    return;
  }

  if (password) {
    local.setItem(REMEMBERED_PASSWORD_KEY, password);
  } else {
    local.removeItem(REMEMBERED_PASSWORD_KEY);
  }
};

export const loadRememberedPassword = (): string | null => {
  const local = getStorage('local');
  return local?.getItem(REMEMBERED_PASSWORD_KEY) ?? null;
};
