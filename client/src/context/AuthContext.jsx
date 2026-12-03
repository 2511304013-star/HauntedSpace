import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  getApiErrorMessage,
  historyApi,
  myListApi,
} from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myList, setMyList] = useState([]);
  const [watchHistory, setWatchHistory] = useState([]);
  const { showToast } = useToast();

  const loadUserCollections = useCallback(async () => {
    try {
      const [listRes, histRes] = await Promise.all([
        myListApi.getAll(),
        historyApi.getAll(),
      ]);
      setMyList(listRes.items || []);
      setWatchHistory(histRes.history || []);
    } catch {
      // Ignore collection load failure if unauthenticated
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authApi.me();
      setUser(data.user);
      await loadUserCollections();
    } catch {
      setUser(null);
      setMyList([]);
      setWatchHistory([]);
    } finally {
      setLoading(false);
    }
  }, [loadUserCollections]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    await loadUserCollections();
    showToast(`Welcome back, ${data.user.name}.`, 'success');
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    setUser(data.user);
    await loadUserCollections();
    showToast('Account conjured. Enter if you dare.', 'success');
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setMyList([]);
      setWatchHistory([]);
      showToast('You have left Haunted Space.', 'info');
    }
  };

  const updateProfile = async (updates) => {
    const data = await authApi.updateProfile(updates);
    setUser(data.user);
    showToast('Profile updated.', 'success');
    return data.user;
  };

  const isInMyList = useCallback(
    (movieId) => myList.some((item) => item.movieId === movieId),
    [myList]
  );

  const toggleMyList = useCallback(
    async (movie) => {
      if (!user) {
        showToast('Sign in to save films to My List.', 'warning');
        return false;
      }
      const exists = myList.some((item) => item.movieId === movie.id);
      try {
        if (exists) {
          await myListApi.remove(movie.id);
          setMyList((prev) => prev.filter((item) => item.movieId !== movie.id));
          showToast(`Removed "${movie.title}" from My List.`, 'info');
          return false;
        } else {
          const res = await myListApi.add(movie);
          setMyList((prev) => [res.item, ...prev.filter((i) => i.movieId !== movie.id)]);
          showToast(`Added "${movie.title}" to My List.`, 'success');
          return true;
        }
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Could not update My List.'), 'error');
        return exists;
      }
    },
    [user, myList, showToast]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        myList,
        watchHistory,
        setWatchHistory,
        refreshUser,
        loadUserCollections,
        login,
        register,
        logout,
        updateProfile,
        isInMyList,
        toggleMyList,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
