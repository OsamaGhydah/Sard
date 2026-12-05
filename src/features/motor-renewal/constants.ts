/**
 * Centralised constants for the Motor Policy Renewal journey.
 *
 * Every value displayed on the Vehicle Information step comes from data source
 * 94 (`LoadPolicy`); fields the backend does not return render as `-`.
 */

/** Placeholder rendered whenever a value is missing. */
export const EMPTY_VALUE = '-';

/** Fallback policy id used only while testing without a route param. */
export const TEST_POLICY_ID = 14556153;
