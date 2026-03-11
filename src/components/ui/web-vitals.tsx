'use client';

import { useReportWebVitals } from 'next/web-vitals';

export function WebVitals() {
    useReportWebVitals((metric) => {
        // In production, these should be forwarded to an analytics endpoint (e.g., /api/analytics/vitals)
        // or loaded into Vercel/Datadog directly.

        // Check against formal Phase 1 budgets
        const limits: Record<string, number> = {
            LCP: 2500, // < 2.5s
            INP: 200,  // < 200ms
            CLS: 0.1   // < 0.1
        };

        if (limits[metric.name]) {
            if (metric.value > limits[metric.name]) {
                console.warn(`[Performance Violation] ${metric.name} exceeded budget: ${metric.value.toFixed(2)} (Limit: ${limits[metric.name]})`);
            } else {
                console.debug(`[Performance OK] ${metric.name}: ${metric.value.toFixed(2)}`);
            }
        }
    });

    return null;
}
