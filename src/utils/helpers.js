import * as THREE from 'three';

let starsObject = null;

export function addHelpers(scene) {
    const gridHelper = new THREE.GridHelper(20, 20, 0x88aaff, 0x335588);
    gridHelper.position.y = -0.5;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.35;
    scene.add(gridHelper);
}

export function addStars(scene) {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 800;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        starPositions[i * 3] = (Math.random() - 0.5) * 200;
        starPositions[i * 3 + 1] = (Math.random() - 0.5) * 80 + 10;
        starPositions[i * 3 + 2] = (Math.random() - 0.5) * 100 - 50;
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.6 });
    starsObject = new THREE.Points(starGeometry, starMaterial);
    scene.add(starsObject);
    return starsObject;
}

export function getStars() {
    return starsObject;
}