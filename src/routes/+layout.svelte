<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { ModeWatcher } from 'mode-watcher';

	import SunIcon from '@lucide/svelte/icons/sun';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import MonitorIcon from '@lucide/svelte/icons/monitor';

	import { resetMode, setMode } from 'mode-watcher';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { buttonVariants } from '$lib/components/ui/button/index.js';

	let { children } = $props();
</script>

<ModeWatcher />
<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<!-- Page Background -->
<div class="fixed inset-0 -z-10">
	<!-- Floating orbs using primary color -->
	<div
		class="absolute -top-40 -right-40 h-80 w-80 animate-pulse rounded-full bg-primary/10 blur-3xl"
	></div>
	<div
		class="absolute -bottom-40 -left-40 h-64 w-64 animate-pulse rounded-full bg-primary/8 blur-3xl"
		style="animation-delay: 2s;"
	></div>

	<!-- Subtle primary overlay -->
	<div class="absolute inset-0 bg-gradient-to-r from-primary/3 via-transparent to-primary/3"></div>

	<!-- Radial gradient for depth -->
	<div
		class="bg-radial-gradient-to-b absolute inset-0 from-primary/5 via-transparent to-transparent"
	></div>
</div>

<!-- Header Section -->
<header
	class="sticky top-0 z-50 w-full border-2 bg-white/75 shadow-none backdrop-blur-xl dark:border dark:bg-white/3"
>
	<div
		class="container mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8"
	>
		<!-- Left side - can be used for logo or kept empty -->
		<div class="flex items-center">
			<!-- Optional: Add SEPTA logo here if available -->
		</div>

		<!-- Center - Main heading -->
		<div class="flex flex-1 justify-center">
			<h1
				class="text-xl text-foreground sm:text-2xl md:text-3xl dark:drop-shadow-2xl dark:[text-shadow:0_2px_4px_rgba(0,0,0,0.3)]"
			>
				Septa Accessibility Directory
			</h1>
		</div>

		<!-- Right side - Dark mode toggle -->
		<div class="flex items-center">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline', size: 'icon' })}>
					<SunIcon
						class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 !transition-all dark:scale-0 dark:-rotate-90"
					/>
					<MoonIcon
						class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 !transition-all dark:scale-100 dark:rotate-0"
					/>
					<span class="sr-only">Toggle theme</span>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end">
					<DropdownMenu.Item
						onclick={() => setMode('light')}
						class="flex items-center gap-3 px-4 py-3"
					>
						<SunIcon class="h-4 w-4" />
						<span class="font-medium">Light</span>
					</DropdownMenu.Item>
					<DropdownMenu.Item
						onclick={() => setMode('dark')}
						class="flex items-center gap-3 px-4 py-3"
					>
						<MoonIcon class="h-4 w-4" />
						<span class="font-medium">Dark</span>
					</DropdownMenu.Item>
					<DropdownMenu.Item onclick={() => resetMode()} class="flex items-center gap-3 px-4 py-3">
						<MonitorIcon class="h-4 w-4" />
						<span class="font-medium">System</span>
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</div>
</header>

<!-- Main Content Area -->
<main class="relative min-h-screen pt-5 sm:pt-6 lg:pt-8">
	<div class="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		{@render children?.()}
	</div>
</main>
