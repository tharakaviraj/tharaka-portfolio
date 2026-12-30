'use client';

import { useCallback, useEffect, useState } from 'react';

type Service = {
  id: string;
  name: string;
  url: string;
  state: 'operational' | 'degraded' | 'offline';
  httpStatus: number | null;
  latencyMs: number | null;
  detail: string;
};
type StatusData = { overall: Service['state']; checkedAt: string; services: Service[] };

const stateLabels = { operational: 'Operational', degraded: 'Degraded', offline: 'Offline' };

export default function StatusDashboard() {
  const [data, setData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/status', { cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Status endpoint returned HTTP ' + response.status + '.');
      const payload = await response.json() as StatusData;
      if (!Array.isArray(payload.services) || typeof payload.checkedAt !== 'string') throw new Error('Status response format was not recognised.');
      setData(payload);
    } catch {
      setError('The live status endpoint is temporarily unavailable. This does not confirm that the monitored services are offline.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 60_000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  return (
    <div id="status-dashboard" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[.08] bg-[#0b1421]/90 p-4">
        <div><p className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-slate-500">Overall status</p><p aria-live="polite" className="mt-2 text-sm font-bold text-white">{loading && !data ? 'Checking services…' : data ? stateLabels[data.overall] : 'Status unavailable'}</p></div>
        <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cyan-300/20 px-4 text-xs font-bold text-cyan-200 transition hover:bg-cyan-300/[.08] disabled:cursor-wait disabled:opacity-50">{loading ? 'Checking…' : 'Refresh now'} <span aria-hidden="true">↻</span></button>
      </div>
      {error && <p role="status" className="rounded-xl border border-amber-300/20 bg-amber-300/[.06] p-4 text-xs leading-6 text-amber-100">{error}</p>}
      <div className="grid gap-3">
        {(data?.services ?? [
          { id: 'portfolio', name: 'Portfolio website', url: 'https://tharaka-portfolio.pages.dev/', state: 'degraded' as const, httpStatus: null, latencyMs: null, detail: 'Waiting for first health check.' },
          { id: 'source', name: 'Public source repository', url: 'https://github.com/tharakaviraj/tharaka-portfolio', state: 'degraded' as const, httpStatus: null, latencyMs: null, detail: 'Waiting for first health check.' },
          { id: 'chess', name: 'CHESS ARENA PRO demo', url: 'https://chess-arena-pro.softviraj.workers.dev/', state: 'degraded' as const, httpStatus: null, latencyMs: null, detail: 'Waiting for first health check.' },
        ]).map((service) => (
          <article key={service.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[.08] bg-[#0b1421]/90 p-5">
            <div className="min-w-0 flex-1"><h2 className="text-sm font-bold text-white">{service.name}</h2><p className="mt-1 break-all text-[10px] text-slate-500">{service.url}</p><p className="mt-2 text-xs text-slate-400">{service.detail}</p></div>
            <div className="text-right"><span className={'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold ' + (service.state === 'operational' ? 'border-emerald-300/20 bg-emerald-300/[.07] text-emerald-200' : service.state === 'offline' ? 'border-rose-300/20 bg-rose-300/[.07] text-rose-200' : 'border-amber-300/20 bg-amber-300/[.07] text-amber-100')}><span className="h-1.5 w-1.5 rounded-full bg-current" />{stateLabels[service.state]}</span><p className="mt-2 font-mono text-[9px] text-slate-500">{service.latencyMs === null ? '—' : service.latencyMs + ' ms'}{service.httpStatus === null ? '' : ' · HTTP ' + service.httpStatus}</p></div>
          </article>
        ))}
      </div>
      <p className="text-[10px] leading-6 text-slate-600">Checks run from the Cloudflare edge against fixed public URLs. Results show HTTP reachability only, not application correctness, account authentication or database integrity. {data ? 'Last checked: ' + new Date(data.checkedAt).toLocaleString() : ''} The dashboard refreshes automatically every 60 seconds.</p>
    </div>
  );
}
