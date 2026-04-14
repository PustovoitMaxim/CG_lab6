import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export let controls;

export function initControls(camera, renderer) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = false;
    controls.enableZoom = true;
    controls.target.set(0, 2.5, 0);
    return controls;
}