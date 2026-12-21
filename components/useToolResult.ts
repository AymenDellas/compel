import { useEffect, useRef } from 'react';
import { trackPublicAction } from '@/lib/search-entry';

// One completion per visit to a calculator. Never send the inputs or the rates.
export function useToolResult(valid: boolean) {
  const sent = useRef(false);
  useEffect(() => {
    if (!valid || sent.current) return;
    const timer = setTimeout(() => {
      trackPublicAction('tool_result');
      sent.current = true;
    }, 750);
    return () => clearTimeout(timer);
  }, [valid]);
}
