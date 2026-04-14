import * as THREE from 'three';

function createCloudTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    // Рисуем пушистую текстуру облака
    ctx.clearRect(0, 0, 128, 128);
    
    // Несколько кругов для пушистости
    const centerX = 64, centerY = 64;
    
    for (let i = 0; i < 30; i++) {
        const offsetX = (Math.random() - 0.5) * 40;
        const offsetY = (Math.random() - 0.5) * 30;
        const radius = 20 + Math.random() * 25;
        
        const gradient = ctx.createRadialGradient(
            centerX + offsetX, centerY + offsetY, 0,
            centerX + offsetX, centerY + offsetY, radius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        gradient.addColorStop(0.4, 'rgba(240, 245, 255, 0.7)');
        gradient.addColorStop(0.7, 'rgba(200, 215, 240, 0.3)');
        gradient.addColorStop(1, 'rgba(180, 200, 230, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX + offsetX, centerY + offsetY, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

const cloudTexture = createCloudTexture();

export class CloudSystem {
    constructor(maxParticles) {
        this.maxParticles = maxParticles;
        this.active = true;
        this.particles = [];
        this.activeParticleCount = 0;
        this.time = 0;
        
        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.PointsMaterial({
            color: 0xeef4ff,
            size: 0.45,
            map: cloudTexture,
            transparent: true,
            opacity: 0.6,
            blending: THREE.NormalBlending
        });
        
        this.positions = new Float32Array(maxParticles * 3);
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.mesh = new THREE.Points(this.geometry, this.material);
        
        console.log('[CloudSystem] Создана (реалистичные облака)');
        this._init();
    }
    
    _init() {
        for (let i = 0; i < this.maxParticles; i++) {
            // Облака распределены по всей сцене, но выше
            const angle = Math.random() * Math.PI * 2;
            const radius = 8 + Math.random() * 14;
            
            this.particles.push({
                x: Math.cos(angle) * radius,
                y: 3.5 + Math.random() * 4,
                z: Math.sin(angle) * radius,
                vx: 0.3 + Math.random() * 0.7, // скорость движения
                vz: (Math.random() - 0.5) * 0.4,
                size: 0.3 + Math.random() * 0.35,
                opacity: 0.4 + Math.random() * 0.4,
                pulseSpeed: 0.5 + Math.random() * 1.5,
                pulseOffset: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.5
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
        
        this.time += deltaTime;
        
        // Плавное изменение размера облаков (пульсация)
        const pulse = 0.35 + Math.sin(this.time * 0.3) * 0.05;
        this.material.size = pulse;
        
        for (let i = 0; i < this.activeParticleCount; i++) {
            const p = this.particles[i];
            
            // Движение облаков
            p.x += p.vx * deltaTime;
            p.z += p.vz * deltaTime;
            
            // Зацикливание - облака появляются с другой стороны
            if (p.x > 22) p.x = -22;
            if (p.x < -22) p.x = 22;
            if (p.z > 22) p.z = -22;
            if (p.z < -22) p.z = 22;
            
            // Лёгкое покачивание вверх-вниз
            p.y += Math.sin(this.time * 0.5 + p.x) * 0.1 * deltaTime;
            p.y = Math.min(7, Math.max(2.5, p.y));
            
            this.positions[i*3] = p.x;
            this.positions[i*3+1] = p.y;
            this.positions[i*3+2] = p.z;
        }
        
        this.geometry.attributes.position.needsUpdate = true;
        
        // Плавное изменение прозрачности
        const opacity = 0.5 + Math.sin(this.time * 0.2) * 0.1;
        this.material.opacity = opacity;
    }
    
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    }
}