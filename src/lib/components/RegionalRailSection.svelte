<script lang="ts">
	import StationCard from './StationCard.svelte';
	import { Skeleton } from '$lib/components/ui/skeleton/index.js';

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

	let { regionalRailLines, carouselStates = $bindable() } = $props<{
		regionalRailLines: RegionalRailLine[];
		carouselStates: { [key: string]: number };
	}>();

	// State for selected lines and their data
	let selectedLines: Set<string> = $state(new Set());
	let railStationsByLine: { [key: string]: Station[] } = $state({});
	let loadingLines: Set<string> = $state(new Set());

	// Fetch station data for a specific line
	async function fetchLineStations(lineName: string) {
		if (railStationsByLine[lineName] || loadingLines.has(lineName)) {
			return; // Already loaded or loading
		}

		loadingLines.add(lineName);
		loadingLines = new Set(loadingLines);

		try {
			const response = await fetch('/api/regional-rail?type=stations');
			if (!response.ok) {
				throw new Error('Failed to load station data');
			}

			const data = await response.json();
			const stationsByLine = data.stationsByLine || {};

			// Store data for this specific line
			if (stationsByLine[lineName]) {
				railStationsByLine[lineName] = stationsByLine[lineName];
				railStationsByLine = { ...railStationsByLine };
			}
		} catch (error) {
			console.error(`Failed to load stations for ${lineName}:`, error);
		} finally {
			loadingLines.delete(lineName);
			loadingLines = new Set(loadingLines);
		}
	}

	// Toggle line selection
	async function toggleLineSelection(lineName: string) {
		if (selectedLines.has(lineName)) {
			selectedLines.delete(lineName);
		} else {
			selectedLines.add(lineName);
			// Fetch station data when line is selected
			await fetchLineStations(lineName);
		}
		selectedLines = new Set(selectedLines); // Trigger reactivity
	}

	// Helper function to sort stations by direction
	function sortStationsByDirection(stations: Station[]) {
		const sorted = [...stations].sort((a, b) => b.stop_lat - a.stop_lat);
		const midpoint = Math.floor(sorted.length / 2);
		return {
			northbound: sorted.slice(0, midpoint),
			southbound: sorted.slice(midpoint)
		};
	}

	// Master checkbox logic
	async function handleMasterCheckbox() {
		if (isAllSelected) {
			// All selected, so clear all
			selectedLines = new Set();
		} else {
			// None or some selected, so select all
			const allLineNames = regionalRailLines.map((line: RegionalRailLine) => line.route_long_name);
			selectedLines = new Set(allLineNames);

			// Fetch data for all lines
			for (const lineName of allLineNames) {
				await fetchLineStations(lineName);
			}
		}
	}

	// Calculate master checkbox states using $derived
	let isAllSelected = $derived(selectedLines.size === regionalRailLines.length);
	let isNoneSelected = $derived(selectedLines.size === 0);
	let isIndeterminate = $derived(
		selectedLines.size > 0 && selectedLines.size < regionalRailLines.length
	);

	// Get actual station count for a line
	function getStationCount(lineName: string): number {
		return railStationsByLine[lineName]?.length || 0;
	}
</script>

<div>
	<h2 class="mb-6 text-xl text-foreground">Regional Rail Lines</h2>

	<!-- Regional Rail Lines - Selectable -->
	<div class="mb-8">
		<!-- Master Selection Control -->
		<div class="mb-4 flex items-center justify-between">
			<div class="flex items-center space-x-3">
				<button
					class="inline-flex items-center gap-2 rounded-lg border-2 bg-white/50 px-4 py-2 text-sm font-medium backdrop-blur-xl transition-all duration-300 hover:bg-white/70 hover:shadow-md dark:border dark:bg-white/3 dark:hover:bg-white/10 {selectedLines.size ===
					regionalRailLines.length
						? 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/20 dark:text-blue-100'
						: selectedLines.size > 0
							? 'bg-blue-25 border-blue-200/50 text-blue-700 dark:border-blue-800/50 dark:bg-blue-950/10 dark:text-blue-200'
							: ''}"
					onclick={handleMasterCheckbox}
				>
					{#if selectedLines.size === 0}
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 6v6m0 0v6m0-6h6m-6 0H6"
							/>
						</svg>
						Select all lines
					{:else if selectedLines.size === regionalRailLines.length}
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
						</svg>
						Deselect all lines
					{:else}
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M9 12l2 2 4-4"
							/>
						</svg>
						Select all Lines
					{/if}
				</button>
			</div>
			<div
				class="rounded-lg border-2 bg-white/50 px-3 py-1 text-sm font-medium backdrop-blur-xl dark:border dark:bg-white/3 dark:text-foreground"
			>
				{selectedLines.size} of {regionalRailLines.length} selected
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
			{#each regionalRailLines as line}
				<button
					onclick={() => toggleLineSelection(line.route_long_name)}
					class="h-auto w-full justify-start rounded-lg p-4 text-left backdrop-blur-xl transition-colors {selectedLines.has(
						line.route_long_name
					)
						? 'border border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/20 dark:text-blue-100'
						: 'border-2 bg-white/50 hover:bg-white/60 dark:border dark:bg-white/3 dark:hover:bg-white/5'}"
				>
					<div class="flex w-full items-center">
						<div
							class="mr-3 h-4 w-4 rounded-full"
							style="background-color: #{line.route_color}"
						></div>
						<div class="flex-1 text-left">
							<h4 class="font-semibold">{line.route_long_name}</h4>
							<p class="text-sm opacity-70">{line.route_short_name}</p>
						</div>
					</div>
				</button>
			{/each}
		</div>
	</div>

	<!-- Stations -->
	{#if selectedLines.size > 0}
		<div>
			<h2 class="mb-6 text-xl text-foreground">Stations</h2>
			<div class="space-y-8">
				{#each Array.from(selectedLines) as lineName}
					<div class="space-y-4">
						<div class="grid grid-cols-[auto_1fr_auto] items-center gap-2 pb-3 sm:gap-4">
							<div class="justify-self-start">
								<span
									class="inline-block rounded-lg border-2 bg-white/50 px-3 py-1 text-sm font-medium backdrop-blur-xl dark:border dark:bg-white/3 dark:text-foreground"
								>
									<h4 class="truncate">
										{lineName}
									</h4>
								</span>
							</div>
							<div class="h-px min-w-0 flex-shrink bg-gray-400/60 dark:bg-gray-600/50"></div>
							<div class="justify-self-end">
								{#if loadingLines.has(lineName)}
									<span
										class="rounded-lg border-2 bg-white/50 px-3 py-1 text-sm font-medium backdrop-blur-xl dark:border dark:bg-white/3 dark:text-foreground"
									>
										Loading...
									</span>
								{:else}
									<span
										class="rounded-lg border-2 bg-white/50 px-3 py-1 text-sm font-medium backdrop-blur-xl dark:border dark:bg-white/3 dark:text-foreground"
									>
										{getStationCount(lineName)} stations
									</span>
								{/if}
							</div>
						</div>
						{#if loadingLines.has(lineName)}
							<div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-2">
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
						{:else if railStationsByLine[lineName]}
							{@const typedStations = railStationsByLine[lineName] as Station[]}
							{@const sortedStations = sortStationsByDirection(typedStations)}
							{@const allSortedStations = [
								...sortedStations.northbound,
								...sortedStations.southbound
							]}
							<div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-2">
								{#each allSortedStations as station}
									<StationCard {station} bind:carouselStates />
								{/each}
							</div>
						{:else}
							<div class="py-8 text-center">
								<p class="text-sm text-muted-foreground">Failed to load stations for this line</p>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	{:else}
		<div class="py-12 text-center">
			<p class="text-lg text-muted-foreground">
				Select one or more lines above to view their stations
			</p>
		</div>
	{/if}
</div>
