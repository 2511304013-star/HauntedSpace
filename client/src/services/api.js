import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(err, fallback = 'Something went wrong in the void.') {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.errors?.[0]?.message ||
    err?.message ||
    fallback
  );
}

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (data) => api.put('/auth/me', data).then((r) => r.data),
};

export const moviesApi = {
  getHomeFeed: () => api.get('/movies/home').then((r) => r.data),
  getMovies: (params) => api.get('/movies', { params }).then((r) => r.data),
  getTrending: () => api.get('/movies/trending').then((r) => r.data),
  getTopRated: () => api.get('/movies/top-rated').then((r) => r.data),
  getNew: () => api.get('/movies/new').then((r) => r.data),
  search: (q) => api.get('/movies/search', { params: { q } }).then((r) => r.data),
  getById: (id) => api.get(`/movies/${id}`).then((r) => r.data),
  create: (data) => api.post('/movies', data).then((r) => r.data),
  update: (id, data) => api.put(`/movies/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/movies/${id}`).then((r) => r.data),
  getSubtitlesUrl: (id) => `${API_BASE_URL}/movies/${id}/subtitles.vtt`,
};

export const myListApi = {
  getAll: () => api.get('/mylist').then((r) => r.data),
  add: (movie) =>
    api
      .post('/mylist', {
        movieId: movie.id,
        movieSnapshot: {
          title: movie.title,
          posterUrl: movie.posterUrl || '',
          backdropUrl: movie.backdropUrl || '',
          releaseYear: movie.releaseYear,
          runtime: movie.runtime || 90,
          genres: movie.genres || [],
          scareRating: movie.scareRating || 3,
          tmdbRating: movie.tmdbRating || 7.0,
          jumpScareWarning: Boolean(movie.jumpScareWarning),
          sourceType: movie.sourceType || 'public_domain',
        },
      })
      .then((r) => r.data),
  remove: (movieId) => api.delete(`/mylist/${movieId}`).then((r) => r.data),
};

export const historyApi = {
  getAll: () => api.get('/history').then((r) => r.data),
  getByMovie: (movieId) => api.get(`/history/${movieId}`).then((r) => r.data),
  saveProgress: ({ movie, progressSeconds, durationSeconds }) =>
    api
      .post('/history', {
        movieId: movie.id,
        progressSeconds,
        durationSeconds,
        movieSnapshot: {
          title: movie.title,
          posterUrl: movie.posterUrl || '',
          backdropUrl: movie.backdropUrl || '',
          releaseYear: movie.releaseYear,
          runtime: movie.runtime || 90,
          genres: movie.genres || [],
          scareRating: movie.scareRating || 3,
          tmdbRating: movie.tmdbRating || 7.0,
          jumpScareWarning: Boolean(movie.jumpScareWarning),
          sourceType: movie.sourceType || 'public_domain',
        },
      })
      .then((r) => r.data),
};

export const reviewsApi = {
  getForMovie: (movieId) => api.get(`/movies/${movieId}/reviews`).then((r) => r.data),
  create: (movieId, data) =>
    api.post(`/movies/${movieId}/reviews`, data).then((r) => r.data),
  remove: (reviewId) => api.delete(`/reviews/${reviewId}`).then((r) => r.data),
};

export default api;
