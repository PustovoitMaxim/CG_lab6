import * as THREE from 'three';

function createRainTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createLinearGradient(16, 0, 16, 32);
    gradient.addColorStop(0, 'rgba(136, 170, 255, 0.9)');
    gradient.addColorStop(1, 'rgba(100, 130, 200, 0.2)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

const rainTexture = createRainTexture();

export class RainSystem {
    constructor(maxParticles) {
        this.maxParticles = maxParticles;
        this.active = true;
        this.particles = [];
        this.activeParticleCount = 0;
        
        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.PointsMaterial({
            color: 0x88aaff,
            size: 0.08,
            map: rainTexture,
            transparent: true,
            blending: THREE.AdditiveBlending
        });
        
        this.positions = new Float32Array(maxParticles * 3);
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.mesh = new THREE.Points(this.geometry, this.material);
        
        console.log('[RainSystem] Создана');
        this._init();
    }
    
    _init() {
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: (Math.random() - 0.5) * 35,
                y: Math.random() * 10,
                z: (Math.random() - 0.5) * 35,
                vy: -6 - Math.random() * 6,
                life: 0.8 + Math.random() * 0.8,
                maxLife: 0.8 + Math.random() * 0.8
            });
            
            this.positions[i*3] = this.particles[i].x;
            this.positions[i*3+1] = this.particles[i].y;
            this.positions[i*3+2] = this.particles[i].z;
        }
        this.activeParticleCount = this.maxParticles;
        this.geometry.attributes.position.needsUpdate = true;
    }
    
    update(deltaTime) {
        if (!this.active) return;
        if (deltaTime > 0.033) deltaTime = 0.033;
        
        for (let i = 0; i < this.activeParticleCount; i++) {
            const p = this.particles[i];
            p.y += p.vy * deltaTime;
            
            if (p.y < -1) {
                p.x = (Math.random() - 0.5) * 35;
                p.z = (Math.random() - 0.5) * 35;
                p.y = 8 + Math.random() * 3;
                p.vy = -6 - Math.random() * 6;
            }
            
            this.positions[i*3] = p.x;
            this.positions[i*3+1] = p.y;
            this.positions[i*3+2] = p.z;
        }
        
        this.geometry.attributes.position.needsUpdate = true;
    }
    
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    }
}