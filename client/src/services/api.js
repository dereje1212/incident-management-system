
import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  }
});

/**
 * =====================================================
 * Request Interceptor
 * =====================================================
 */

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (process.env.NODE_ENV === "development") {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * =====================================================
 * Response Interceptor - FIXED VERSION
 * =====================================================
 */

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't handle errors in development mode if we want to debug
    if (process.env.NODE_ENV === "development") {
      console.error("🔴 API Error:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
    }

    if (error.response) {
      const status = error.response.status;

      switch (status) {
        case 401:
          console.error("🔴 401 Unauthorized - Token might be expired or invalid");
          
          // Option 1: Don't auto-redirect in development
          if (process.env.NODE_ENV === "development") {
            console.log("⚠️ Development mode - not auto-redirecting to login");
            // Just return the error, let the component handle it
            return Promise.reject(error);
          }
          
          // Option 2: For production, clear and redirect
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          
          // Only redirect if not already on login page
          if (!window.location.pathname.includes("/login")) {
            window.location.href = "/login";
          }
          break;

        case 403:
          console.error("🔴 Access denied");
          break;

        case 404:
          console.error("🔴 Resource not found");
          break;

        case 500:
          console.error("🔴 Server error");
          break;

        default:
          break;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * =====================================================
 * Response Helper
 * =====================================================
 */

const handleResponse = (response) => {
  const data = response.data;

  if (data.error) {
    throw new Error(data.error);
  }

  return data;
};

/**
 * =====================================================
 * AUTH API
 * =====================================================
 */

export const authAPI = {
  /**
   * Login
   */
  login: async (username, password) => {
    try {
      const response = await api.post("/auth/login", {
        username: username?.trim(),
        password: password?.trim()
      });

      const data = response.data;

      if (!data.token) {
        throw new Error(data.error || "Login failed");
      }

      // Store token and user
      localStorage.setItem("token", data.token);
      
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      // Set default header for future requests
      api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

      console.log("✅ Login successful, token stored");

      return data;
    } catch (error) {
      console.error("❌ Login error:", error);
      throw error;
    }
  },

  /**
   * Register
   */
  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return handleResponse(response);
  },

  /**
   * Logout
   */
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      delete api.defaults.headers.common["Authorization"];
    }
  },

  /**
   * Get Profile
   */
  getProfile: async () => {
    const response = await api.get("/auth/profile");
    return handleResponse(response);
  },

  /**
   * Update Profile
   */
  updateProfile: async (data) => {
    const response = await api.put("/auth/profile", data);
    return handleResponse(response);
  },

  /**
   * Change Password
   */
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post("/auth/change-password", {
      currentPassword,
      newPassword
    });
    return handleResponse(response);
  },

  /**
   * Verify Token
   */
  verifyToken: async () => {
    try {
      const response = await api.get("/auth/verify");
      return handleResponse(response);
    } catch (error) {
      console.error("Token verification failed:", error);
      throw error;
    }
  }
};

/**
 * =====================================================
 * LOOKUP API
 * =====================================================
 */

export const lookupAPI = {
  getOrganizations: async () => {
    const response = await api.get("/lookups/organizations");
    return handleResponse(response);
  },

  getOrganizationsBySector: async (sectorId) => {
    const response = await api.get(`/lookups/organizations/sector/${sectorId}`);
    return handleResponse(response);
  },

  getSectors: async () => {
    const response = await api.get("/lookups/sectors");
    return handleResponse(response);
  },

  getRegions: async () => {
    const response = await api.get("/lookups/regions");
    return handleResponse(response);
  },

  getSubCities: async (regionId = null) => {
    const params = regionId ? { regionId } : {};
    const response = await api.get("/lookups/subcities", { params });
    return handleResponse(response);
  },

  getDistricts: async (subCityId = null) => {
    const params = subCityId ? { subCityId } : {};
    const response = await api.get("/lookups/districts", { params });
    return handleResponse(response);
  },

  getTowns: async (districtId = null) => {
    const params = districtId ? { districtId } : {};
    const response = await api.get("/lookups/towns", { params });
    return handleResponse(response);
  }
};

/**
 * =====================================================
 * INCIDENT API
 * =====================================================
 */

export const incidentAPI = {
  create: async (data) => {
    const response = await api.post("/incidents", data);
    return handleResponse(response);
  },

  getList: async (params = {}) => {
    console.log("📡 Fetching incidents with params:", params);
    const response = await api.get("/incidents", { params });
    return handleResponse(response);
  },

  getById: async (id) => {
    const response = await api.get(`/incidents/${id}`);
    return handleResponse(response);
  },

  update: async (id, data) => {
    const response = await api.put(`/incidents/${id}`, data);
    return handleResponse(response);
  },

  delete: async (id) => {
    const response = await api.delete(`/incidents/${id}`);
    return handleResponse(response);
  },

  assign: async (id, investigatorId, dueDate, comments) => {
    const response = await api.post(`/incidents/${id}/assign`, {
      investigatorId,
      dueDate,
      comments
    });
    return handleResponse(response);
  },

  addComment: async (id, comment) => {
    const response = await api.post(`/incidents/${id}/comments`, { comment });
    return handleResponse(response);
  },

  getStats: async (filters = {}) => {
    const response = await api.get("/incidents/stats", { params: filters });
    return handleResponse(response);
  }
};

export default api;