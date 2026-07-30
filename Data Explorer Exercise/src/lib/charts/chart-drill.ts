/**
 * Shared drill-in wiring for the chart primitives. Each chart attaches the
 * raw (pre-formatting) category/breakdown values to its Highcharts point
 * configs via `custom`, then routes point clicks through `drillPayloadFromPoint`
 * so the emitted payload is identical across bar/line/area/donut.
 *
 * Kept framework-agnostic and free of Highcharts imports so it unit-tests
 * without a chart instance — the charts only borrow the types and the reader.
 */

/** Raw identifiers stashed on each Highcharts point via its `custom` bag. */
export interface DrillCustom {
  /** Raw category value (NOT the formatted axis label). */
  rawCategory: unknown;
  /** Raw breakdown value when the chart has a second dimension. */
  rawBreakdown?: unknown;
  /**
   * Aggregate-select alias of the measure this point belongs to. Set when the
   * chart draws multiple Y-axis measures so a click can be drilled into the
   * exact series the user clicked (e.g. focus the drill-in summary on it).
   */
  measureAlias?: string;
}

/** Payload emitted by a chart's `pointClick` event. */
export interface ChartPointClickPayload {
  category: unknown;
  breakdown?: unknown;
  /** Alias of the clicked measure series (multi-Y charts only). */
  measureAlias?: string;
}

/** Minimal shape of a clicked Highcharts point we read from. */
interface PointLike {
  options?: { custom?: DrillCustom };
}

/**
 * Map a clicked point to a drill payload, or `null` when the point carries no
 * drill metadata (so callers can no-op instead of emitting a junk event).
 */
export function drillPayloadFromPoint(
  point: PointLike
): ChartPointClickPayload | null {
  const custom = point.options?.custom;
  if (!custom) return null;
  const payload: ChartPointClickPayload = { category: custom.rawCategory };
  if (custom.rawBreakdown !== undefined)
    payload.breakdown = custom.rawBreakdown;
  if (custom.measureAlias !== undefined) {
    payload.measureAlias = custom.measureAlias;
  }
  return payload;
}
