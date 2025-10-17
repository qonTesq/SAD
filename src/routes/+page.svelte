<script lang="ts">
	import { onMount } from 'svelte';
	import SystemOverview from '$lib/components/SystemOverview.svelte';
	import TransitTabs from '$lib/components/TransitTabs.svelte';
	import * as Alert from '$lib/components/ui/alert/index.js';
	import { Skeleton } from '$lib/components/ui/skeleton/index.js';

	interface TrolleyRoute {
		route_id: string;
		route_short_name: string;
		route_long_name: string;
		route_color?: string;
		route_text_color?: string;
	}

	interface RegionalRailLine {
		route_id: string;
		route_short_name: string;
		route_long_name: string;
		route_color: string;
		route_text_color: string;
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

	// State variables
	let regionalRailLines: RegionalRailLine[] = $state([]);
	let trolleyRoutes: TrolleyRoute[] = $state([]);
	let trolleyStations: Station[] = $state([]);

	let loading: boolean = $state(true);
	let error: string = $state('');
	let activeTab: string = $state('regional-rail');
	let trolleyLoading = $state(false);
	let trolleyDataLoaded = $state(false);

	// Carousel state for each station
	let carouselStates: { [key: string]: number } = $state({});

	// Function to load trolley data on-demand
	async function loadTrolleyData() {
		if (trolleyDataLoaded || trolleyLoading) return;

		try {
			trolleyLoading = true;

			const [trolleyRoutesResponse, trolleyStationsResponse] = await Promise.all([
				fetch('/api/trolley?type=routes'),
				fetch('/api/trolley?type=stations')
			]);

			if (!trolleyRoutesResponse.ok || !trolleyStationsResponse.ok) {
				throw new Error('Failed to load Trolley data');
			}

			const trolleyRoutesData = await trolleyRoutesResponse.json();
			const trolleyStationsData = await trolleyStationsResponse.json();

			trolleyRoutes = trolleyRoutesData.routes || trolleyRoutesData;
			trolleyStations =
				trolleyStationsData.stations || trolleyStationsData.stations || trolleyStationsData;

			trolleyDataLoaded = true;
		} catch (error) {
			console.error('Error loading trolley data:', error);
		} finally {
			trolleyLoading = false;
		}
	}

	// State for overview counts only
	let trolleyRoutesCount: number = $state(0);
	let trolleyStationsCount: number = $state(0);

	// Load data on component mount
	onMount(async () => {
		try {
			loading = true;

			// Load Regional Rail data and counts only for overview
			const [railLinesResponse, trolleyRoutesCountResponse, trolleyStationsCountResponse] =
				await Promise.all([
					fetch('/api/regional-rail?type=routes'),
					fetch('/api/trolley?type=routes'), // Just for count
					fetch('/api/trolley?type=stations') // Just for count
				]);

			if (
				!railLinesResponse.ok ||
				!trolleyRoutesCountResponse.ok ||
				!trolleyStationsCountResponse.ok
			) {
				throw new Error('Failed to load data');
			}

			const railLinesData = await railLinesResponse.json();
			const trolleyRoutesData = await trolleyRoutesCountResponse.json();
			const trolleyStationsData = await trolleyStationsCountResponse.json();

			regionalRailLines = railLinesData.routes || railLinesData;

			// Extract counts only for overview
			trolleyRoutesCount = trolleyRoutesData.total || trolleyRoutesData.routes?.length || 0;
			trolleyStationsCount = trolleyStationsData.total || trolleyStationsData.stations?.length || 0;

			loading = false;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Unknown error occurred';
			loading = false;
		}
	});

	// Load detailed trolley data when trolley tab is clicked (lazy loading)
	$effect(() => {
		if (activeTab === 'trolley') {
			loadTrolleyData();
		}
	});
</script>

<div class="min-h-screen">
	<div class="mx-auto max-w-7xl">
		{#if loading}
			<!-- System Overview Skeleton -->
			<div class="mb-8 rounded-lg border bg-card p-6">
				<div class="mb-4 flex items-center justify-between">
					<Skeleton class="h-7 w-48" />
					<Skeleton class="h-6 w-24" />
				</div>
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{#each Array(4) as _}
						<div class="rounded-lg border bg-card p-4">
							<div class="flex items-center gap-2">
								<Skeleton class="h-5 w-5" />
								<Skeleton class="h-5 w-20" />
							</div>
							<Skeleton class="mt-2 h-8 w-12" />
						</div>
					{/each}
				</div>
			</div>

			<!-- Transit Tabs Skeleton -->
			<div class="mb-8">
				<div class="mb-6 grid h-12 w-full grid-cols-2 rounded-lg border">
					<Skeleton class="h-full w-full rounded-l-lg" />
					<Skeleton class="h-full w-full rounded-r-lg" />
				</div>
				<div class="space-y-6">
					<div class="mb-8">
						<div class="mb-4 flex items-center justify-between">
							<Skeleton class="h-6 w-24" />
							<Skeleton class="h-6 w-20" />
						</div>
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{#each Array(6) as _}
								<Skeleton class="h-16 w-full rounded-lg" />
							{/each}
						</div>
					</div>
					<div>
						<div class="mb-4 flex items-center justify-between">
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
				</div>
			</div>
		{:else if error}
			<Alert.Root>
				<Alert.Title>Heads up!</Alert.Title>
				<Alert.Description>Error loading data.</Alert.Description>
			</Alert.Root>
		{:else}
			<SystemOverview {regionalRailLines} {trolleyRoutesCount} {trolleyStationsCount} />

			<div class="mt-8">
				<TransitTabs
					bind:activeTab
					{regionalRailLines}
					{trolleyRoutes}
					{trolleyStations}
					{trolleyLoading}
					bind:carouselStates
				/>
			</div>
		{/if}
	</div>
</div>
