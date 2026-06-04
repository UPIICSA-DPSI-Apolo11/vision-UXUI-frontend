import { useState } from 'react';
import { User, Lock, Users, LogIn, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { mapRolAplicacionToUserRole } from '../auth/mapRolAplicacion';
import type { UserRole } from '../types';
import { API_LOGIN } from '../config/env';

const API_BASE = API_LOGIN;

export type LoginSuccessPayload = {
  token: string;
  role: UserRole;
  displayName: string;
  idSujeto?: number;
};

type Props = {
  onSuccess: (payload: LoginSuccessPayload) => void;
};

export function SigcaoLogin({ onSuccess }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    setError(null);
    if (!username.trim() || !password || !role) {
      setError('Completa usuario, contraseña y rol.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password, role }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = typeof body?.mensaje === 'string' ? body.mensaje : 'No se pudo iniciar sesión.';
        setError(msg);
        return;
      }
      const token = body.accessToken as string;
      const usuario = body.usuario as {
        nombreCompleto?: string;
        rolAplicacion?: string;
        idSujeto?: number;
        id?: number;
      };
      if (!token || !usuario?.rolAplicacion) {
        setError('Respuesta del servidor incompleta.');
        return;
      }
      const mappedRole = mapRolAplicacionToUserRole(usuario.rolAplicacion);
      const idSujeto = usuario.idSujeto ?? usuario.id;
      onSuccess({
        token,
        role: mappedRole,
        displayName: usuario.nombreCompleto ?? username.trim(),
        ...(idSujeto != null ? { idSujeto: Number(idSujeto) } : {}),
      });
    } catch {
      setError('No hay conexión con el backend (¿está en ' + API_BASE + '?).');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#e8edf5] flex items-center justify-center p-6">
      <div
        className="flex w-full max-w-[900px] min-h-[520px] rounded-[20px] overflow-hidden bg-white"
        style={{ boxShadow: '0 24px 80px rgba(10,31,92,0.18)' }}
      >
        <div
          className="hidden sm:flex flex-1 flex-col justify-between p-10 text-white relative overflow-hidden"
          style={{
            background: 'linear-gradient(160deg, #0a1f5c 0%, #1a3a8a 40%, #2952b3 100%)',
          }}
        >
          <div className="text-2xl font-bold tracking-wide">SIGCAO</div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-white/70 mb-2">Acceso</p>
            <h1 className="text-4xl font-bold leading-tight mb-3">Ingreso al sistema</h1>
            <p className="text-white/75 text-sm max-w-xs">
              Usa el mismo usuario que en la base SIGCAO. El rol debe coincidir con tu perfil laboral.
            </p>
          </div>
          <p className="text-xs text-white/50">API: {API_BASE}</p>
        </div>

        <div className="flex-1 max-w-md mx-auto w-full flex flex-col justify-center px-8 py-10">
          <h2 className="text-2xl font-bold text-[#0a1f5c] mb-1">Iniciar sesión</h2>
          <p className="text-sm text-[#7a8ba6] mb-6">Credenciales y rol</p>

          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <label className="block text-[11px] font-semibold uppercase text-[#4a5e7a] mb-1">Usuario</label>
          <div className="relative mb-4">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0ba]">
              <User size={16} />
            </span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#dce5f0] pl-10 pr-3 text-sm outline-none focus:border-[#2952b3]"
              placeholder="usuario.demo"
              autoComplete="username"
            />
          </div>

          <label className="block text-[11px] font-semibold uppercase text-[#4a5e7a] mb-1">Contraseña</label>
          <div className="relative mb-4">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0ba]">
              <Lock size={16} />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#dce5f0] pl-10 pr-10 text-sm outline-none focus:border-[#2952b3]"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8da0ba]"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <label className="block text-[11px] font-semibold uppercase text-[#4a5e7a] mb-1">Rol</label>
          <div className="relative mb-6">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0ba] pointer-events-none">
              <Users size={16} />
            </span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#dce5f0] pl-10 pr-8 text-sm outline-none appearance-none bg-white focus:border-[#2952b3]"
            >
              <option value="" disabled>
                Selecciona rol
              </option>
              <option value="adminA1">Administrador A1</option>
              <option value="adminA2">Administrador A2</option>
              <option value="optometrista">Optometrista</option>
              <option value="asesorVentas">Asesor de ventas</option>
              <option value="tecnicoBiselado">Técnico biselado</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8da0ba] pointer-events-none" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleLogin}
            className="w-full h-12 rounded-lg text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #1a3a8a 0%, #2952b3 100%)' }}
          >
            <LogIn size={18} />
            {loading ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
