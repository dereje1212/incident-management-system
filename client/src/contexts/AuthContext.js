
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

/**
 * =========================================
 * Auth Context
 * =========================================
 */

const AuthContext = createContext(null);

/**
 * Custom Auth Hook
 */
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

/**
 * =========================================
 * Auth Provider Component
 * =========================================
 */

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menus, setMenus] = useState([]);

  /**
   * =========================================
   * Load Session From Local Storage FIRST
   * Then verify with backend
   * =========================================
   */
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        const storedMenus = localStorage.getItem('menus');

        console.log('🔍 AuthContext - Loading from storage:', {
          token: !!token,
          storedUser: !!storedUser,
          storedMenus: !!storedMenus
        });

        // First, restore from localStorage immediately
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            console.log('✅ AuthContext - Restored user from storage:', parsedUser?.username);
          } catch (e) {
            console.error('❌ AuthContext - Error parsing stored user:', e);
          }
        }

        if (storedMenus) {
          try {
            const parsedMenus = JSON.parse(storedMenus);
            setMenus(parsedMenus);
            console.log('✅ AuthContext - Restored menus from storage:', parsedMenus.length);
          } catch (e) {
            console.error('❌ AuthContext - Error parsing stored menus:', e);
          }
        }

        if (!token) {
          setLoading(false);
          return;
        }

        // Set token in headers
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Then verify with backend
        console.log('📡 AuthContext - Verifying with backend...');
        const response = await api.get('/auth/me');
        console.log('✅ AuthContext - Backend verification response:', {
          hasData: !!response.data,
          username: response.data?.username
        });

        if (response.data) {
          // Update with fresh data from backend
          setUser(response.data);

          // Get menus from the user's role
          const userMenus = response.data?.role?.menus || [];
          console.log('📋 AuthContext - Menus from backend:', userMenus.length);

          if (userMenus.length > 0) {
            setMenus(userMenus);
            // Update stored menus
            localStorage.setItem('menus', JSON.stringify(userMenus));
          }
        }
      } catch (error) {
        console.error('❌ AuthContext - Error loading user:', error);
        // Only clear if backend verification fails
        if (error.response?.status === 401) {
          console.log('❌ AuthContext - Token invalid, clearing storage');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('menus');
          delete api.defaults.headers.common['Authorization'];
          setUser(null);
          setMenus([]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  /**
   * =========================================
   * LOGIN
   * =========================================
   */
  const login = async (username, password) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔑 AuthContext - Login attempt for:', username);

      const response = await api.post("/auth/login", {
        username: username?.trim(),
        password: password?.trim()
      });

      const data = response.data;
      console.log('✅ AuthContext - Login response:', {
        hasToken: !!data.token,
        user: data.user?.username,
        menusCount: data.menus?.length
      });

      if (!data.token) {
        throw new Error(data.error || "Login failed");
      }

      // Store token
      localStorage.setItem("token", data.token);

      // Set token in headers
      api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;

      // Store user data
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      }

      // Store menus
      const userMenus = data.menus || [];
      console.log('📋 AuthContext - Login menus:', userMenus.length);

      if (userMenus.length > 0) {
        localStorage.setItem("menus", JSON.stringify(userMenus));
        setMenus(userMenus);
      } else {
        // If no menus in login response, try to get from user.role
        const roleMenus = data.user?.role?.menus || [];
        if (roleMenus.length > 0) {
          localStorage.setItem("menus", JSON.stringify(roleMenus));
          setMenus(roleMenus);
        }
      }

      return {
        success: true,
        user: data.user
      };

    } catch (err) {
      console.error('❌ AuthContext - Login error:', err);

      const message =
        err.response?.data?.error ||
        err.message ||
        "Login failed";

      setError(message);

      return {
        success: false,
        error: message
      };

    } finally {
      setLoading(false);
    }
  };

  /**
   * =========================================
   * LOGOUT
   * =========================================
   */
  const logout = async () => {
    try {
      console.log('🚪 AuthContext - Logging out...');
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear everything
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("menus");
      delete api.defaults.headers.common['Authorization'];

      setUser(null);
      setMenus([]);

      console.log('✅ AuthContext - Logout complete');
    }
  };

  /**
   * =========================================
   * ROLE CHECK
   * =========================================
   */
  const hasRole = (roles = []) => {
    if (!user) return false;

    const userRole = user?.role?.name?.toLowerCase() || "";
    return roles
      .map(r => r.toLowerCase())
      .includes(userRole);
  };

  /**
   * =========================================
   * PERMISSION CHECK
   * =========================================
   */
  const hasPermission = (permission) => {
    if (!user) return false;
    return user?.role?.permissions?.includes(permission);
  };

  /**
   * =========================================
   * MENU ACCESS CHECK
   * =========================================
   */
  const hasMenuAccess = (menuId) => {
    if (!menus.length) return false;
    return menus.some(menu => menu._id === menuId || menu.id === menuId);
  };

  /**
   * =========================================
   * Context Value
   * =========================================
   */
  const value = {
    user,
    menus,
    loading,
    error,
    login,
    logout,
    hasRole,
    hasPermission,
    hasMenuAccess,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;