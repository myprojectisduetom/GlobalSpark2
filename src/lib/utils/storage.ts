export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  },

  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  },

  // Obfuscate API keys before saving to localstorage (not cryptographically secure, but prevents plain text snooping)
  encryptKey: (key: string): string => {
    if (!key) return '';
    try {
      return btoa(key);
    } catch {
      return key;
    }
  },

  decryptKey: (encoded: string): string => {
    if (!encoded) return '';
    try {
      return atob(encoded);
    } catch {
      return encoded;
    }
  }
};
