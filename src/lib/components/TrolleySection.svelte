<script lang="ts">
	import StationCard from './StationCard.svelte';
	import { Skeleton } from '$lib/components/ui/skeleton/index.js';

	interface TrolleyRoute {
		route_id: string;
		route_short_name: string;
		route_long_name: string;
		route_color?: string;
		route_text_color?: string;
	}

	interface Station {
		stop_id: string;
		stop_name: string;
		stop_lat: number;
		stop_lon: number;
		wheelchair_boarding: number;
		line_name: string;
		full_name?: string;
	}

	let {
		trolleyRoutes,
		trolleyStations,
		trolleyLoading,
		carouselStates = $bindable()
	} = $props<{
		trolleyRoutes: TrolleyRoute[];
		trolleyStations: Station[];
		trolleyLoading: boolean;
		carouselStates: { [key: string]: number };
	}>();
</script>

<div>
	<h2 class="mb-4 text-xl text-foreground">Trolley Routes</h2>

	{#if trolleyLoading}
		<!-- Trolley Routes Skeleton -->
		<div class="mb-8">
			<div class="mb-4 flex items-center justify-between gap-4">
				<Skeleton class="h-6 w-24" />
				<Skeleton class="h-6 w-20" />
			</div>
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each Array(6) as _}
					<Skeleton class="h-16 w-full rounded-lg" />
				{/each}
			</div>
		</div>

		<!-- Trolley Stations Skeleton -->
		<div>
			<div class="mb-4 flex items-center justify-between gap-4">
				<Skeleton class="h-6 w-32" />
				<Skeleton class="h-6 w-24" />
			</div>
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				{#each Array(4) as _}
					<div class="rounded-lg border bg-card p-6">
						<div class="mb-4 flex items-center justify-between">
							<Skeleton class="h-6 w-40" />
							<Skeleton class="h-5 w-16" />
						</div>
						<div class="mb-4 flex flex-wrap gap-2">
							{#each Array(3) as _}
								<Skeleton class="h-6 w-20 rounded-full" />
							{/each}
						</div>
						<div class="grid grid-cols-2 gap-2">
							{#each Array(4) as _}
								<Skeleton class="aspect-video w-full rounded" />
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	{:else}
		<!-- Trolley Routes -->
		<div class="mb-8">
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
				{#each trolleyRoutes as route}
					<div
						class="rounded-lg border-2 bg-white/50 p-4 backdrop-blur-xl dark:border dark:bg-white/3"
					>
						<div class="mb-2 flex items-center">
							<div
								class="mr-3 h-4 w-4 rounded-full"
								style="background-color: {route.route_color}"
							></div>
							<h4 class="font-semibold text-card-foreground">{route.route_short_name}</h4>
						</div>
						<p class="text-sm text-muted-foreground">{route.route_long_name}</p>
					</div>
				{/each}
			</div>
		</div>

		<!-- Trolley Stations -->
		<div>
			<div class="mb-4 flex items-center justify-between gap-4">
				<h2 class="text-xl text-foreground">Stations</h2>
				<div class="flex-shrink-0">
					<span class="rounded-full bg-muted px-2 py-1 text-sm text-muted-foreground">
						{trolleyStations.length} stations
					</span>
				</div>
			</div>
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-2">
				{#each trolleyStations as station}
					<StationCard {station} bind:carouselStates isTrolley={true} />
				{/each}
			</div>
		</div>
	{/if}
</div>
