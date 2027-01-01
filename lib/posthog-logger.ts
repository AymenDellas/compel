import { after } from 'next/server';
import { SeverityNumber, type Logger } from '@opentelemetry/api-logs';
import { BatchLogRecordProcessor, LoggerProvider } from '@opentelemetry/sdk-logs';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';

// Dedicated PostHog logger. Only lines emitted through logToPostHog() leave the app;
// the app's own console output and loggers are not exported.
// To route existing logs here as well, call logToPostHog() from those call sites.
let provider: LoggerProvider | null = null;
let logger: Logger | null = null;
let warned = false;

function getLogger(): Logger | null {
  if (logger) return logger;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, '');
  if (!token || !host) {
    if (!warned && process.env.NODE_ENV !== 'production') {
      warned = true;
      const missing = !token ? 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN' : 'NEXT_PUBLIC_POSTHOG_HOST';
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return null;
  }

  provider = new LoggerProvider({
    resource: resourceFromAttributes({ 'service.name': 'compel-web' }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          timeoutMillis: 3000,
        }),
      }),
    ],
  });
  // Taken from the provider built here, not the global logs API.
  logger = provider.getLogger('compel-web');
  return logger;
}

type LogAttributes = Record<string, string | number | boolean>;

// Emits one line and flushes after the response is sent. Never throws, never awaited by callers.
export function logToPostHog(
  body: string,
  attributes: LogAttributes = {},
  severity: 'info' | 'warn' | 'error' = 'info',
) {
  try {
    const target = getLogger();
    if (!target || !provider) return;
    target.emit({
      body,
      severityNumber:
        severity === 'error' ? SeverityNumber.ERROR : severity === 'warn' ? SeverityNumber.WARN : SeverityNumber.INFO,
      severityText: severity.toUpperCase(),
      attributes,
    });
    const active = provider;
    after(async () => {
      try {
        await active.forceFlush();
      } catch {
        // Log delivery must never affect the app.
      }
    });
  } catch {
    // Log delivery must never affect the app.
  }
}
