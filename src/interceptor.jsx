import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
  baseURL: apiUrl,
  withCredentials: true,
});

let currentAccessToken = null;
let onUnauthorizedCallback = null;
let refreshPromise = null; // the one in-flight refresh, shared by all callers

export const setOnUnauthorized = (callback) => {
  onUnauthorizedCallback = callback;
};

export const setAccessToken = (token) => {
  currentAccessToken = token;
};

export const getAccessToken = () => currentAccessToken;

export const isAccessToken = () => currentAccessToken !== null;
export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${apiUrl}/auth/refresh`, {}, { withCredentials: true })
      .catch(async (err) => {
        if (err.response?.status === 409) {
          // another request won the race, the cookie is already new
          await new Promise((r) => setTimeout(r, 300));
          return axios.post(`${apiUrl}/auth/refresh`, {}, { withCredentials: true });
        }
        throw err;
      })
      .then((response) => {
        const newAccessToken = response.data.token;
        setAccessToken(newAccessToken);
        return newAccessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

api.interceptors.request.use((config) => {
 
  if (currentAccessToken) {
    config.headers.Authorization = `Bearer ${currentAccessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if ((error.response?.status === 403 || error.response?.status === 401 ) && !originalRequest._retry && error.response.data.code === "TOKEN") {

      originalRequest._retry = true;

      try {
        // every parallel 403 awaits the same promise
        const newAccessToken = await refreshAccessToken();

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        setAccessToken(null);
        localStorage.setItem('IsLogedin', 'false');

        if (onUnauthorizedCallback) {
          onUnauthorizedCallback();
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);