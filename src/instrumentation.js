export async function register() {
  // Only set DNS on Node.js runtime, not Edge
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const dns = await import('dns');
    try {
      dns.default.setServers(['8.8.8.8', '1.1.1.1']);
      console.log('[instrumentation] DNS servers set to 8.8.8.8, 1.1.1.1');
    } catch (e) {
      console.warn('[instrumentation] Failed to set DNS servers:', e.message);
    }
  }
}
