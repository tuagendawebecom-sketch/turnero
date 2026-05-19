export type BookingService = {
  id: string;
  nombre: string;
  duracionMin: number;
  precio?: number;
  activo: boolean;
  orden: number;
};

export type BookingStaff = {
  id: string;
  nombre: string;
  rol?: string;
  branchIds: string[];
  activo: boolean;
  orden: number;
};

export type BookingBranch = {
  id: string;
  nombre: string;
  direccion?: string;
  activo: boolean;
  orden: number;
};

export type BookingHour = {
  id: string;
  hora: string;
};

export type BookingDay = {
  id: string;
  etiqueta: string;
  horarios: BookingHour[];
};
