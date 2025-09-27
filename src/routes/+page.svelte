<script lang="ts">
	import { onMount } from 'svelte';
	import Visualizer from '$lib/components/Visualizer.svelte';
	import { createAnalyserFromElement, type AudioAnalyser } from '$lib/utils/audio';

	let audioEl: HTMLAudioElement | null = null;
	let analyserObj: AudioAnalyser | null = null;
	let fileInput: HTMLInputElement;

	function onFile(e: Event) {
		const files = (e.target as HTMLInputElement).files;
		if (!files || files.length === 0) return;
		const url = URL.createObjectURL(files[0]);
		if (audioEl) {
			audioEl.src = url;
		} else {
			audioEl = new Audio(url);
			audioEl.crossOrigin = 'anonymous';
			audioEl.controls = false;
			audioEl.loop = false;
			// must call play via user gesture (browsers)
		}
		// create analyser
		analyserObj = createAnalyserFromElement(audioEl);
	}

	function play() {
		if (!audioEl) return;
		// resume context if needed
		analyserObj?.connect();
		audioEl.play().catch((e) => {
			console.warn('play failed', e);
		});
	}
	function pause() {
		audioEl?.pause();
	}
</script>

<div class="topbar">
	<input bind:this={fileInput} type="file" accept="audio/*" on:change={onFile} />
	<button on:click={play}>再生</button>
	<button on:click={pause}>停止</button>
</div>

<main>
	<Visualizer {analyserObj} />
</main>

<style>
	.topbar {
		padding: 12px;
		display: flex;
		gap: 8px;
		align-items: center;
	}
	main {
		height: calc(100vh - 64px);
	}
</style>
