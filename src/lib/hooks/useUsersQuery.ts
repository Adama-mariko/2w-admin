import { createQuery } from '@tanstack/svelte-query';
import { listUsersService } from '#services/admin/users/list_users_service';

export const usersQueryKey = ['users'] as const;

export function useUsersQuery() {
	return createQuery(() => ({ queryKey: usersQueryKey, queryFn: listUsersService }));
}
