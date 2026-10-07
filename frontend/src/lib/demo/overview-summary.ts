import type { OverviewFixture } from "./types";

/** Presentation totals for the fixed synthetic fixture, not a calculation engine.
 * IDR values are integer strings; BigInt avoids rounding financial differences.
 */
export function summarizeOverview(fixture: OverviewFixture) {
  const sourcePremium = fixture.premiumRecords.reduce(
    (sum, record) => sum + BigInt(record.sourcePremium.amount),
    BigInt(0),
  );
  const expectedPremium = fixture.premiumRecords.reduce(
    (sum, record) => sum + BigInt(record.expectedPremium.amount),
    BigInt(0),
  );
  const sourceCommission = BigInt(
    fixture.financialBasis.sourceCommission.amount,
  );
  const expectedCommission = BigInt(
    fixture.financialBasis.expectedCommission.amount,
  );
  const claim = BigInt(fixture.financialBasis.recognizedClaim.amount);
  const draftNet = sourcePremium - sourceCommission - claim;
  const expectedNet = expectedPremium - expectedCommission - claim;
  return {
    sourcePremium,
    expectedPremium,
    sourceCommission,
    expectedCommission,
    claim,
    draftNet,
    expectedNet,
    premiumDelta: expectedPremium - sourcePremium,
    commissionEffect: sourceCommission - expectedCommission,
    netDelta: expectedNet - draftNet,
    satisfiedStatementGates: fixture.statementGates.filter(
      (gate) => gate.complete,
    ).length,
    satisfiedSettlementGates: fixture.settlementGates.filter(
      (gate) => gate.complete,
    ).length,
    blockingExceptions: fixture.exceptions.filter(
      (item) => item.releaseBlocking && item.workflowState !== "resolved",
    ),
  };
}

export function formatIdr(amount: bigint | string, signed = false) {
  const value = BigInt(amount);
  const sign =
    value < BigInt(0) ? "− " : signed && value > BigInt(0) ? "+ " : "";
  return `${sign}IDR ${(value < BigInt(0) ? -value : value).toLocaleString("en-GB")}`;
}
