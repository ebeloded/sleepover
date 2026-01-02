<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import type { LayoutData } from './$types';

	let { children, data }: { children: any; data: LayoutData } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav class="navbar">
	<a href="/" class="nav-brand">Sleepover</a>
	<div class="nav-links">
		{#if data.user}
			<a href="/profile">Profile</a>
			<form action="/logout" method="POST" style="display: inline">
				<button type="submit" class="nav-link-btn">Logout</button>
			</form>
		{:else}
			<a href="/login">Login</a>
		{/if}
	</div>
</nav>

<main>
	{@render children()}
</main>

<style>
	.navbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: var(--space-md) var(--space-lg);
		border-bottom: 1px solid var(--color-border);
	}

	.nav-brand {
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--color-text);
	}

	.nav-brand:hover {
		text-decoration: none;
	}

	.nav-links {
		display: flex;
		gap: var(--space-md);
		align-items: center;
	}

	.nav-link-btn {
		background: none;
		border: none;
		color: var(--color-primary);
		font-size: 1rem;
		cursor: pointer;
	}

	.nav-link-btn:hover {
		text-decoration: underline;
	}

	main {
		padding: var(--space-lg) 0;
	}
</style>
