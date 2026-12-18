import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAccess } from "./billing.functions";
export { earlyAccessQuery, plansQuery } from "./plans-queries";
export function useAccess(userId: string) {
  const fn = useServerFn(getAccess);
  return useQuery({ queryKey: ["access", userId], queryFn: () => fn() });
}
