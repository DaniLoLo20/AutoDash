import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Diagnostics' };

export default function DiagnosticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Diagnostics</h1>
        <p className="text-sm text-muted-foreground">OBD2 fault codes and system status</p>
      </div>
      <div className="bg-surface-card border border-surface-border rounded-xl p-8 text-center">
        <p className="text-muted-foreground">Diagnostics module coming in V1</p>
      </div>
    </div>
  );
}
