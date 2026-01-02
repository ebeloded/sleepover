<script lang="ts">
	interface Props {
		size?: 'sm' | 'md' | 'lg';
	}

	let { size = 'md' }: Props = $props();
</script>

<div class="spinner {size}"></div>

<style>
	.spinner {
		border: 2px solid rgba(148, 163, 184, 0.25);
		border-top-color: var(--color-primary);
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	.sm {
		width: 16px;
		height: 16px;
	}
	.md {
		width: 24px;
		height: 24px;
	}
	.lg {
		width: 40px;
		height: 40px;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
