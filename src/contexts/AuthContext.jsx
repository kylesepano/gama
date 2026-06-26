import { onAuthStateChanged } from 'firebase/auth';
import { createContext, useEffect } from 'react';
import { auth } from '../firebase/config.js';
import { useAuthStore } from '../store/authStore.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0],
          avatar: user.photoURL || '',
        });
      } else {
        clearUser();
      }
    });
    return unsubscribe;
  }, [clearUser, setUser]);

  return <AuthContext.Provider value={{}}>{children}</AuthContext.Provider>;
}
