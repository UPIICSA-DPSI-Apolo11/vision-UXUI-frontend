import type { UserRole } from '../types';

const MAP: Record<string, UserRole> = {
  AdminA1: 'AdminA1',
  AdminA2: 'AdminA2',
  Optometrista: 'Optometrista',
  AsesorVentas: 'AsesorVentas',
  TecnicoBiselado: 'TecnicoBiselado',
};

export function mapRolAplicacionToUserRole(rolAplicacion: string): UserRole {
  const key = rolAplicacion?.trim();
  const v = MAP[key];
  if (!v) {
    throw new Error(`Rol de aplicación no soportado: ${rolAplicacion}`);
  }
  return v;
}
