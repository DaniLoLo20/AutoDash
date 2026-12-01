import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Maintenance' };

export default function MaintenancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Maintenance</h1>
        <p className="text-sm text-muted-foreground">Service records and reminders</p>
      </div>
      <div className="bg-surface-card border border-surface-border rounded-xl p-8 text-center">
        <p className="text-muted-foreground">Maintenance module coming in V1</p>
      </div>
    </div>
  );
}
