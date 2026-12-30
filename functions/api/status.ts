interface StatusService {
  id: string;
  name: string;
  url: string;
  state: 'operational' | 'degraded' | 'offline';
  httpStatus: number | null;
  latencyMs: number | null;
  detail: string;
}

const TARGETS = [
  { id: 'portfolio', name: 'Portfolio website', url: 'https://tharaka-portfolio.pages.dev/' },
  { id: 'source', name: 'Public source repository', url: 'https://github.com/tharakaviraj/tharaka-portfolio' },
  { id: 'chess', name: 'CHESS ARENA PRO demo', url: 'https://chess-arena-pro.softviraj.workers.dev/' },
] as const;

async function checkTarget(target: typeof TARGETS[number]): Promise<StatusService> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  const startedAt = Date.now();
  try {
    let response = await fetch(target.url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'TharakaPortfolio-Status/1.0' },
    });
    if (response.status === 405 || response.status === 501) {
      try { await response.body?.cancel(); } catch { /* Ignore a closed response body. */ }
      response = await fetch(target.url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': 'TharakaPortfolio-Status/1.0', Range: 'bytes=0-0' },
      });
    }
    const latencyMs = Date.now() - startedAt;
    const state = response.ok ? 'operational' : response.status >= 500 ? 'offline' : 'degraded';
    const service: StatusService = {
      id: target.id,
      name: target.name,
      url: target.url,
      state,
      httpStatus: response.status,
      latencyMs,
      detail: response.ok ? 'Endpoint responded successfully.' : 'Endpoint responded with HTTP ' + response.status + '.',
    };
    try { await response.body?.cancel(); } catch { /* Ignore a closed response body. */ }
    return service;
  } catch {
    return {
      id: target.id,
      name: target.name,
      url: target.url,
      state: 'offline',
      httpStatus: null,
      latencyMs: Date.now() - startedAt,
      detail: 'No successful response was received before the request ended.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export const onRequestGet = async () => {
  const services = await Promise.all(TARGETS.map(checkTarget));
  const overall = services.every((service) => service.state === 'operational')
    ? 'operational'
    : services.some((service) => service.state === 'operational')
      ? 'degraded'
      : 'offline';
  return new Response(JSON.stringify({ overall, checkedAt: new Date().toISOString(), services }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=30, s-maxage=30',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
