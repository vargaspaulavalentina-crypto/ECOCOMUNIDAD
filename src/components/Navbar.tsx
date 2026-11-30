import React from 'react';
import { UserRole, UserProfile } from '../types';
import { Leaf, LogOut, Shield, User, Truck, Building2, Award, History, Database } from 'lucide-react';

interface NavbarProps {
  currentUser: UserProfile | null;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onNavigateHome: () => void;
  onOpenRoleSwitcher: () => void;
  onOpenHistorico?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenAuthModal,
  onLogout,
  onNavigateHome,
  onOpenRoleSwitcher,
  onOpenHistorico,
}) => {
  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'ciudadano':
        return 'Web Ciudadana';
      case 'recolector':
        return 'Web Recolector';
      case 'punto_acopio':
        return 'Web Centro Acopio';
      case 'marca_aliada':
        return 'Web Marca ESG';
      case 'admin':
        return 'Consola Admin';
      default:
        return 'Usuario';
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'ciudadano':
        return User;
      case 'recolector':
        return Truck;
      case 'punto_acopio':
        return Building2;
      case 'marca_aliada':
        return Award;
      case 'admin':
        return Shield;
      default:
        return User;
    }
  };

  const RoleIcon = currentUser ? getRoleIcon(currentUser.rol) : User;

  return (
    <header className="sticky top-0 z-40 bg-[#07150d]/95 backdrop-blur-md border-b border-emerald-500/20 text-white">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-20">
          {/* Brand Wordmark */}
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 text-lg sm:text-xl font-bold tracking-[0.05em] uppercase text-white whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#d7eb80] ring-2 ring-emerald-400/50" />
            <span>ECOCOMMUNITY</span>
          </button>

          {/* Right Action: Escanear Residuo, Histórico MySQL, plus user auth status */}
          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenHistorico && (
              <button
                onClick={onOpenHistorico}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors border border-emerald-400/25 cursor-pointer"
                title="Abrir Histórico interactivo sincronizado con MySQL en XAMPP"
              >
                <Database className="w-3.5 h-3.5 text-[#d7eb80]" />
                <span className="hidden sm:inline">Histórico BD</span>
              </button>
            )}

            {currentUser ? (
              <>
                {/* Active Role Portal Badge (Pill with quick switch) */}
                <button
                  onClick={onOpenRoleSwitcher}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-emerald-400/25 text-xs text-white transition-colors cursor-pointer"
                  title="Cambiar a otra web privada designada"
                >
                  <RoleIcon className="w-3.5 h-3.5 text-[#d7eb80]" />
                  <span className="hidden sm:inline font-semibold">{currentUser.nombre}:</span>
                  <span className="font-bold text-[#d7eb80]">{getRoleLabel(currentUser.rol)}</span>
                  <span className="text-[10px] text-white/60 underline">Cambiar</span>
                </button>

                {/* Primary Action Button */}
                <button
                  onClick={() => onNavigateHome()}
                  className="btn-pill-lime text-xs px-5 py-2.5 shadow-none whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Leaf className="w-3.5 h-3.5 text-[#14261c] mr-1.5" />
                  <span>Escanear Residuo</span>
                </button>

                {/* Logout Button */}
                <button
                  onClick={onLogout}
                  className="px-3.5 py-2 rounded-full border border-white/25 hover:bg-white/10 text-xs text-white whitespace-nowrap shrink-0 inline-flex items-center cursor-pointer transition-colors"
                  title="Cerrar Sesión"
                >
                  <LogOut className="w-3.5 h-3.5 sm:mr-1 text-[#d7eb80]" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            ) : (
              /* Unauthenticated user: botón "Iniciar Sesión" en la portada */
              <button
                onClick={onOpenAuthModal}
                className="btn-pill-lime text-xs sm:text-sm px-6 py-2.5 sm:py-3 shadow-none whitespace-nowrap shrink-0 font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Leaf className="w-4 h-4 text-[#14261c]" />
                <span>Iniciar Sesión</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
