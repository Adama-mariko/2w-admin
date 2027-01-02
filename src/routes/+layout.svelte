<script lang="ts">
	import '../app.css';
	import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { session } from '#lib/stores/auth.svelte';
	import { decideRoute } from '#lib/utils/route_guard';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const queryClient = new QueryClient({
		defaultOptions: { queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: true } }
	});

	session.start();

	// Garde de routes : pas connecté → /login ; admin sur /login → tableau de bord.
	$effect(() => {
		const target = decideRoute(session.status, page.url.pathname);
		if (target) void goto(target, { replaceState: true });
	});
</script>

<svelte:head>
	<title>2W Admin</title>
	<link rel="icon" href="/favicon.svg" />
</svelte:head>

<QueryClientProvider client={queryClient}>
	{#if session.status === 'loading'}
		<div class="grid min-h-screen place-items-center" aria-busy="true">
			<span class="loading loading-lg loading-spinner text-primary"></span>
		</div>
	{:else}
		{@render children()}
	{/if}
</QueryClientProvider>
