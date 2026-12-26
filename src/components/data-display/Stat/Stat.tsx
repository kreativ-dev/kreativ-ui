import { StatChart } from "./Stat.Chart";
import { StatHelpText, StatIndicator, StatLabel, StatValue, StatGroup } from "./Stat.parts";
import { StatRoot } from "./Stat.Root";

export const Stat = Object.assign(StatRoot, {
  Root: StatRoot,
  Label: StatLabel,
  Value: StatValue,
  HelpText: StatHelpText,
  Indicator: StatIndicator,
  Chart: StatChart,
  Group: StatGroup,
});

export type {
  StatRootProps,
  StatGroupProps,
  StatLabelProps,
  StatValueProps,
  StatHelpTextProps,
  StatIndicatorProps,
  StatChartProps,
  StatChartType,
  StatChartPoint,
  StatTrend,
} from "./Stat.types";
