import { isPostHogPage } from './lib/posthog-path';

// Next.js calls onRequestError when a Server Component, Route Handler or Server Action throws.
export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string },
) {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || !isPostHogPage(request.path.split('?')[0])) return;

  try {
    const { getPostHogServer } = await import('./lib/posthog-server');
    const posthog = getPostHogServer();
    if (!posthog) return;
    await posthog.captureExceptionImmediate(err, {
      properties: {
        request_method: request.method,
        router_kind: context.routerKind,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    });
  } catch {
    // Error reporting must never break the app.
  }
}
