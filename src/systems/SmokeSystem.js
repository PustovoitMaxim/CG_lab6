import * as THREE from 'three';

function createSmokeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, 128, 128);
    
    const centerX = 64, centerY = 64;
    
    // Рисуем реалистичную текстуру дыма
    for (let i = 0; i < 25; i++) {
        const offsetX = (Math.random() - 0.5) * 60;
        const offsetY = (Math.random() - 0.5) * 50;
        const radius = 18 + Math.random() * 28;
        
        const gradient = ctx.createRadialGradient(
            centerX + offsetX, centerY + offsetY, 0,
            centerX + offsetX, centerY + offsetY, radius
        );
        gradient.addColorStop(0, 'rgba(180, 180, 180, 0.7)');
        gradient.addColorStop(0.3, 'rgba(140, 140, 140, 0.5)');
        gradient.addColorStop(0.6, 'rgba(100, 100, 100, 0.25)');
        gradient.addColorStop(1, 'rgba(80, 80, 80, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX + offsetX, centerY + offsetY, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

const smokeTexture = createSmokeTexture();

export class SmokeSystem {
    constructor(maxParticles) {
        this.maxParticles = maxParticles;
        this.active = true;
        this.particles = [];
        this.activeParticleCount = 0;
        this.time = 0;
        
        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.PointsMaterial({
            color: 0xaaaaaa,
            size: 0.35,
            map: smokeTexture,
            transparent: true,
            opacity: 0.7,
            blending: THREE.NormalBlending
        });
        
        this.positions = new Float32Array(maxParticles * 3);
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.mesh = new THREE.Points(this.geometry, this.material);
        
        console.log('[SmokeSystem] Создана');
        this._init();
    }
    
    _init() {
        // Сразу создаём много частиц, чтобы сцена не была пустой
        for (let i = 0; i < this.maxParticles; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 2 + Math.random() * 5;
            
            this.particles.push({
                x: Math.cos(angle) * radius,
                y: Math.random() * 4,
                z: Math.sin(angle) * radius,
                vx: (Math.random() - 0.5) * 0.2,
                vy: 0.2 + Math.random() * 0.5,
                vz: (Math.random() - 0.5) * 0.2,
                life: 2 + Math.random() * 4,
                maxLife: 2 + Math.random() * 4,
                size: 0.2 + Math.random() * 0.25
            });
            
            this.positions[i*3] = this.particles[i].x;
            this.positions[i*3+1] = this.particles[i].y;
            this.positions[i*3+2] = this.particles[i].z;
        }
        this.activeParticleCount = this.maxParticles;
        this.geometry.attributes.position.needsUpdate = true;
        
        console.log(`[SmokeSystem] Создано ${this.activeParticleCount} частиц дыма`);
    }
    
    update(deltaTime) {
        if (!this.active) return;
        if (deltaTime > 0.033) deltaTime = 0.033;
        
        this.time += deltaTime;
        
        let writeIndex = 0;
        
        for (let i = 0; i < this.activeParticleCount; i++) {
            const p = this.particles[i];
            p.life -= deltaTime;
            
            if (p.life > 0) {
                // Подъём с ускорением
                p.vy += 0.08 * deltaTime;
                
                // Турбулентность
                p.vx += (Math.sin(this.time * 1.5 + p.y) * 0.1) * deltaTime;
                p.vz += (Math.cos(this.time * 1.5 + p.y) * 0.1) * deltaTime;
                
                p.x += p.vx * deltaTime;
                p.y += p.vy * deltaTime;
                p.z += p.vz * deltaTime;
                
                this.positions[writeIndex * 3] = p.x;
                this.positions[writeIndex * 3 + 1] = p.y;
                this.positions[writeIndex * 3 + 2] = p.z;
                
                this.particles[writeIndex] = p;
                writeIndex++;
            } else {
                // Перерождение умершей частицы
                const angle = Math.random() * Math.PI * 2;
                const radius = 1 + Math.random() * 3;
                
                p.x = Math.cos(angle) * radius;
                p.y = 0;
                p.z = Math.sin(angle) * radius;
                p.vx = (Math.random() - 0.5) * 0.25;
                p.vy = 0.2 + Math.random() * 0.6;
                p.vz = (Math.random() - 0.5) * 0.25;
                p.life = 2.5 + Math.random() * 4;
                p.maxLife = p.life;
                
                this.positions[writeIndex * 3] = p.x;
                this.positions[writeIndex * 3 + 1] = p.y;
                this.positions[writeIndex * 3 + 2] = p.z;
                
                this.particles[writeIndex] = p;
                writeIndex++;
            }
        }
        
        this.activeParticleCount = writeIndex;
        this.geometry.attributes.position.needsUpdate = true;
        
        // Плавное изменение прозрачности
        const opacity = 0.55 + Math.sin(this.time * 0.3) * 0.1;
        this.material.opacity = opacity;
    }
    
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    }
}