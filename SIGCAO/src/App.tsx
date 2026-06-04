import { useState } from 'react';
import { SigcaoLogin, type LoginSuccessPayload } from './components/SigcaoLogin';
import { AsesorVentasDashboard } from './components/dashboards/AsesorVentasDashboard';
import { OptometristaDashboard } from './components/dashboards/OptometristaDashboard';
import { TecnicoBiseladoDashboard } from './components/dashboards/TecnicoBiseladoDashboard';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { LogOut } from 'lucide-react';

const TOKEN_KEY = 'sigcao_token';

function readStoredSession(): LoginSuccessPayload | null {
  try {
    const raw = localStorage.getItem('sigcao_session');
    if (!raw) return null;
    return JSON.parse(raw) as LoginSuccessPayload;
  } catch {
    return null;
  }
}

function App() {
  const [session, setSession] = useState<LoginSuccessPayload | null>(() => readStoredSession());
  const currentRole = session?.role ?? null;

  const handleLoginSuccess = (payload: LoginSuccessPayload) => {
    localStorage.setItem(TOKEN_KEY, payload.token);
    localStorage.setItem('sigcao_session', JSON.stringify(payload));
    setSession(payload);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('sigcao_session');
    setSession(null);
  };

  if (!session || !currentRole) {
    return <SigcaoLogin onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#e8edf5]">
      <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-2">
        <span className="text-xs text-[#4a5e7a] bg-white/90 px-3 py-1 rounded-lg shadow">
          {session.displayName}
        </span>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-lg hover:bg-[#f5f7fa] transition-colors text-[#4a5e7a] font-medium"
        >
          <LogOut className="w-5 h-5" />
          Cerrar sesión
        </button>
      </div>

      {currentRole === 'AsesorVentas' && (
        <AsesorVentasDashboard
          idAsesor={session.idSujeto ?? 5}
          displayName={session.displayName}
        />
      )}
      {currentRole === 'Optometrista' && <OptometristaDashboard />}
      {currentRole === 'TecnicoBiselado' && <TecnicoBiseladoDashboard />}
      {(currentRole === 'AdminA1' || currentRole === 'AdminA2') && (
        <AdminDashboard role={currentRole} />
      )}
    </div>
  );
}

export default App;
