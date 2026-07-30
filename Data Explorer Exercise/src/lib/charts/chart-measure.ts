/**
 * One Y-axis measure rendered as a chart series. The bar and line charts both
 * accept a `measures` list to draw multiple series (grouped bars / multiple
 * lines) with a dual value axis. Built by the consumer from the widget's
 * aggregate `select`, with `color` taken from the static sequence so it matches
 * the builder chips.
 */
export interface ChartMeasure {
  /** Row key to read this series' value from — the aggregate select alias. */
  alias: string;
  /** Display name for the series legend + tooltip (e.g. "Gift Amount · Sum"). */
  name: string;
  /**
   * Axis title for the first two measures. Falls back to `name`; pass a
   * shorter label (e.g. without the aggregation suffix) to keep the axis tidy.
   */
  axisTitle?: string;
  /** Sequence color — caller passes `colorForSeriesIndex(index)`. */
  color: string;
}
