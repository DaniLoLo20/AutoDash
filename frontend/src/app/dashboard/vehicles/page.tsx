import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Vehicles' };

export default function VehiclesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Vehicles</h1>
        <p className="text-sm text-muted-foreground">Manage your fleet</p>
      </div>
      <div className="bg-surface-card border border-surface-border rounded-xl p-8 text-center">
        <p className="text-muted-foreground">Vehicle management coming in V1</p>
      </div>
    </div>
  );
}
