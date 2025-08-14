import axios from "axios";

const API_BASE_URL = "http://localhost:5078/api";
//const API_BASE_URL = "https://api.megacorredores.pe/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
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
  get: (url, params = {}, config = {}) =>
    api.get(url, { params, ...config }).then((res) => res.data),

  post: (url, data = {}, config = {}) =>
    api.post(url, data, config).then((res) => res.data),

  put: (url, data = {}, config = {}) =>
    api.put(url, data, config).then((res) => res.data),

  delete: (url, config = {}) => api.delete(url, config).then((res) => res.data),

  getFormatoAdjunto: (polizaId: string | number, config = {}) =>
    api.get(`/FormatoAdjunto/${polizaId}`, config).then((res) => res.data),
};

export default ApiService;
