import { atom } from "jotai";

import { atomWithDashboardSettingOverride } from "@framework/DashboardSettings/adapters/jotai";
import { REALIZATION_DASHBOARD_SETTING } from "@framework/DashboardSettings/definitions/realization";

/**
 * The realization to highlight in the plot: the dashboard setting's realization while that is active, none
 * otherwise. The module has no realization selection of its own and, as the dashboard setting is only used
 * for highlighting, it does not contribute constraints to it.
 */
export const highlightedRealizationAtom = atomWithDashboardSettingOverride(atom<number | null>(null), {
    definition: REALIZATION_DASHBOARD_SETTING,
    mapDashboardValue: (dashboardRealization) => dashboardRealization,
});
