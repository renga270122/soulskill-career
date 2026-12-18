import { queryOptions } from "@tanstack/react-query";
import { listDiscussions } from "./community.functions";
import { PAGE_SIZE } from "./paging";
export const discussionsKey = ["community-discussions"] as const;
export const discussionsQuery = (count: number = PAGE_SIZE) => queryOptions({ queryKey: [...discussionsKey, count], queryFn: () => listDiscussions({ data: { count } }) });
