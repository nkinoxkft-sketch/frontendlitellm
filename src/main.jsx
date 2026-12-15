import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useEffect } from 'react'
import { api } from './interceptor.jsx'
const queryClient = new QueryClient();

import { createContext, useState, useContext } from 'react';

import { useMemo } from 'react'
import { setAccessToken } from './interceptor.jsx'
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isLogedIn, setIsLogedIn] = useState(false);
    const [isLoading, setIsloading] = useState(true);

    // --- ITT VOLT A HIÁNYZÓ LOGIKA ---
    useEffect(() => {

      console.log('refresh')
        const verifyAuth = async () => {
            try {
                const res = await api.post('/auth/refresh');
                // Ha sikeres a refresh, beállítjuk a tokent (ha szükséges) és a státuszt
                setAccessToken(res.data.accessToken); 
                setIsLogedIn(true);
            } catch (err) {
                setIsLogedIn(false);
                console.log("Nincs érvényes munkamenet:", err);
            } finally {
                // Akár sikeres, akár hibás, a betöltésnek vége
                setIsloading(false);
            }
        };

        void verifyAuth();
    }, []);
    // ---------------------------------

    const value = useMemo(() => ({
        isLogedIn,
        setIsLogedIn,
        isLoading,
        setIsloading,
    }), [isLogedIn, isLoading]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

createRoot(document.getElementById('root')).render(
  
  <StrictMode>
    <GoogleOAuthProvider clientId="783229619918-30j46jcr4mmf2qcoe10cjnuocmih7hmt.apps.googleusercontent.com">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter> 
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)

