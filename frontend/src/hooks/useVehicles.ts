'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api.client';

export function useVehicles() {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: async () => {
      const res = await apiClient.get('/vehicles');
      return res.data as Vehicle[];
    },
  });
}

export function useVehicle(id: string | null) {
  return useQuery({
    queryKey: ['vehicles', id],
    queryFn: async () => {
      const res = await apiClient.get(`/vehicles/${id}`);
      return res.data as Vehicle;
    },
    enabled: !!id,
  });
}

export interface Vehicle {
  id:           string;
  alias:        string;
  make:         string;
  model:        string;
  year:         number;
  vin?:         string;
  licensePlate?: string;
  color?:       string;
  fuelType:     string;
  model3dType:  string;
  isConnected:  boolean;
  odometerKm:   number;
  vehicleModel3D?: { slug: string; glbPath: string; hotspots: any[] };
}
