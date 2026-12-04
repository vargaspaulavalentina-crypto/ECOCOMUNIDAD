import React, { useState } from 'react';
import { UserRole, UserProfile } from '../types';
import { X, Lock, Mail, User, Shield, Truck, Building2, Award, Check, Sparkles, Eye, EyeOff, Leaf, ArrowLeft } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  asPage?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  asPage = false,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('ciudadano');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  if (!isOpen) return null;

  const handleQuickPresetLogin = async (role: UserRole) => {
    setError(null);
    setLoading(true);
    const demoEmails: Record<UserRole, string> = {
      ciudadano: 'carlos.mendoza@ecocommunity.org',
      recolector: 'hernan.recolector@rutalimpia.co',
      punto_acopio: 'beatriz.acopio@centroverde.org',
      marca_aliada: 'laura.aliados@greenroast.com',
      admin: 'admin@ecocommunity.org',
    };

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: demoEmails[role],
          password: 'EcoCommunity2026*',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error iniciando sesión en el servidor.');
        return;
      }
      localStorage.setItem('ecocommunity_jwt', data.token);
      onLoginSuccess({
        id: data.user.id_usuario,
        nombre: data.user.nombre,
        email: data.user.email,
        rol: data.user.rol,
        entidad: data.user.entidad || 'Comunidad EcoCommunity',
        avatar_url: data.user.avatar_url,
      });
      onClose();
    } catch {
      setError('No se pudo conectar con el servidor Python/Flask.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === 'register' && !name.trim()) {
      setError('Por favor ingresa tu nombre completo.');
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = tab === 'register' ? '/api/auth/register' : '/api/auth/login';
      const bodyPayload =
        tab === 'register'
          ? {
              nombre: name.trim(),
              email: email.trim(),
              password,
              rol: selectedRole,
              entidad: selectedRole === 'ciudadano' ? 'Reciclador Ciudadano' : 'Organización Registrada',
            }
          : {
              email: email.trim(),
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error de autenticación.');
        return;
      }

      localStorage.setItem('ecocommunity_jwt', data.token);
      onLoginSuccess({
        id: data.user.id_usuario,
        nombre: data.user.nombre,
        email: data.user.email,
        rol: data.user.rol,
        entidad: data.user.entidad || 'Comunidad EcoCommunity',
        avatar_url: data.user.avatar_url,
      });
      onClose();
    } catch {
      setError('No se pudo conectar con el servidor Python/Flask.');
    } finally {
      setLoading(false);
    }
  };

  const rolesCatalog: { id: UserRole; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
      id: 'ciudadano',
      label: 'Ciudadano / Doméstico',
      desc: 'Escanear con IA, geofence ≤ 20m, billetera y canje de cupones.',
      icon: User,
    },
    {
      id: 'recolector',
      label: 'Recolector Urbano',
      desc: 'Rutas de recogida, pesaje de lotes y escaneo de transferencias.',
      icon: Truck,
    },
    {
      id: 'punto_acopio',
      label: 'Centro de Acopio',
      desc: 'Terminal de pesaje con báscula, capacidad de silos y manifiestos.',
      icon: Building2,
    },
    {
      id: 'marca_aliada',
      label: 'Marca Aliada ESG',
      desc: 'Métricas de REP, metas de neutralidad de empaques y cupones.',
      icon: Award,
    },
    {
      id: 'admin',
      label: 'Super Administrador',
      desc: 'Auditoría antifraude, gobernanza y tarifas por kg.',
      icon: Shield,
    },
  ];

  if (asPage) {
    return (
      <div className="flex-1 w-full h-screen min-h-[640px] grid grid-cols-1 lg:grid-cols-[60%_40%] bg-[#ffffff] overflow-hidden">
        {/* Columna Izquierda (60%): Fotografía .webp de alta calidad con filtro cálido */}
        <div className="hidden lg:block relative overflow-hidden bg-[#1f160b]">
          <img
            src="/images/login_recycling_plant.webp"
            alt="Planta de clasificación y reciclaje EcoCommunity"
            className="absolute inset-0 w-full h-full object-cover object-center"
            style={{ filter: 'brightness(1.06) contrast(1.04) saturate(1.18) sepia(0.14)' }}
          />
          {/* Filtro cálido luminoso para transmitir energía y optimismo */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#3b2208]/60 via-[#f59e0b]/12 to-[#fde68a]/15 pointer-events-none" />
          <div className="absolute bottom-10 left-10 right-10 text-white space-y-3">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#241608]/80 border border-amber-300/40 text-xs font-mono text-[#fef08a] uppercase tracking-wider shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-[#d7eb80]" />
              Trazabilidad ESG & Geofencing
            </span>
            <p className="text-2xl font-bold text-white drop-shadow-md max-w-xl leading-snug">
              Conectamos ciudadanos, recicladores y centros de acopio en una red verificable.
            </p>
          </div>
        </div>

        {/* Columna Derecha (40%): Panel de Acceso limpio y accesible */}
        <div className="flex flex-col justify-between px-6 sm:px-8 xl:px-10 py-6 bg-[#ffffff] text-[#14261c] overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#334155] hover:text-[#0c2b1e] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Volver</span>
            </button>
            <div className="inline-flex rounded-full bg-[#f3f7f2] p-1 border border-[#c5d6c3]">
              <button
                type="button"
                onClick={() => { setTab('login'); setError(null); }}
                className={`px-3.5 py-1.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                  tab === 'login' ? 'bg-[#0c2b1e] text-white shadow-sm' : 'text-[#334155]'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => { setTab('register'); setError(null); }}
                className={`px-3.5 py-1.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                  tab === 'register' ? 'bg-[#0c2b1e] text-white shadow-sm' : 'text-[#334155]'
                }`}
              >
                Crear Cuenta
              </button>
            </div>
          </div>

          <div className="w-full max-w-md mx-auto my-auto py-4 space-y-5">
            {/* Logo institucional alineado a la izquierda */}
            <div className="flex flex-col items-start text-left space-y-1">
              <div className="inline-flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#eaf2e8] border border-[#c5d6c3] flex items-center justify-center shrink-0">
                  <Leaf className="w-6 h-6 text-[#2d8c3a]" />
                </div>
                <span className="text-3xl font-extrabold tracking-tight text-[#14261c] leading-none">
                  eco<span className="text-[#2d8c3a]">community</span>
                </span>
              </div>
              <span className="text-sm font-semibold text-[#4b6355] tracking-wide">
                sostenibilidad ambiental
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-sm font-bold text-[#1e6b3a] block">
                {tab === 'login' ? 'Acceso a la Plataforma' : 'Registro de Nuevo Usuario'}
              </span>
              <h2 className="text-3xl font-extrabold text-[#0c2b1e] tracking-tight leading-tight">
                {tab === 'login' ? 'Bienvenido a EcoCommunity' : 'Crea tu cuenta'}
              </h2>
              <p className="text-base text-[#4b5563] leading-relaxed">
                {tab === 'login'
                  ? 'Ingresa tu correo electrónico y contraseña para continuar.'
                  : 'Completa tus datos para comenzar a reciclar y ganar Ecocoins.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nombre completo"
                    className="w-full px-4 py-3.5 rounded-xl bg-[#ffffff] border-2 border-[#cbd5e1] text-base text-[#14261c] placeholder-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2d8c3a]/40 focus:border-[#2d8c3a]"
                  />
                </div>
              )}

              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="w-full px-4 py-3.5 rounded-xl bg-[#ffffff] border-2 border-[#cbd5e1] text-base text-[#14261c] placeholder-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2d8c3a]/40 focus:border-[#2d8c3a]"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  className="w-full px-4 pr-12 py-3.5 rounded-xl bg-[#ffffff] border-2 border-[#cbd5e1] text-base text-[#14261c] placeholder-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2d8c3a]/40 focus:border-[#2d8c3a]"
                />
                <button
                  type="button"
                  aria-label="Mostrar u ocultar contraseña"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#14261c] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {tab === 'register' && (
                <div>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#ffffff] border-2 border-[#cbd5e1] text-base text-[#14261c] focus:outline-none focus:ring-2 focus:ring-[#2d8c3a]/40"
                  >
                    {rolesCatalog.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#334155] pt-0.5">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none font-medium">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-5 h-5 rounded border-[#94a3b8] accent-[#0c2b1e] cursor-pointer"
                  />
                  <span>Recordarme</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setTab(tab === 'login' ? 'register' : 'login');
                    setError(null);
                  }}
                  className="text-sm font-bold text-[#1e6b3a] hover:underline cursor-pointer"
                >
                  {tab === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border-2 border-red-200 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-[#0c2b1e] hover:bg-[#14422f] text-white text-lg font-bold transition-all shadow-md cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? 'Conectando con MySQL...'
                  : tab === 'login'
                  ? 'Iniciar sesión'
                  : 'Crear cuenta'}
              </button>
            </form>

            {/* Acceso rápido accesible 1-clic */}
            <div className="pt-4 border-t border-[#e5ebe3] space-y-2.5">
              <span className="text-xs font-bold text-[#4b5563] uppercase tracking-wider block text-center">
                Acceso rápido por rol (1 clic)
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  { id: 'ciudadano' as UserRole, label: 'Ciudadano' },
                  { id: 'recolector' as UserRole, label: 'Recolector' },
                  { id: 'punto_acopio' as UserRole, label: 'Centro Acopio' },
                  { id: 'marca_aliada' as UserRole, label: 'Marca ESG' },
                  { id: 'admin' as UserRole, label: 'Admin' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickPresetLogin(r.id)}
                    className="px-3.5 py-2 rounded-full bg-[#f3f7f2] hover:bg-[#d7eb80] border border-[#b5ccb3] text-sm font-bold text-[#14261c] transition-colors cursor-pointer"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center text-xs font-medium text-[#64748b] pt-2">
            Copyright © 2026 EcoCommunity · V2.0
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#ffffff] rounded-[20px] overflow-hidden text-[#333333] border border-[#f0f0eb] shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-[#f0f0eb] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d7eb80] ring-2 ring-[#333333]" />
            <h3 className="text-xl font-bold text-[#333333]">Acceso a EcoCommunity</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#6c6c6c] hover:text-[#333333] hover:bg-[#f8f8f6] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers: Iniciar Sesión vs Registrarse */}
        <div className="p-4 pt-3 pb-0 bg-[#f8f8f6]">
          <div className="flex rounded-full bg-[#f0f0eb] p-1">
            <button
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all ${
                tab === 'login' ? 'bg-[#333333] text-[#ffffff] shadow-sm' : 'text-[#6c6c6c] hover:text-[#333333]'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all ${
                tab === 'register' ? 'bg-[#333333] text-[#ffffff] shadow-sm' : 'text-[#6c6c6c] hover:text-[#333333]'
              }`}
            >
              Crear Cuenta (Registro)
            </button>
          </div>
        </div>

        {/* Form Body with Scroll */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Quick Preset Buttons for Instant Testing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6c6c6c]">
                ACCESO RÁPIDO POR ROL (1-CLIC):
              </span>
              {loading && (
                <span className="text-[11px] text-[#2d8c3a] font-semibold">Conectando...</span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickPresetLogin('ciudadano')}
                className="p-2.5 rounded-[14px] bg-[#f8f8f6] hover:bg-[#d7eb80] border border-[#bebeb9]/30 text-left transition-colors flex items-center gap-2 group"
              >
                <User className="w-4 h-4 text-[#333333] shrink-0" />
                <span className="text-xs font-semibold text-[#333333] truncate">Ciudadano</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickPresetLogin('recolector')}
                className="p-2.5 rounded-[14px] bg-[#f8f8f6] hover:bg-[#d7eb80] border border-[#bebeb9]/30 text-left transition-colors flex items-center gap-2 group"
              >
                <Truck className="w-4 h-4 text-[#333333] shrink-0" />
                <span className="text-xs font-semibold text-[#333333] truncate">Recolector</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickPresetLogin('punto_acopio')}
                className="p-2.5 rounded-[14px] bg-[#f8f8f6] hover:bg-[#d7eb80] border border-[#bebeb9]/30 text-left transition-colors flex items-center gap-2 group"
              >
                <Building2 className="w-4 h-4 text-[#333333] shrink-0" />
                <span className="text-xs font-semibold text-[#333333] truncate">Centro Acopio</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickPresetLogin('marca_aliada')}
                className="p-2.5 rounded-[14px] bg-[#f8f8f6] hover:bg-[#d7eb80] border border-[#bebeb9]/30 text-left transition-colors flex items-center gap-2 group"
              >
                <Award className="w-4 h-4 text-[#333333] shrink-0" />
                <span className="text-xs font-semibold text-[#333333] truncate">Marca ESG</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickPresetLogin('admin')}
                className="p-2.5 rounded-[14px] bg-[#f8f8f6] hover:bg-[#d7eb80] border border-[#bebeb9]/30 text-left transition-colors flex items-center gap-2 group sm:col-span-2"
              >
                <Shield className="w-4 h-4 text-[#333333] shrink-0" />
                <span className="text-xs font-semibold text-[#333333] truncate">Super Administrador</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#f0f0eb]" />
            <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-[#6c6c6c] font-semibold">
              o ingresa tus credenciales
            </span>
            <div className="flex-grow border-t border-[#f0f0eb]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="text-xs font-bold text-[#333333] block mb-1">Nombre Completo</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6c6c6c]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Paula Valentina Vargas"
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#f8f8f6] border border-[#f0f0eb] text-sm text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#d7eb80]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#333333] block mb-1">Correo Electrónico</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6c6c6c]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.correo@ejemplo.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#f8f8f6] border border-[#f0f0eb] text-sm text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#d7eb80]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#333333] block mb-1">Contraseña</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6c6c6c]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#f8f8f6] border border-[#f0f0eb] text-sm text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#d7eb80]"
                />
              </div>
            </div>

            {/* Role Selection when Registering or Selecting Target Role */}
            <div>
              <label className="text-xs font-bold text-[#333333] block mb-1.5">
                {tab === 'register' ? 'Selecciona tu Rol Designado:' : 'Entrar al Portal Privado de:'}
              </label>
              <div className="space-y-1.5">
                {rolesCatalog.map((r) => {
                  const Icon = r.icon;
                  const isSelected = selectedRole === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRole(r.id)}
                      className={`p-3 rounded-[16px] border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#d7eb80]/30 border-[#d7eb80]'
                          : 'bg-[#f8f8f6] hover:bg-[#f0f0eb] border-[#f0f0eb]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-[#333333] text-[#d7eb80]' : 'bg-[#ffffff] text-[#333333]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#333333] block truncate">{r.label}</span>
                          <span className="text-[11px] text-[#6c6c6c] block truncate">{r.desc}</span>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-[#333333] border-[#333333]' : 'border-[#bebeb9]'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 text-[#d7eb80] stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-[14px] bg-red-50 border border-red-200 text-xs text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full btn-pill-lime py-3.5 text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#333333]" />
              <span>
                {tab === 'login' ? 'Entrar a mi Web Privada' : 'Crear Cuenta y Abrir Portal'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
