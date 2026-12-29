import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { colorForBlock } from './schema/colors';
import { isAir, type Schematic } from './schema/model';

export interface Viewer3DHandle {
	setSchematic(schematic: Schematic): void;
	setActiveLayer(layer: number | null): void;
	dispose(): void;
}

/** Small isometric voxel renderer. Imported dynamically so three.js never runs on the server. */
export function createViewer(host: HTMLElement): Viewer3DHandle {
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
	renderer.setClearColor(0x000000, 0);
	const canvas = renderer.domElement;
	canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab;';
	host.appendChild(canvas);

	const scene = new THREE.Scene();
	const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 2000);
	const controls = new OrbitControls(camera, canvas);
	controls.enableDamping = true;
	controls.dampingFactor = 0.12;
	controls.enablePan = false;
	controls.rotateSpeed = 0.8;
	controls.zoomSpeed = 0.9;

	scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2.4));
	const key = new THREE.DirectionalLight(0xffffff, 2.2);
	key.position.set(4, 7, 5);
	scene.add(key);
	const fill = new THREE.DirectionalLight(0xffffff, 0.8);
	fill.position.set(-5, 3, -4);
	scene.add(fill);

	const geometry = new THREE.BoxGeometry(0.97, 0.97, 0.97);
	const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
	const ghost = new THREE.Color(0xffffff);
	const dummy = new THREE.Object3D();
	const tint = new THREE.Color();

	let mesh: THREE.InstancedMesh | null = null;
	let baseColors: THREE.Color[] = [];
	let blockLayers: number[] = [];
	let activeLayer: number | null = null;
	let viewSize = 4;
	let frame = 0;
	let disposed = false;

	function paint() {
		if (!mesh) return;
		for (let i = 0; i < baseColors.length; i++) {
			tint.copy(baseColors[i]);
			// Layers other than the active one fade towards the white canvas.
			if (activeLayer !== null && blockLayers[i] !== activeLayer) tint.lerp(ghost, 0.74);
			mesh.setColorAt(i, tint);
		}
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
	}

	function resize() {
		const width = host.clientWidth;
		const height = host.clientHeight;
		if (!width || !height) return;
		renderer.setSize(width, height, false);
		const aspect = width / height;
		camera.left = -viewSize * aspect;
		camera.right = viewSize * aspect;
		camera.top = viewSize;
		camera.bottom = -viewSize;
		camera.updateProjectionMatrix();
	}

	const observer = new ResizeObserver(resize);
	observer.observe(host);

	function tick() {
		if (disposed) return;
		controls.update();
		renderer.render(scene, camera);
		frame = requestAnimationFrame(tick);
	}
	frame = requestAnimationFrame(tick);

	return {
		setSchematic(schematic) {
			if (mesh) {
				scene.remove(mesh);
				mesh.dispose();
				mesh = null;
			}
			const cells: { x: number; y: number; z: number; color: string }[] = [];
			for (let y = 0; y < schematic.layers.length; y++) {
				const layer = schematic.layers[y];
				for (let z = 0; z < layer.length; z++) {
					const row = layer[z];
					for (let x = 0; x < row.length; x++) {
						const block = schematic.palette[row[x]];
						if (!block || isAir(block)) continue;
						cells.push({ x, y, z, color: colorForBlock(block) });
					}
				}
			}

			mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, cells.length));
			mesh.count = cells.length;
			mesh.visible = cells.length > 0;
			baseColors = [];
			blockLayers = [];
			for (let i = 0; i < cells.length; i++) {
				const cell = cells[i];
				dummy.position.set(
					cell.x - schematic.width / 2 + 0.5,
					cell.y + 0.5,
					cell.z - schematic.depth / 2 + 0.5
				);
				dummy.updateMatrix();
				mesh.setMatrixAt(i, dummy.matrix);
				baseColors.push(new THREE.Color(cell.color));
				blockLayers.push(cell.y);
			}
			mesh.instanceMatrix.needsUpdate = true;
			scene.add(mesh);
			paint();

			const radius = Math.hypot(schematic.width, schematic.height, schematic.depth) / 2 || 1;
			viewSize = radius * 1.04;
			const center = new THREE.Vector3(0, schematic.height / 2, 0);
			const direction = new THREE.Vector3(1, 0.82, 1.1).normalize();
			camera.position.copy(center).addScaledVector(direction, radius * 4 + 5);
			camera.near = 0.1;
			camera.far = radius * 12 + 100;
			camera.zoom = 1;
			controls.target.copy(center);
			controls.update();
			resize();
		},
		setActiveLayer(layer) {
			activeLayer = layer;
			paint();
		},
		dispose() {
			disposed = true;
			cancelAnimationFrame(frame);
			observer.disconnect();
			controls.dispose();
			if (mesh) {
				scene.remove(mesh);
				mesh.dispose();
			}
			geometry.dispose();
			material.dispose();
			renderer.dispose();
			canvas.remove();
		}
	};
}
