/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, ClassificationResult, Entrega, PuntoLimpio, UserWalletData } from './types';
import { Navbar } from './components/Navbar';
import { BottomTabBar } from './components/BottomTabBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { HeroThreeJS } from './components/HeroThreeJS';
import { DashboardView } from './components/DashboardView';
import { DigitalReceiptModal } from './components/DigitalReceiptModal';
import { RoleSwitcherModal } from './components/RoleSwitcherModal';
import { AuthModal } from './components/AuthModal';
import { HistoricoModal } from './components/HistoricoModal';
import { SiteLoadingSkeleton } from './components/SkeletonLoader';

// Dedicated Private Web Portals for each role
import { CitizenPrivateWeb } from './components/portals/CitizenPrivateWeb';
import { CollectorPrivateWeb } from './components/portals/CollectorPrivateWeb';
import { DropoffCenterPrivateWeb } from './components/portals/DropoffCenterPrivateWeb';
import { BrandPrivateWeb } from './components/portals/BrandPrivateWeb';
import { AdminPrivateWeb } from './components/portals/AdminPrivateWeb';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('ecocommunity_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [showLoginPage, setShowLoginPage] = useState(false);
  const [activePage, setActivePage] = useState<'inicio' | 'portal'>('inicio');
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [historicoModalOpen, setHistoricoModalOpen] = useState(false);
  const [walletData, setWalletData] = useState<UserWalletData | null>(null);
  const [recentDeliveries, setRecentDeliveries] = useState<Entrega[]>([]);
  const [scannedMaterial, setScannedMaterial] = useState<ClassificationResult | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Digital Receipt Modal
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Entrega | null>(null);
  const [activePunto, setActivePunto] = useState<PuntoLimpio | null>(null);

  // Offline Mode & Local Queue
  const [isOffline, setIsOffline] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('ecocommunity_offline_queue');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const initData = async () => {
      try {
        const token = localStorage.getItem('ecocommunity_jwt');
        if (token) {
          const meRes = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (meRes.ok) {
            const meData = await meRes.json();
            if (meData.user) {
              const restoredUser: UserProfile = {
                id: meData.user.id_usuario,
                nombre: meData.user.nombre,
                email: meData.user.email,
                rol: meData.user.rol,
                entidad: meData.user.entidad || 'Comunidad EcoCommunity',
                avatar_url: meData.user.avatar_url,
              };
              setCurrentUser(restoredUser);
              localStorage.setItem('ecocommunity_auth_user', JSON.stringify(restoredUser));
            }
          } else {
            localStorage.removeItem('ecocommunity_jwt');
            localStorage.removeItem('ecocommunity_auth_user');
            setCurrentUser(null);
          }
        }
        await Promise.all([fetchWallet(), new Promise((res) => setTimeout(res, 500))]);
      } finally {
        setIsInitialLoading(false);
      }
    };
    initData();
  }, []);

  const fetchWallet = async () => {
    try {
      const token = localStorage.getItem('ecocommunity_jwt');
      if (token) {
        const res = await fetch('/api/user/wallet', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data: UserWalletData = await res.json();
          setWalletData(data);
        }
      }
      const esgRes = await fetch('/api/esg/report');
      if (esgRes.ok) {
        const esgData = await esgRes.json();
        if (esgData.cadena_de_custodia) {
          const mapped: Entrega[] = esgData.cadena_de_custodia.map((item: any, idx: number) => ({
            id: 200 + idx,
            uuid: item.entrega_id,
            usuario_id: 1,
            punto_id: 1,
            material_nombre: item.material,
            categoria: item.material.includes('PET')
              ? 'Plástico PET'
              : item.material.includes('Cartón')
              ? 'Cartón y Papel'
              : item.material.includes('Lata')
              ? 'Aluminio / Latas'
              : 'Vidrio',
            peso_kg: parseFloat(item.peso) || 0.15,
            puntos_otorgados: 30,
            co2_ahorrado_kg: 0.27,
            estado: 'confirmada',
            latitud_registro: 40.4153,
            longitud_registro: -3.7073,
            distancia_metros: 6,
            qr_hash: 'ECO-BIN-PLAZA-CENTRAL-01',
            fecha_entrega: item.fecha,
            cadena_custodia_paso: item.estado_actual,
            recibo_digital_hash: item.hash_verificacion,
          }));
          setRecentDeliveries(mapped);
        }
      }
    } catch (err) {
      console.warn('Backend loading, offline or fallback active:', err);
    }
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('ecocommunity_auth_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
    fetchWallet();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setWalletData(null);
    try {
      localStorage.removeItem('ecocommunity_auth_user');
      localStorage.removeItem('ecocommunity_jwt');
    } catch (e) {
      console.error(e);
    }
  };

  const handleSwitchRole = (newRole: UserRole) => {
    if (!currentUser) return;
    const updatedUser: UserProfile = {
      ...currentUser,
      rol: newRole,
      entidad:
        newRole === 'ciudadano'
          ? 'Reciclador Ciudadano'
          : newRole === 'recolector'
          ? 'Cooperativa Recicladores Urbanos'
          : newRole === 'punto_acopio'
          ? 'Centro de Acopio & Molienda Sur'
          : newRole === 'marca_aliada'
          ? 'GreenRoast Coffee Sostenible'
          : 'Consorcio Municipal Ambiental',
    };
    setCurrentUser(updatedUser);
    try {
      localStorage.setItem('ecocommunity_auth_user', JSON.stringify(updatedUser));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeliveryComplete = (entrega: Entrega, punto: PuntoLimpio) => {
    setActiveReceipt(entrega);
    setActivePunto(punto);
    setReceiptModalOpen(true);
    setRecentDeliveries((prev) => [entrega, ...prev]);
    setScannedMaterial(null);
    fetchWallet();
  };

  const handleQueueOfflineDelivery = (payload: any) => {
    const updated = [...offlineQueue, { ...payload, timestamp: Date.now() }];
    setOfflineQueue(updated);
    try {
      localStorage.setItem('ecocommunity_offline_queue', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSyncPending = async () => {
    if (offlineQueue.length === 0 || isOffline) return;
    setIsSyncing(true);
    try {
      const token = localStorage.getItem('ecocommunity_jwt');
      for (const item of offlineQueue) {
        await fetch('/api/entregas/validate-and-deposit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(item),
        });
      }
      setOfflineQueue([]);
      localStorage.removeItem('ecocommunity_offline_queue');
      fetchWallet();
      alert('¡Todas las entregas guardadas localmente se han sincronizado con éxito!');
    } catch (err) {
      console.error('Error syncing offline queue:', err);
      alert('Hubo un problema al sincronizar. Se mantendrán los registros locales para reintentar.');
    } finally {
      setIsSyncing(false);
    }
  };

  // Called when user clicks "Iniciar Sesión" or "Escanear Residuo"
  const handleScanActionClick = () => {
    if (!currentUser) {
      setShowLoginPage(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActivePage('portal');
      if (currentUser.rol !== 'ciudadano') {
        handleSwitchRole('ciudadano');
      }
    }
  };

  const isLoginView = !isInitialLoading && !currentUser && showLoginPage;

  return (
    <div className="min-h-screen bg-[#f3f7f2] text-[#14261c] flex flex-col font-sans selection:bg-[#d7eb80] selection:text-[#14261c]">
      {/* Offline simulation & synchronization bar (oculta en la pantalla de logeo) */}
      {!isLoginView && (
        <OfflineIndicator
          isOffline={isOffline}
          onToggleOffline={() => setIsOffline(!isOffline)}
          pendingSyncCount={offlineQueue.length}
          onSyncPending={handleSyncPending}
          isSyncing={isSyncing}
        />
      )}

      {/* Main Top Bar (oculta en la pantalla de logeo) */}
      {!isLoginView && (
        <Navbar
          currentUser={currentUser}
          onOpenAuthModal={() => handleScanActionClick()}
          onLogout={() => {
            handleLogout();
            setShowLoginPage(false);
            setActivePage('inicio');
          }}
          onNavigateHome={() => {
            if (!currentUser) {
              setShowLoginPage(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              setActivePage('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onOpenRoleSwitcher={() => setRoleModalOpen(true)}
          onOpenHistorico={() => setHistoricoModalOpen(true)}
        />
      )}

      {/* Main Content Area */}
      <main
        className={
          !currentUser && !isInitialLoading
            ? 'flex-1 w-full flex flex-col'
            : 'flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'
        }
      >
        {isInitialLoading ? (
          <SiteLoadingSkeleton />
        ) : !currentUser ? (
          showLoginPage ? (
            /* PÁGINA DE INICIO DE SESIÓN */
            <AuthModal
              isOpen={true}
              asPage={true}
              onClose={() => setShowLoginPage(false)}
              onLoginSuccess={(user) => {
                handleLoginSuccess(user);
                setShowLoginPage(false);
                setActivePage('inicio');
              }}
            />
          ) : (
            /* PÁGINA 1 (LANDING PAGE): PORTADA 3D + CICLO EN 4 PASOS, TRANSPARENCIA Y ENTREGAS RECIENTES */
            <>
              <HeroThreeJS
                onNavigate={() => handleScanActionClick()}
                onScanClick={handleScanActionClick}
                walletStats={{
                  kgTotal: walletData?.estadisticas_impacto.kg_reciclados ?? 1.43,
                  saldo: walletData?.saldo_ecocoins ?? 178,
                  co2Total: walletData?.estadisticas_impacto.co2_ahorrado_kg ?? 2.08,
                }}
              />
              <div
                className="w-full h-32 sm:h-44 -mt-1"
                style={{
                  backgroundColor: '#e5f1e3',
                  backgroundImage:
                    'radial-gradient(ellipse 95% 100% at 50% 0%, #06130c 0%, #0c2618 35%, rgba(25, 84, 54, 0.52) 65%, rgba(229, 241, 227, 0) 100%)',
                }}
              />
              <div className="w-full bg-gradient-to-b from-[#e5f1e3] via-[#eef6ec] to-[#f4f9f2] text-[#14261c]">
                <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
                  <DashboardView
                    hideHero={true}
                    darkTheme={false}
                    walletData={walletData}
                    recentDeliveries={recentDeliveries}
                    onNavigate={() => handleScanActionClick()}
                    onSelectReceipt={(entrega) => {
                      setActiveReceipt(entrega);
                      setActivePunto(null);
                      setReceiptModalOpen(true);
                    }}
                    onScanClick={handleScanActionClick}
                  />
                </div>
              </div>
            </>
          )
        ) : (
          /* PÁGINA 2 (CON SESIÓN): PÁGINA WEB COMPLETA + PORTAL PRIVADO POR ROL */
          <>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 bg-[#f8f8f6] border border-[#f0f0eb] rounded-full p-1.5 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => setActivePage('inicio')}
                className={`flex-1 py-2 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activePage === 'inicio'
                    ? 'bg-[#333333] text-[#d7eb80] shadow-sm'
                    : 'text-[#6c6c6c] hover:text-[#333333]'
                }`}
              >
                Inicio Web EcoCommunity
              </button>
              <button
                type="button"
                onClick={() => setActivePage('portal')}
                className={`flex-1 py-2 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activePage === 'portal'
                    ? 'bg-[#333333] text-[#d7eb80] shadow-sm'
                    : 'text-[#6c6c6c] hover:text-[#333333]'
                }`}
              >
                Mi Portal ({currentUser.rol.replace('_', ' ')})
              </button>
            </div>

            {activePage === 'inicio' ? (
              <DashboardView
                walletData={walletData}
                recentDeliveries={recentDeliveries}
                onNavigate={(_tab) => setActivePage('portal')}
                onSelectReceipt={(entrega) => {
                  setActiveReceipt(entrega);
                  setActivePunto(null);
                  setReceiptModalOpen(true);
                }}
                onScanClick={() => setActivePage('portal')}
              />
            ) : (
              <>
                {currentUser.rol === 'ciudadano' && (
                  <CitizenPrivateWeb
                    currentUser={currentUser}
                    walletData={walletData}
                    recentDeliveries={recentDeliveries}
                    scannedMaterial={scannedMaterial}
                    onClassificationSuccess={(res) => setScannedMaterial(res)}
                    onDeliveryComplete={handleDeliveryComplete}
                    isOffline={isOffline}
                    onQueueOfflineDelivery={handleQueueOfflineDelivery}
                    onRefreshWallet={fetchWallet}
                    onSelectReceipt={(entrega) => {
                      setActiveReceipt(entrega);
                      setActivePunto(null);
                      setReceiptModalOpen(true);
                    }}
                  />
                )}

                {currentUser.rol === 'recolector' && (
                  <CollectorPrivateWeb currentUser={currentUser} />
                )}

                {currentUser.rol === 'punto_acopio' && (
                  <DropoffCenterPrivateWeb currentUser={currentUser} />
                )}

                {currentUser.rol === 'marca_aliada' && (
                  <BrandPrivateWeb currentUser={currentUser} />
                )}

                {currentUser.rol === 'admin' && (
                  <AdminPrivateWeb currentUser={currentUser} />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Ecological Forest Footer (solo cuando ya inició sesión) */}
      {currentUser && (
      <footer className="border-t border-emerald-500/20 bg-[#07150d] py-10 mt-auto">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-white/70">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d7eb80] ring-2 ring-emerald-400/50" />
            <span className="font-bold tracking-wider text-white uppercase">ECOCOMMUNITY</span>
            <span>· Plataforma de Economía Circular con Roles Privados</span>
          </div>
          <div className="flex items-center gap-5">
            <span>Sesión activa: <strong className="text-[#d7eb80]">{currentUser.nombre}</strong> ({currentUser.rol})</span>
            <button
              onClick={() => setRoleModalOpen(true)}
              className="font-semibold text-[#d7eb80] hover:underline cursor-pointer"
            >
              Cambiar de Web Privada
            </button>
            <button
              onClick={handleLogout}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </footer>
      )}

      {/* Mobile Tab Bar */}
      <BottomTabBar
        currentUser={currentUser}
        currentTab="inicio"
        onTabChange={(_tab) => handleScanActionClick()}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      {/* Auth Modal: Iniciar Sesión / Registro con 1-click test presets */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Digital Receipt Modal */}
      <DigitalReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        entrega={activeReceipt}
        punto={activePunto}
        onGoToWallet={() => {
          setReceiptModalOpen(false);
          if (!currentUser) {
            setAuthModalOpen(true);
          }
        }}
      />

      {/* Interactive MySQL Historical & Chain of Custody Modal */}
      <HistoricoModal
        isOpen={historicoModalOpen}
        onClose={() => setHistoricoModalOpen(false)}
        onSelectReceipt={(entrega) => {
          setActiveReceipt(entrega);
          setActivePunto(null);
          setReceiptModalOpen(true);
        }}
      />

      {/* Role Switcher Modal to explore all designated private webs with same session */}
      <RoleSwitcherModal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        currentRole={currentUser?.rol ?? 'ciudadano'}
        onSelectRole={handleSwitchRole}
      />
    </div>
  );
}
