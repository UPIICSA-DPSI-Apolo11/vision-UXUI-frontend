import { UserRole } from '../types';
import { User, Crown, Stethoscope, ShoppingBag, Wrench } from 'lucide-react';
import { Card } from './ui/Card';

interface RoleSelectorProps {
  onSelectRole: (role: UserRole) => void;
}

export function RoleSelector({ onSelectRole }: RoleSelectorProps) {
  const roles: { role: UserRole; label: string; icon: React.ReactNode; color: string }[] = [
    { role: 'AdminA1', label: 'Administrador A1 - Jefe', icon: <Crown className="w-12 h-12" />, color: '#0a1f5c' },
    { role: 'AdminA2', label: 'Administrador A2 - Encargado', icon: <User className="w-12 h-12" />, color: '#1a3a8a' },
    { role: 'Optometrista', label: 'Optometrista', icon: <Stethoscope className="w-12 h-12" />, color: '#2952b3' },
    { role: 'AsesorVentas', label: 'Asesor de Ventas', icon: <ShoppingBag className="w-12 h-12" />, color: '#3b6fd4' },
    { role: 'TecnicoBiselado', label: 'Técnico Biselado', icon: <Wrench className="w-12 h-12" />, color: '#2952b3' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1f5c] via-[#1a3a8a] to-[#3b6fd4] flex items-center justify-center p-6">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">SIGCAO</h1>
          <p className="text-xl text-white/90 font-light">Sistema Integral de Gestión y Administración para el Sector Optométrico</p>
          <p className="text-md text-white/70 mt-2">Tu visión, nuestra misión</p>
        </div>

        <Card className="p-8">
          <h2 className="text-2xl font-semibold text-[#0a1f5c] mb-6 text-center">Selecciona tu rol para continuar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map(({ role, label, icon, color }) => (
              <button
                key={role}
                onClick={() => onSelectRole(role)}
                className="p-6 bg-white rounded-xl border-2 border-[#dce5f0] hover:border-[#2952b3] hover:shadow-lg transition-all duration-200 flex flex-col items-center gap-4 group"
              >
                <div style={{ color }} className="group-hover:scale-110 transition-transform">
                  {icon}
                </div>
                <span className="text-[#1a2e50] font-medium text-center">{label}</span>
              </button>
            ))}
          </div>
          <p className="text-center text-[#7a8ba6] text-sm mt-6">Acceso genérico para desarrollo</p>
        </Card>
      </div>
    </div>
  );
}
