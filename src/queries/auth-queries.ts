import { queryOptions } from "@tanstack/react-query";
import { getSession } from "#/server/auth-functions";

export const sessionQueryOptions = () =>
	queryOptions({
		queryKey: ["session"],
		queryFn: () => getSession(),
		staleTime: 1000 * 30,
	});
