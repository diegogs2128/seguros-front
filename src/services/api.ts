import axios, { AxiosRequestConfig } from "axios";

// export const API_BASE_URL = "http://localhost:5078/api";
export const API_BASE_URL = "https://api.megacorredores.pe/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

const ApiService = {
  get: (url: string, params: object = {}, config: AxiosRequestConfig = {}) =>
    api.get(url, { params, ...config }).then((res) => res.data),

  post: (url: string, data: object = {}, config: AxiosRequestConfig = {}) =>
    api.post(url, data, config).then((res) => res.data),

  put: (url: string, data: object = {}, config: AxiosRequestConfig = {}) =>
    api.put(url, data, config).then((res) => res.data),

  delete: (url: string, config: AxiosRequestConfig = {}) =>
    api.delete(url, config).then((res) => res.data),
};

export default ApiService;
