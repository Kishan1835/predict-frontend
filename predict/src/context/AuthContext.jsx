/**
 * Authentication Context
 * Manages user login state and tokens from Clerk
 */
import { createContext, useState, useEffect } from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/clerk-react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { getToken } = useClerkAuth();
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get token from Clerk and update context
  useEffect(() => {
    const getClerkToken = async () => {
      if (isLoaded && isSignedIn && clerkUser) {
        try {
          // Use Clerk's getToken() hook - most reliable method
          const token = await getToken();

          if (token) {
            // Extract user data
            const userData = {
              id: clerkUser.id,
              email: clerkUser.emailAddresses[0]?.emailAddress,
              name:
                clerkUser.firstName +
                (clerkUser.lastName ? ` ${clerkUser.lastName}` : ""),
              role: clerkUser.publicMetadata?.role,
            };

            setUser(userData);
            setAccessToken(token);

            // Store in localStorage for persistence
            localStorage.setItem(
              "auth",
              JSON.stringify({ user: userData, accessToken: token })
            );
            console.log("✓ Clerk token obtained and stored");
          }
        } catch (error) {
          console.error("Error getting Clerk token:", error);
          setUser(null);
          setAccessToken(null);
        }
      } else if (isLoaded && !isSignedIn) {
        // User is not signed in
        setUser(null);
        setAccessToken(null);
        localStorage.removeItem("auth");
      }
      setLoading(false);
    };

    if (isLoaded) {
      getClerkToken();
    }
  }, [isLoaded, isSignedIn, clerkUser, getToken]);

  // Login function
  const login = (userData, token) => {
    setUser(userData);
    setAccessToken(token);
    localStorage.setItem(
      "auth",
      JSON.stringify({ user: userData, accessToken: token })
    );
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem("auth");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        login,
        logout,
        isAuthenticated: !!user && !!accessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
