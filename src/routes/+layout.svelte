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
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: var(--space-md) var(--space-lg);
		border-bottom: 1px solid var(--color-border);
		background: rgba(8, 12, 24, 0.7);
		backdrop-filter: blur(16px);
	}

	.nav-brand {
		font-size: 1.35rem;
		font-weight: 600;
		color: var(--color-text);
		letter-spacing: 0.02em;
	}

	.nav-brand:hover {
		text-decoration: none;
		color: var(--color-primary);
	}

	.nav-links {
		display: flex;
		gap: var(--space-md);
		align-items: center;
	}

	.nav-links a {
		color: var(--color-text-secondary);
		font-weight: 500;
	}

	.nav-links a:hover {
		color: var(--color-text);
	}

	.nav-link-btn {
		background: rgba(255, 255, 255, 0.06);
		border: 1px solid rgba(148, 163, 184, 0.2);
		color: var(--color-text);
		font-size: 0.95rem;
		padding: 0.35rem 0.9rem;
		border-radius: var(--radius-full);
		cursor: pointer;
		transition: background 0.2s ease, transform 0.2s ease;
	}

	.nav-link-btn:hover {
		background: rgba(255, 255, 255, 0.12);
		transform: translateY(-1px);
	}

	main {
		padding: var(--space-lg) 0;
	}
</style>
