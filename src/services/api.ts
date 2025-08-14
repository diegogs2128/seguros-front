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
    api
      .get(`/FormatoAdjunto/Obtener/${polizaId}`, config)
      .then((res) => res.data),

  getFormatos: (params = {}, config = {}) =>
    api.get("/FormatoAdjunto", { params, ...config }).then((res) => res.data),
  createFormato: (data = {}, config = {}) =>
    api.post("/FormatoAdjunto/Crear", data, config).then((res) => res.data),
  updateFormato: (data = {}, config = {}) =>
    api.put("/FormatoAdjunto/Editar", data, config).then((res) => res.data),
  deleteFormato: (id: string | number, config = {}) =>
    api
      .delete(`/FormatoAdjunto/Eliminar/${id}`, config)
      .then((res) => res.data),

  getFormatoVersiones: (formatoId: string | number, params = {}, config = {}) =>
    api
      .get("/FormatoVersion", {
        params: { idFormato: formatoId, ...params },
        ...config,
      })
      .then((res) => res.data),
  createFormatoVersion: (data = {}, config = {}) =>
    api.post("/FormatoVersion/Crear", data, config).then((res) => res.data),
  updateFormatoVersion: (data = {}, config = {}) =>
    api.put("/FormatoVersion/Editar", data, config).then((res) => res.data),
  deleteFormatoVersion: (id: string | number, config = {}) =>
    api
      .delete(`/FormatoVersion/Eliminar/${id}`, config)
      .then((res) => res.data),
};

export default ApiService;
