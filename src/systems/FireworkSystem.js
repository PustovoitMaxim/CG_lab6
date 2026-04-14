import * as THREE from 'three';

function createFireworkTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.15, 'rgba(255, 200, 100, 0.95)');
    gradient.addColorStop(0.35, 'rgba(255, 80, 40, 0.7)');
    gradient.addColorStop(0.6, 'rgba(255, 0, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

const fireworkTexture = createFireworkTexture();

export class FireworkSystem {
    constructor(maxParticles) {
        this.maxParticles = maxParticles;
        this.active = true;
        this.particles = [];
        
        this.colors = [
            0xff3333, 0xff5533, 0xff7733, 0xff9933, 0xffcc33,
            0xffff33, 0x33ff33, 0x33ff99, 0x33ffcc, 0x33ccff,
            0x3399ff, 0x3366ff, 0x9933ff, 0xcc33ff, 0xff33ff,
            0xff3399, 0xff6699, 0x66ff99, 0x99ff66
        ];
        
        this.timeSinceLastExplosion = 0;
        this.explosionInterval = 2.2; // Интервал между взрывами (сек)
        this.particlesPerExplosion = 700; // Частиц на взрыв
        
        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.32,
            map: fireworkTexture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            vertexColors: true
        });
        
        this.positions = new Float32Array(maxParticles * 3);
        this.colorsBuffer = new Float32Array(maxParticles * 3);
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colorsBuffer, 3));
        
        this.mesh = new THREE.Points(this.geometry, this.material);
        this.activeParticleCount = 0;
        
        console.log('[FireworkSystem] Создана (медленный фейерверк)');
    }
    
    addExplosion(x = null, z = null) {
        const posX = x !== null ? x : (Math.random() - 0.5) * 16;
        const posZ = z !== null ? z : (Math.random() - 0.5) * 16;
        const posY = 2.5 + Math.random() * 5;
        
        console.log(`💥 Взрыв: (${posX.toFixed(1)}, ${posZ.toFixed(1)}) - высота ${posY.toFixed(1)}`);
        
        // Выбираем основной цвет для этого взрыва
        const mainColor = this.colors[Math.floor(Math.random() * this.colors.length)];
        
        for (let i = 0; i < this.particlesPerExplosion; i++) {
            // Случайное направление - полусфера (вверх и в стороны)
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(1 - Math.random() * 0.8); // 0-60 градусов от вертикали
            const speed = 4 + Math.random() * 7; // Медленнее разлёт
            
            const vx = Math.sin(phi) * Math.cos(theta) * speed;
            const vy = Math.sin(phi) * Math.sin(theta) * speed + 2.5;
            const vz = Math.cos(phi) * speed;
            
            // ДОЛГОЕ время жизни - 1.5-2.5 секунды
            const life = 1.5 + Math.random() * 1.2;
            
            // Цвет с вариациями от основного
            let color;
            if (Math.random() > 0.7) {
                color = this.colors[Math.floor(Math.random() * this.colors.length)];
            } else {
                color = mainColor;
            }
            
            const particle = {
                x: posX,
                y: posY,
                z: posZ,
                vx: vx,
                vy: vy,
                vz: vz,
                life: life,
                maxLife: life,
                color: color
            };
            
            if (this.activeParticleCount < this.maxParticles) {
                this.particles[this.activeParticleCount] = particle;
                this.activeParticleCount++;
            }
        }
    }
    
    update(deltaTime) {
        if (!this.active) return;
        if (deltaTime > 0.033) deltaTime = 0.033;
        
        let writeIndex = 0;
        
        for (let i = 0; i < this.activeParticleCount; i++) {
            const p = this.particles[i];
            
            // Уменьшаем жизнь
            p.life -= deltaTime;
            
            if (p.life > 0) {
                // СЛАБАЯ гравитация - частицы медленно падают
                p.vy -= 3.5 * deltaTime;
                p.vx *= 0.99;
                p.vz *= 0.99;
                
                p.x += p.vx * deltaTime;
                p.y += p.vy * deltaTime;
                p.z += p.vz * deltaTime;
                
                this.positions[writeIndex * 3] = p.x;
                this.positions[writeIndex * 3 + 1] = p.y;
                this.positions[writeIndex * 3 + 2] = p.z;
                
                // Плавное затухание цвета
                const lifeFactor = p.life / p.maxLife;
                const brightness = Math.pow(lifeFactor, 1.2); // Медленное затухание
                const color = new THREE.Color(p.color);
                
                this.colorsBuffer[writeIndex * 3] = color.r * brightness;
                this.colorsBuffer[writeIndex * 3 + 1] = color.g * brightness;
                this.colorsBuffer[writeIndex * 3 + 2] = color.b * brightness;
                
                this.particles[writeIndex] = p;
                writeIndex++;
            }
        }
        
        this.activeParticleCount = writeIndex;
        
        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.color.needsUpdate = true;
        
        // Добавляем новые взрывы
        this.timeSinceLastExplosion += deltaTime;
        if (this.timeSinceLastExplosion >= this.explosionInterval) {
            this.timeSinceLastExplosion = 0;
            const count = 1 + Math.floor(Math.random() * 2);
            for (let i = 0; i < count; i++) {
                // Небольшая задержка между взрывами
                setTimeout(() => {
                    if (this.active) this.addExplosion();
                }, i * 200);
            }
        }
    }
    
    addCustomExplosion(x, z) {
        this.addExplosion(x, z);
    }
    
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    }
}