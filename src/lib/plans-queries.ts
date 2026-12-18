import { queryOptions } from "@tanstack/react-query";
import { getEarlyAccess, getPlans } from "./plans.functions";
export const plansQuery = queryOptions({ queryKey: ["premium-plans"], queryFn: () => getPlans(), staleTime: 300_000 });
export const earlyAccessQuery = queryOptions({ queryKey: ["early-access"], queryFn: () => getEarlyAccess(), staleTime: 300_000 });
