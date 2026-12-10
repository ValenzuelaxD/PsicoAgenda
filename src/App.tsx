import { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { MotionConfig } from 'motion/react';
import { Autenticar } from './components/Autenticar';
import { SplashScreen } from './components/SplashScreen';
import { LoadingSplash } from './components/LoadingSplash';
import { Toaster, toast } from 'sonner';
import { API_ENDPOINTS } from './utils/api';
import { ThemePreferences, loadThemePreferences } from './utils/theme';

const Dashboard = lazy(() => import('./components/Dashboard').then((m) => ({ default: m.Dashboard })));

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState('');
  const [userType, setUserType] = useState<'psicologo' | 'paciente' | 'admin'>('paciente');
  const [userPhoto, setUserPhoto] = useState('');
  const [imagenTema, setImagenTema] = useState('');
  const [themePreferences, setThemePreferences] = useState<ThemePreferences>(() => loadThemePreferences());
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Verificar si hay sesión válida al cargar (restauración inmediata si ya existe token)
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
      try {
        const userData = JSON.parse(user);
        setThemePreferences(loadThemePreferences(String(userData?.usuarioid || userData?.id || userData?.correo || userData?.email || userData?.nombre || 'anon')));
        setUserName(userData.nombre || 'Usuario');
        setUserPhoto(userData.fotoperfil || '');
        setImagenTema(userData.imagentema || '');
        setUserType(
          userData.rol === 'admin'
            ? 'admin'
            : userData.rol === 'psicologa'
              ? 'psicologo'
              : 'paciente'
        );
        setIsAuthenticated(true);
        setShowSplash(false);
        setIsCheckingAuth(false);
        return;
      } catch (err) {
        console.error('Error al restaurar sesión:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
      }
    }

    setIsCheckingAuth(false);
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsAuthenticated(false);
      setUserName('');
      setUserPhoto('');
      setImagenTema('');
      setUserType('paciente');
      toast.error('Tu sesión expiró. Inicia sesión nuevamente.');
    };

    window.addEventListener('psicoagenda:session-expired', handleSessionExpired);
    return () => window.removeEventListener('psicoagenda:session-expired', handleSessionExpired);
  }, []);

  const handleLogin = (name: string, type: 'psicologo' | 'paciente' | 'admin') => {
    // Verificar que el token exista antes de permitir login
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No se encontró token de autenticación');
      return;
    }

    setIsAuthenticated(true);
    setUserName(name);
    setUserType(type);

    try {
      const rawUser = localStorage.getItem('user');
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;
      const currentUserKey = String(parsedUser?.usuarioid || parsedUser?.id || parsedUser?.correo || parsedUser?.email || parsedUser?.nombre || 'anon');
      setThemePreferences(loadThemePreferences(currentUserKey));
    } catch {
      setThemePreferences(loadThemePreferences('anon'));
    }
  };

  const handleThemeUpdated = (nextTheme: ThemePreferences) => {
    const normalizedTheme = {
      ...nextTheme,
    };

    setThemePreferences(normalizedTheme);
  };

  const refreshSessionProfile = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.PERFIL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUserName('');
        setUserPhoto('');
        setUserType('paciente');
        setIsAuthenticated(false);
        return;
      }

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const profile = data.profile || {};
      const nombreCompleto = profile.nombreCompleto || profile.nombre || 'Usuario';

      setUserName(nombreCompleto);
      setUserPhoto(profile.fotoPerfil || '');
      setImagenTema(profile.imagenTema || '');

      const userRaw = localStorage.getItem('user');
      if (userRaw) {
        const userData = JSON.parse(userRaw);
        localStorage.setItem(
          'user',
          JSON.stringify({
            ...userData,
            nombre: nombreCompleto,
            correo: profile.email || userData.correo,
          })
        );
      }
    } catch (error) {
      console.error('No se pudo sincronizar el perfil:', error);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshSessionProfile();
    }
  }, [isAuthenticated, refreshSessionProfile]);

  const handleLogout = () => {
    setIsLoggingOut(true);
    // Mostrar splash de logout por 1.5 segundos
    setTimeout(() => {
      // Limpiar localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      setIsAuthenticated(false);
      setUserName('');
      setUserType('paciente');
      setUserPhoto('');
      setImagenTema('');
      setThemePreferences(loadThemePreferences('anon'));
      setIsLoggingOut(false);
    }, 1500);
  };

  if (isCheckingAuth || showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      {isLoggingOut ? (
        <LoadingSplash message="Cerrando sesión..." />
      ) : !isAuthenticated ? (
        <Autenticar onLogin={handleLogin} />
      ) : (
        <Suspense fallback={<LoadingSplash message="Cargando panel..." />}>
          <Dashboard 
            userName={userName} 
            userType={userType} 
            userPhoto={userPhoto}
            imagenTema={imagenTema}
            themePreferences={themePreferences}
            onLogout={handleLogout} 
            onProfileUpdated={refreshSessionProfile}
            onThemeUpdated={handleThemeUpdated}
          />
        </Suspense>
      )}
      <Toaster position="top-right" richColors />
    </MotionConfig>
  );
}