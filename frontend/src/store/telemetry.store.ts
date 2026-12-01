import { create } from 'zustand';

export interface TelemetryData {
  speed:            number | null;
  rpm:              number | null;
  engineTemp:       number | null;
  intakeTemp:       number | null;
  batteryVoltage:   number | null;
  engineLoad:       number | null;
  throttlePosition: number | null;
  mafFlow:          number | null;
  manifoldPressure: number | null;
  fuelInstant:      number | null;
  fuelAverage:      number | null;
  runtime:          number | null;
  checkEngine:      boolean;
  dtcCount:         number;
  latitude:         number | null;
  longitude:        number | null;
}

interface TelemetryState {
  current:       TelemetryData | null;
  history:       Array<TelemetryData & { timestamp: string }>;
  connected:     boolean;
  vehicleId:     string | null;
  lastUpdatedAt: Date | null;

  setVehicleId: (id: string) => void;
  update:       (data: TelemetryData, timestamp: string) => void;
  setConnected: (val: boolean) => void;
  clearHistory: () => void;
}

const MAX_HISTORY = 360; // 3 min at 500ms polling

export const useTelemetryStore = create<TelemetryState>((set) => ({
  current:       null,
  history:       [],
  connected:     false,
  vehicleId:     null,
  lastUpdatedAt: null,

  setVehicleId: (id) => set({ vehicleId: id }),

  update: (data, timestamp) =>
    set((state) => {
      const entry = { ...data, timestamp };
      const history = [...state.history, entry].slice(-MAX_HISTORY);
      return { current: data, history, lastUpdatedAt: new Date() };
    }),

  setConnected: (connected) => set({ connected }),
  clearHistory: () => set({ history: [] }),
}));
