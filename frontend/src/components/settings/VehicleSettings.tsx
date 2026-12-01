'use client';

import { useState, useEffect } from 'react';
import { useVehicles } from '@/hooks/useVehicles';
import { apiClient }   from '@/services/api.client';
import {
  Card, CardHeader, Field, Input, Select,
  SaveButton, SectionDivider, InfoRow,
} from './ui';

const FUEL_TYPES = [
  { value: 'GASOLINE', label: 'Gasoline' },
  { value: 'DIESEL',   label: 'Diesel'   },
  { value: 'HYBRID',   label: 'Hybrid'   },
  { value: 'ELECTRIC', label: 'Electric' },
  { value: 'LPG',      label: 'LPG'      },
  { value: 'CNG',      label: 'CNG'      },
];

const MODELS_3D = [
  { value: 'sedan',     label: '🚗 Sedan'       },
  { value: 'hatchback', label: '🚗 Hatchback'    },
  { value: 'suv',       label: '🚙 SUV'          },
  { value: 'pickup',    label: '🛻 Pickup Truck' },
  { value: 'sports',    label: '🏎️  Sports Car'  },
];

export function VehicleSettings() {
  const { data: vehicles, refetch } = useVehicles();
  const vehicle = vehicles?.[0];

  const [alias,       setAlias]       = useState('');
  const [make,        setMake]        = useState('');
  const [model,       setModel]       = useState('');
  const [year,        setYear]        = useState('');
  const [vin,         setVin]         = useState('');
  const [plate,       setPlate]       = useState('');
  const [color,       setColor]       = useState('#1a2235');
  const [engineSize,  setEngineSize]  = useState('');
  const [engineCode,  setEngineCode]  = useState('');
  const [fuelType,    setFuelType]    = useState('GASOLINE');
  const [transmission,setTransmission]= useState('');
  const [drivetrain,  setDrivetrain]  = useState('');
  const [model3d,     setModel3d]     = useState('sedan');
  const [odometer,    setOdometer]    = useState('');
  const [loading,     setLoading]     = useState(false);
  const [saved,       setSaved]       = useState(false);

  useEffect(() => {
    if (!vehicle) return;
    setAlias(vehicle.alias || '');
    setMake(vehicle.make || '');
    setModel(vehicle.model || '');
    setYear(String(vehicle.year || ''));
    setVin(vehicle.vin || '');
    setPlate(vehicle.licensePlate || '');
    setColor((vehicle as any).color || '#1a2235');
    setEngineSize(String((vehicle as any).engineSize || ''));
    setEngineCode((vehicle as any).engineCode || '');
    setFuelType((vehicle as any).fuelType || 'GASOLINE');
    setTransmission((vehicle as any).transmission || '');
    setDrivetrain((vehicle as any).drivetrain || '');
    setModel3d(vehicle.model3dType || 'sedan');
    setOdometer(String(vehicle.odometerKm || ''));
  }, [vehicle]);

  const handleSave = async () => {
    if (!vehicle) return;
    setLoading(true);
    try {
      await apiClient.patch(`/vehicles/${vehicle.id}`, {
        alias,
        make,
        model,
        year:         parseInt(year),
        vin:          vin || undefined,
        licensePlate: plate || undefined,
        color,
        engineSize:   engineSize ? parseFloat(engineSize) : undefined,
        engineCode:   engineCode || undefined,
        fuelType,
        transmission: transmission || undefined,
        drivetrain:   drivetrain   || undefined,
        model3dType:  model3d,
        odometerKm:   odometer ? parseFloat(odometer) : undefined,
      });
      await refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!vehicle) {
    return (
      <Card>
        <div className="text-center py-8" style={{ color: '#6b7280' }}>
          No vehicle found. Add one first.
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">

      {/* Identity */}
      <Card>
        <CardHeader title="Vehicle Identity" subtitle="Name and registration details" />
        <div className="space-y-4">
          <Field label="Alias / Nickname" required hint="How this vehicle appears in the dashboard">
            <Input value={alias} onChange={setAlias} placeholder="My BMW" />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Make" required>
              <Input value={make} onChange={setMake} placeholder="BMW" />
            </Field>
            <Field label="Model" required>
              <Input value={model} onChange={setModel} placeholder="320i" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Year" required>
              <Input value={year} onChange={setYear} type="number" placeholder="2019" min={1900} max={2030} />
            </Field>
            <Field label="Color">
              <div className="flex items-center gap-3">
                <input
                  type="color" value={color}
                  onChange={e => setColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0.5"
                  style={{ backgroundColor: '#0a0e1a', border: '1px solid #1e2d3d' }}
                />
                <Input value={color} onChange={setColor} placeholder="#1a2235" />
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="VIN" hint="17-character Vehicle Identification Number">
              <Input value={vin} onChange={setVin} placeholder="WBA..." />
            </Field>
            <Field label="License Plate">
              <Input value={plate} onChange={setPlate} placeholder="ABC-1234" />
            </Field>
          </div>

          <Field label="Odometer" hint="Current reading in km">
            <Input value={odometer} onChange={setOdometer} type="number" placeholder="42350" min={0} />
          </Field>
        </div>
      </Card>

      {/* Engine */}
      <Card>
        <CardHeader title="Engine & Drivetrain" />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Engine Size (L)">
              <Input value={engineSize} onChange={setEngineSize} type="number" placeholder="2.0" step={0.1} />
            </Field>
            <Field label="Engine Code">
              <Input value={engineCode} onChange={setEngineCode} placeholder="B48B20" />
            </Field>
          </div>

          <Field label="Fuel Type" required>
            <Select value={fuelType} onChange={setFuelType} options={FUEL_TYPES} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Transmission">
              <Input value={transmission} onChange={setTransmission} placeholder="Automatic" />
            </Field>
            <Field label="Drivetrain">
              <Input value={drivetrain} onChange={setDrivetrain} placeholder="RWD" />
            </Field>
          </div>
        </div>
      </Card>

      {/* 3D Model */}
      <Card>
        <CardHeader title="3D Model" subtitle="Chooses the shape shown in Digital Twin and Cockpit" />
        <div className="space-y-4">
          <Field label="Vehicle Shape">
            <Select value={model3d} onChange={setModel3d} options={MODELS_3D} />
          </Field>
          <div className="grid grid-cols-5 gap-2">
            {MODELS_3D.map(m => (
              <button key={m.value}
                onClick={() => setModel3d(m.value)}
                className="p-3 rounded-xl text-center transition-all"
                style={{
                  backgroundColor: model3d === m.value ? 'rgba(0,212,255,0.1)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${model3d === m.value ? 'rgba(0,212,255,0.3)' : '#1e2d3d'}`,
                }}>
                <div className="text-2xl mb-1">{m.label.split(' ')[0]}</div>
                <div className="text-xs" style={{ color: model3d === m.value ? '#00d4ff' : '#6b7280' }}>
                  {m.label.split(' ').slice(1).join(' ')}
                </div>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* System info (read-only) */}
      <Card>
        <CardHeader title="System Info" subtitle="Read-only identifiers" />
        <InfoRow label="Vehicle ID" value={vehicle.id} />
        <InfoRow label="Created"    value={new Date((vehicle as any).createdAt).toLocaleDateString()} />
        <InfoRow label="Last seen"  value={vehicle.isConnected ? 'Connected now' : 'Offline'} />
      </Card>

      <div className="flex justify-end">
        <SaveButton onClick={handleSave} loading={loading} saved={saved} />
      </div>
    </div>
  );
}
