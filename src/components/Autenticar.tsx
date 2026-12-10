import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Lock, Mail, FileCheck } from 'lucide-react';
import { toast } from 'sonner';
import logo from '../assets/8073927aac7f277f9a509202fa2f1e9e38c58702.png';
import { LoadingSplash } from './LoadingSplash';
import { validarEmail, validarCedulaProfesional } from '../utils/validators';
import { API_ENDPOINTS } from '../utils/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface AutenticarProps {
  onLogin: (name: string, type: 'psicologo' | 'paciente' | 'admin') => void;
}

export function Autenticar({ onLogin }: AutenticarProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [cedulaProfesional, setCedulaProfesional] = useState('');

  // Estado para splash de login
  const [mostrarLoginSplash, setMostrarLoginSplash] = useState(false);

  // Estado para controlar el tab activo
  const [tabActivo, setTabActivo] = useState('login');

  const [mostrarModalCredenciales, setMostrarModalCredenciales] = useState(false);
  const [credencialesRegistro, setCredencialesRegistro] = useState({
    correo: '',
    password: '',
  });
  const [mostrarModalRecuperar, setMostrarModalRecuperar] = useState(false);
  const [correoRecuperacion, setCorreoRecuperacion] = useState('');
  const [enviandoRecuperacion, setEnviandoRecuperacion] = useState(false);
  const [mostrarModalReset, setMostrarModalReset] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [resetPasswordNueva, setResetPasswordNueva] = useState('');
  const [resetPasswordConfirmar, setResetPasswordConfirmar] = useState('');
  const [enviandoReset, setEnviandoReset] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('resetToken');
    if (token) {
      setResetToken(token);
      setMostrarModalReset(true);
      setTabActivo('login');
    }
  }, []);

  const limpiarResetTokenUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('resetToken');
    window.history.replaceState({}, '', url.toString());
  };

  const handleForgotPassword = async () => {
    const validacionEmail = validarEmail(correoRecuperacion);
    if (!validacionEmail.valido) {
      toast.error('Correo invalido', { description: validacionEmail.error });
      return;
    }

    try {
      setEnviandoRecuperacion(true);
      const response = await fetch(API_ENDPOINTS.FORGOT_PASSWORD, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          correo: correoRecuperacion,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'No se pudo solicitar recuperacion de contrasena.');
      }

      toast.success('Solicitud enviada', {
        description: data.message || 'Revisa tu correo para continuar el restablecimiento.',
      });
      setMostrarModalRecuperar(false);
      setCorreoRecuperacion('');
    } catch (error: any) {
      toast.error('Error de recuperacion', {
        description: error.message || 'No se pudo procesar tu solicitud.',
      });
    } finally {
      setEnviandoRecuperacion(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetToken) {
      toast.error('Token de recuperacion no disponible');
      return;
    }

    if (!resetPasswordNueva || !resetPasswordConfirmar) {
      toast.error('Completa todos los campos de la nueva contrasena');
      return;
    }

    if (resetPasswordNueva !== resetPasswordConfirmar) {
      toast.error('Las contrasenas no coinciden');
      return;
    }

    if (resetPasswordNueva.length < 8) {
      toast.error('La nueva contrasena debe tener al menos 8 caracteres');
      return;
    }

    try {
      setEnviandoReset(true);
      const response = await fetch(API_ENDPOINTS.RESET_PASSWORD, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: resetToken,
          passwordNueva: resetPasswordNueva,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'No se pudo restablecer la contrasena.');
      }

      toast.success('Contrasena actualizada', {
        description: 'Ya puedes iniciar sesion con tu nueva contrasena.',
      });
      setMostrarModalReset(false);
      setResetPasswordNueva('');
      setResetPasswordConfirmar('');
      setResetToken('');
      limpiarResetTokenUrl();
    } catch (error: any) {
      toast.error('Error al restablecer', {
        description: error.message || 'No se pudo completar el cambio.',
      });
    } finally {
      setEnviandoReset(false);
    }
  };

  const dividirNombreCompleto = (nombreCompleto: string) => {
    const partes = nombreCompleto.trim().split(/\s+/).filter(Boolean);
    const nombre = partes.shift() || '';
    const apellidoPaterno = partes.shift() || '';
    const apellidoMaterno = partes.length > 0 ? partes.join(' ') : null;
    return { nombre, apellidoPaterno, apellidoMaterno };
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginEmail || !loginPassword) {
      toast.error('Error de validación', { description: 'Por favor ingresa email y contraseña' });
      return;
    }

    try {
      setMostrarLoginSplash(true);
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Error al iniciar sesión');
      }

      const data = await response.json();

      // Validar que la respuesta tenga los campos esperados
      if (!data.token || !data.user) {
        throw new Error('Respuesta inválida del servidor');
      }

      // Guardar el token en localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Obtener el tipo de usuario correcto desde la respuesta
      const userType = data.user.rol === 'admin'
        ? 'admin'
        : data.user.rol === 'psicologa'
          ? 'psicologo'
          : 'paciente';
      const userName = data.user.nombre || loginEmail.split('@')[0];
      
      onLogin(userName, userType);
      toast.success('¡Bienvenido!', { description: 'Has iniciado sesión correctamente' });
    } catch (err: any) {
      toast.error('Error al iniciar sesión', { description: err.message });
      console.error('Error en login:', err);
    } finally {
      setMostrarLoginSplash(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // RF_US_016: Validación de Datos
    const validacionEmail = validarEmail(registerEmail);
    if (!validacionEmail.valido) {
      toast.error('Error de validación', { description: validacionEmail.error });
      return;
    }
    
    // Registro público solo para psicólogos
    if (!cedulaProfesional) {
      toast.error('Los psicólogos deben proporcionar su cédula profesional');
      return;
    }
    
    // RF_US_016: Validar formato de cédula profesional
    const validacionCedula = validarCedulaProfesional(cedulaProfesional);
    if (!validacionCedula.valido) {
      toast.error('Error de validación', { description: validacionCedula.error });
      return;
    }
    
    // Validar que todos los campos requeridos estén completos
    if (!registerName || !registerEmail || !registerPassword) {
      toast.error('Error de validación', { description: 'Por favor completa todos los campos' });
      return;
    }

    const nombreDividido = dividirNombreCompleto(registerName);
    if (!nombreDividido.nombre || !nombreDividido.apellidoPaterno) {
      toast.error('Error de validación', {
        description: 'Ingresa nombre y al menos un apellido.'
      });
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: nombreDividido.nombre,
          apellidoPaterno: nombreDividido.apellidoPaterno,
          apellidoMaterno: nombreDividido.apellidoMaterno,
          correo: registerEmail,
          password: registerPassword,
          rol: 'psicologa',
          cedulaProfesional,
        }),
      });

      // Validar el estado HTTP primero
      if (!response.ok) {
        let errorMessage = 'Error al registrar';
        try {
          const data = await response.json();
          errorMessage = data.message || data.error || errorMessage;
        } catch {
          errorMessage = `Error ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      // Intentar parsear la respuesta como JSON
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('Error al parsear respuesta JSON:', parseError);
        throw new Error('Respuesta inválida del servidor');
      }

      // Validar que tenga los campos esperados
      if (!data.success) {
        throw new Error(data.message || 'Error al registrar el usuario');
      }

      toast.success('¡Registro exitoso!', { 
        description: 'Tu solicitud fue enviada. Un administrador revisará tu registro antes de habilitar el acceso.' 
      });

      setCredencialesRegistro({
        correo: registerEmail,
        password: registerPassword,
      });
      setMostrarModalCredenciales(true);
      
      // Resetear el formulario de registro
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setCedulaProfesional('');
      
      // Mantener al usuario en registro para evitar intentar login antes de la aprobación admin.
    } catch (err: any) {
      toast.error('Error al registrar', { description: err.message });
      console.error('Error en register:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-900 to-violet-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md" style={{ opacity: 1, transform: 'scale(1)' }}>
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <img
              src={logo}
              alt="PsicoAgenda"
              className="h-24 w-auto sm:h-32"
              style={{ animation: 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
            />
          </div>
          <p className="text-slate-300 text-sm sm:text-base px-4">
            Sistema de gestión para profesionales de la salud mental
          </p>
        </div>

        <div style={{ opacity: 1 }}>
          <Card className="shadow-xl border-slate-700 bg-slate-800/90 backdrop-blur-sm">
            <CardHeader
              className="space-y-1.5 bg-gradient-to-r from-teal-900/45 via-slate-900/60 to-sky-900/45 rounded-t-xl border-b border-slate-700/60"
              style={{ paddingBottom: '1.25rem' }}
            >
              <CardTitle className="text-slate-100">Autenticar</CardTitle>
              <CardDescription className="text-slate-300">
                Accede a tu cuenta como psicólogo o paciente
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Tabs value={tabActivo} onValueChange={setTabActivo} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-slate-700">
                  <TabsTrigger value="login" className="data-[state=active]:bg-teal-500 data-[state=active]:text-white">Iniciar Sesión</TabsTrigger>
                  <TabsTrigger value="register" className="data-[state=active]:bg-teal-500 data-[state=active]:text-white">Registrarse</TabsTrigger>
                </TabsList>

                {/* Tab de Inicio de Sesión */}
                <TabsContent value="login">
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="text-slate-200">Correo Electrónico</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400 stroke-2" />
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="tu@email.com"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="pl-10 border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="text-slate-200">Contraseña</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400 stroke-2" />
                        <Input
                          id="login-password"
                          type="password"
                          placeholder="••••••••"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          className="pl-10 border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
                          required
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium">
                      Iniciar Sesión
                    </Button>

                    <Button
                      type="button"
                      variant="link"
                      className="w-full text-teal-300 hover:text-teal-200"
                      onClick={() => {
                        setCorreoRecuperacion(loginEmail);
                        setMostrarModalRecuperar(true);
                      }}
                    >
                      ¿Has olvidado tu contraseña?
                    </Button>
                  </form>
                </TabsContent>

                {/* Tab de Registro */}
                <TabsContent value="register">
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-slate-200">Tipo de Usuario</Label>
                      <div className="border border-slate-600 bg-slate-700 rounded-md px-3 py-2 text-slate-100">
                        Psicólogo
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-name" className="text-slate-200">Nombre completo (nombre y apellidos)</Label>
                      <Input
                        id="register-name"
                        type="text"
                        placeholder="Ej. Laura Martínez López"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        className="border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
                        required
                      />
                      <p className="text-xs text-slate-400">
                        Captura al menos un nombre y un apellido.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cedula-profesional" className="text-slate-200">
                        Cédula Profesional *
                      </Label>
                      <div className="relative">
                        <FileCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400 stroke-2" />
                        <Input
                          id="cedula-profesional"
                          type="text"
                          placeholder="Número de cédula profesional"
                          value={cedulaProfesional}
                          onChange={(e) => setCedulaProfesional(e.target.value)}
                          className="pl-10 border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
                          required
                        />
                      </div>
                      <p className="text-xs text-slate-400">
                        Tu cédula profesional será verificada antes de aprobar tu cuenta
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-email" className="text-slate-200">Correo Electrónico</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400 stroke-2" />
                        <Input
                          id="register-email"
                          type="email"
                          placeholder="tu@email.com"
                          value={registerEmail}
                          onChange={(e) => setRegisterEmail(e.target.value)}
                          className="pl-10 border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-password" className="text-slate-200">Contraseña</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400 stroke-2" />
                        <Input
                          id="register-password"
                          type="password"
                          placeholder="••••••••"
                          value={registerPassword}
                          onChange={(e) => setRegisterPassword(e.target.value)}
                          className="pl-10 border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-teal-900/50 to-violet-900/50 border border-teal-700/50 rounded-lg p-3">
                      <p className="text-slate-300">
                        🩺 Los psicólogos podrán gestionar citas, pacientes y expedientes.
                      </p>
                    </div>

                    <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700">
                      Crear Cuenta
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-slate-400 mt-6 text-xs sm:text-sm px-4">
          Al autenticarte, aceptas nuestros términos de servicio y política de privacidad
        </p>
      </div>

      {/* Splash de login */}
      {mostrarLoginSplash && (
        <LoadingSplash message="Iniciando sesión..." />
      )}

      <Dialog open={mostrarModalCredenciales} onOpenChange={setMostrarModalCredenciales}>
        <DialogContent className="border-slate-700 bg-slate-900 text-slate-100">
          <DialogHeader>
            <DialogTitle>Bienvenido a tu PsicoAgenda</DialogTitle>
            <DialogDescription className="text-slate-300">
              Comparte estos datos con tus pacientes y guardalos en un lugar seguro.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 rounded-lg border border-slate-700 bg-slate-800 p-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Correo</p>
              <p className="text-sm font-medium text-slate-100 break-all">{credencialesRegistro.correo}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Contrasena</p>
              <p className="text-sm font-medium text-slate-100 break-all">{credencialesRegistro.password}</p>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setMostrarModalCredenciales(false)} className="bg-teal-600 hover:bg-teal-700">
              Entendido
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={mostrarModalRecuperar} onOpenChange={setMostrarModalRecuperar}>
        <DialogContent className="border-slate-700 bg-slate-900 text-slate-100">
          <DialogHeader>
            <DialogTitle>Recuperar contraseña</DialogTitle>
            <DialogDescription className="text-slate-300">
              Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="forgot-email" className="text-slate-200">Correo Electrónico</Label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="tu@email.com"
              value={correoRecuperacion}
              onChange={(e) => setCorreoRecuperacion(e.target.value)}
              className="border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMostrarModalRecuperar(false)}
              className="border-slate-600 text-slate-200 hover:bg-slate-800"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleForgotPassword}
              disabled={enviandoRecuperacion}
              className="bg-teal-600 hover:bg-teal-700"
            >
              {enviandoRecuperacion ? 'Enviando...' : 'Enviar enlace'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={mostrarModalReset}
        onOpenChange={(open) => {
          setMostrarModalReset(open);
          if (!open) {
            limpiarResetTokenUrl();
          }
        }}
      >
        <DialogContent className="border-slate-700 bg-slate-900 text-slate-100">
          <DialogHeader>
            <DialogTitle>Restablecer contraseña</DialogTitle>
            <DialogDescription className="text-slate-300">
              Define una nueva contraseña para tu cuenta.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="reset-password-nueva" className="text-slate-200">Nueva Contraseña</Label>
              <Input
                id="reset-password-nueva"
                type="password"
                placeholder="••••••••"
                value={resetPasswordNueva}
                onChange={(e) => setResetPasswordNueva(e.target.value)}
                className="border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-password-confirmar" className="text-slate-200">Confirmar Contraseña</Label>
              <Input
                id="reset-password-confirmar"
                type="password"
                placeholder="••••••••"
                value={resetPasswordConfirmar}
                onChange={(e) => setResetPasswordConfirmar(e.target.value)}
                className="border-slate-600 bg-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-teal-500 focus:ring-teal-500"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMostrarModalReset(false)}
              className="border-slate-600 text-slate-200 hover:bg-slate-800"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleResetPassword}
              disabled={enviandoReset}
              className="bg-teal-600 hover:bg-teal-700"
            >
              {enviandoReset ? 'Actualizando...' : 'Guardar nueva contraseña'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}