/**
 * Wave 0 RED — SPACE-01 / D-11 phone responsive metrics spacing contract.
 * Phone (375×812): cardGap 12, padding.card 16, padding.horizontal 20 (pageX).
 * GREEN in 32-02. Does not touch spacing.merge.test.ts dual-scale docs.
 */

import { createResponsiveMetrics } from '@/shared/responsive/metrics';

describe('metrics.spacingContract — SPACE-01 / D-11 phone', () => {
  const metrics = createResponsiveMetrics(375, 812);

  it('phone cardGap is 12 (DESIGN_TOKENS.spacing.md rhythm)', () => {
    expect(metrics.spacing.cardGap).toBe(12);
  });

  it('phone padding.card is 16', () => {
    expect(metrics.padding.card).toBe(16);
  });

  it('phone padding.horizontal stays pageX 20', () => {
    expect(metrics.padding.horizontal).toBe(20);
  });
});
