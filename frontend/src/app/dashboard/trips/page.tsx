import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Trips' };

export default function TripsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Trips</h1>
        <p className="text-sm text-muted-foreground">Trip history and statistics</p>
      </div>
      <div className="bg-surface-card border border-surface-border rounded-xl p-8 text-center">
        <p className="text-muted-foreground">Trip recording coming in V1</p>
      </div>
    </div>
  );
}
