import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // We keep the token in memory state only to avoid XSS theft from localStorage/sessionStorage.
  // Note: For a real-world production app, HttpOnly cookies set by the server are recommended.
  
  const loginUser = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    // Redirect / trigger clean state
    window.location.reload();
  };

  useEffect(() => {
    // Initial loading state helper
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loginUser, logoutUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
