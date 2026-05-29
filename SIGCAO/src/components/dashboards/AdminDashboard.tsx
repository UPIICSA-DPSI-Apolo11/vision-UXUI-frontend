import { UserRole } from '../../types';
import { TrendingUp, Users, Package, DollarSign, Crown, AlertCircle, Award, Settings } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface AdminDashboardProps {
  role: 'AdminA1' | 'AdminA2';
}

export function AdminDashboard({ role }: AdminDashboardProps) {
  const mockSalesData = [
    { label: 'Ventas Hoy', value: '$45,230', change: '+12%', icon: DollarSign, color: 'text-green-600' },
    { label: 'Ventas Mes', value: '$456,890', change: '+8%', icon: TrendingUp, color: 'text-blue-600' },
    { label: 'Pacientes Hoy', value: '28', change: '+5', icon: Users, color: 'text-purple-600' },
    { label: 'Órdenes Activas', value: '15', change: '-3', icon: Package, color: 'text-orange-600' },
  ];

  const topSellers = [
    { name: 'Laura Rebeca', sales: '$23,450', orders: 45, medal: '🥇' },
    { name: 'Rogelio García', sales: '$19,200', orders: 38, medal: '🥈' },
    { name: 'Luis Alberto', sales: '$15,800', orders: 32, medal: '🥉' },
  ];

  const topProducts = [
    { name: 'Armazones', units: 78, revenue: '$45,600' },
    { name: 'Micas antirreflejantes', units: 65, revenue: '$38,200' },
    { name: 'Lentes de contacto', units: 42, revenue: '$28,900' },
  ];

  const stockAlerts = [
    { product: 'Micas 1.75', current: 3, min: 5, status: 'LOW' },
    { product: 'Armazones talle M', current: 0, min: 3, status: 'CRITICAL' },
  ];

  const teamMembers = [
    { name: 'Dr. Martínez', role: 'Optometrista', patients: 145, status: 'ACTIVO' },
    { name: 'Dra. De la Cruz', role: 'Optometrista', patients: 132, status: 'ACTIVO' },
    { name: 'Ernesto Zuriel', role: 'Técnico Taller', orders: 89, status: 'ACTIVO' },
  ];

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-[#0a1f5c]">Dashboard Ejecutivo</h1>
              {role === 'AdminA1' && <Badge><Crown className="w-3 h-3 mr-1" /> A1 - Dueño</Badge>}
              {role === 'AdminA2' && <Badge>A2 - Gerente</Badge>}
            </div>
            <p className="text-[#7a8ba6] mt-1">Vista general del sistema</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">Ver Reportes</Button>
            {role === 'AdminA1' && (
              <Button>
                <Settings className="w-5 h-5 mr-2" />
                Configuración
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {mockSalesData.map((stat) => (
            <Card key={stat.label} className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="text-[#7a8ba6] text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#0a1f5c] mt-2">{stat.value}</p>
                </div>
                <stat.icon className={`w-10 h-10 ${stat.color}`} />
              </div>
              <Badge variant={stat.change.startsWith('+') ? 'success' : 'warning'}>{stat.change}</Badge>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Top Asesores de Ventas</h2>
              <Award className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-3">
              {topSellers.map((seller) => (
                <div key={seller.name} className="p-4 bg-white rounded-xl border border-[#dce5f0] flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{seller.medal}</span>
                    <div>
                      <p className="font-semibold text-[#1a2e50]">{seller.name}</p>
                      <p className="text-sm text-[#7a8ba6]">{seller.orders} ventas</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-green-600">{seller.sales}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Productos Top</h2>
              <Package className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.name} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-[#1a2e50] text-sm">{product.name}</p>
                    <Badge>{index + 1}</Badge>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#7a8ba6]">{product.units} unidades</span>
                    <span className="text-green-600 font-semibold">{product.revenue}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Alertas de Inventario</h2>
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <div className="space-y-3">
              {stockAlerts.map((alert) => (
                <div
                  key={alert.product}
                  className={`p-4 rounded-xl border-2 ${
                    alert.status === 'CRITICAL' ? 'bg-red-50 border-red-300' : 'bg-yellow-50 border-yellow-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-[#1a2e50]">{alert.product}</p>
                    <Badge variant={alert.status === 'CRITICAL' ? 'danger' : 'warning'}>
                      {alert.status === 'CRITICAL' ? 'CRÍTICO' : 'BAJO'}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#7a8ba6]">
                    Stock actual: <span className="font-semibold">{alert.current}</span> | Mínimo: {alert.min}
                  </p>
                </div>
              ))}
            </div>
            <Button fullWidth variant="outline" className="mt-4">
              <Package className="w-5 h-5 mr-2" />
              Gestionar Inventario
            </Button>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Equipo de Trabajo</h2>
              <Users className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-3 mb-4">
              {teamMembers.map((member) => (
                <div key={member.name} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#1a2e50]">{member.name}</p>
                      <p className="text-sm text-[#7a8ba6]">{member.role}</p>
                      <p className="text-xs text-[#8da0ba] mt-1">
                        {'patients' in member ? `${member.patients} pacientes` : `${member.orders} órdenes`}
                      </p>
                    </div>
                    <Badge variant="success">{member.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button fullWidth>
              <Users className="w-5 h-5 mr-2" />
              Gestionar Usuarios
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
