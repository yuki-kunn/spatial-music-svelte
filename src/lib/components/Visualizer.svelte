<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import * as THREE from 'three';
	import type { AudioAnalyser } from '$lib/utils/audio';

	export let analyserObj: AudioAnalyser | null = null;
	export let barsCount = 64;

	let container: HTMLDivElement;
	let renderer: THREE.WebGLRenderer;
	let scene: THREE.Scene;
	let camera: THREE.PerspectiveCamera;
	let bars: THREE.Mesh[] = [];
	let rafId: number | null = null;

	onMount(() => {
		const width = container.clientWidth;
		const height = container.clientHeight;
		scene = new THREE.Scene();
		camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
		camera.position.set(0, 1.5, 3);

		renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
		renderer.setSize(width, height);
		container.appendChild(renderer.domElement);

		const light = new THREE.DirectionalLight(0xffffff, 1);
		light.position.set(0, 5, 5);
		scene.add(light);

		const radius = 1.2;
		for (let i = 0; i < barsCount; i++) {
			const geom = new THREE.BoxGeometry(0.03, 0.5, 0.03);
			const mat = new THREE.MeshStandardMaterial({
				color: new THREE.Color(`hsl(${(i / barsCount) * 360},80%,60%)`)
			});
			const mesh = new THREE.Mesh(geom, mat);
			const angle = (i / barsCount) * Math.PI * 2;
			mesh.position.set(Math.cos(angle) * radius, 0.25, Math.sin(angle) * radius);
			mesh.lookAt(0, 0.25, 0);
			scene.add(mesh);
			bars.push(mesh);
		}

		const animate = () => {
			if (analyserObj) {
				analyserObj.analyser.getByteFrequencyData(analyserObj.dataArray);
				const data = analyserObj.dataArray;
				const step = Math.floor(data.length / barsCount);
				for (let i = 0; i < barsCount; i++) {
					let sum = 0;
					for (let j = 0; j < step; j++) sum += data[i * step + j];
					const avg = sum / step / 255;
					const scaleY = Math.max(0.05, avg * 6);
					bars[i].scale.y = scaleY;
					bars[i].position.y = scaleY / 2;
					(bars[i].material as THREE.MeshStandardMaterial).emissiveIntensity = avg * 2;
				}
			}
			renderer.render(scene, camera);
			rafId = requestAnimationFrame(animate);
		};
		animate();

		const onResize = () => {
			const w = container.clientWidth;
			const h = container.clientHeight;
			renderer.setSize(w, h);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
		};
		window.addEventListener('resize', onResize);

		onDestroy(() => {
			if (rafId) cancelAnimationFrame(rafId);
			window.removeEventListener('resize', onResize);
			renderer.dispose();
			// cleanup scene children if needed
		});
	});
</script>

<div bind:this={container} class="visualizer-container"></div>

<style>
	:global(.visualizer-container) {
		width: 100%;
		height: 100%;
		background: transparent;
	}
</style>
