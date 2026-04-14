import * as THREE from 'three';

// Создание яркой текстуры для искр
function createSparklerTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');      // Ярко-белое ядро
    gradient.addColorStop(0.15, 'rgba(255, 255, 200, 0.95)');
    gradient.addColorStop(0.35, 'rgba(255, 220, 150, 0.7)');
    gradient.addColorStop(0.6, 'rgba(255, 180, 100, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 150, 80, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

const sparklerTexture = createSparklerTexture();

export class SparklerSystem {
    constructor(maxParticles) {
        this.maxParticles = maxParticles;
        this.active = true;
        this.particles = [];
        
        // Фиксированная точка эмиттера (центр сцены)
        this.emitterX = 0;
        this.emitterY = 0.1;
        this.emitterZ = 0;
        
        // Параметры фонтана - много искр во все стороны
        this.particlesPerSecond = 1500;
        this.timeSinceLastEmission = 0;
        
        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.PointsMaterial({
            color: 0xffdd99,
            size: 0.18,
            map: sparklerTexture,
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
        
        console.log('[SparklerSystem] Бенгальский огонь создан - сферический разлёт искр');
    }
    
    // Создание новых искр - разлетаются во все стороны
    emitParticles(count) {
        for (let i = 0; i < count && this.activeParticleCount < this.maxParticles; i++) {
            // Случайное направление ПО ВСЕМУ СФЕРЕ (а не только вверх)
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = 2.5 + Math.random() * 4.5; // Скорость разлёта
            
            const vx = Math.sin(phi) * Math.cos(theta) * speed;
            const vy = Math.sin(phi) * Math.sin(theta) * speed;
            const vz = Math.cos(phi) * speed;
            
            // Время жизни искры
            const life = 0.5 + Math.random() * 0.7;
            
            // Цвет: белый, бело-жёлтый, жёлтый (температура горения)
            const colorRand = Math.random();
            if (colorRand < 0.7) {
                // Бело-жёлтый (основной)
                this.particles[this.activeParticleCount] = {
                    x: this.emitterX, y: this.emitterY, z: this.emitterZ,
                    vx: vx, vy: vy, vz: vz,
                    life: life, maxLife: life,
                    r: 1.0, g: 0.95, b: 0.7  // Бело-жёлтый
                };
            } else if (colorRand < 0.85) {
                // Ярко-белый (перекалённые искры)
                this.particles[this.activeParticleCount] = {
                    x: this.emitterX, y: this.emitterY, z: this.emitterZ,
                    vx: vx, vy: vy, vz: vz,
                    life: life, maxLife: life,
                    r: 1.0, g: 1.0, b: 0.9  // Ярко-белый
                };
            } else {
                // Жёлто-оранжевый (подгоревшие искры)
                this.particles[this.activeParticleCount] = {
                    x: this.emitterX, y: this.emitterY, z: this.emitterZ,
                    vx: vx, vy: vy, vz: vz,
                    life: life, maxLife: life,
                    r: 1.0, g: 0.8, b: 0.4  // Жёлто-оранжевый
                };
            }
            this.activeParticleCount++;
        }
    }
    
    update(deltaTime) {
        if (!this.active) return;
        if (deltaTime > 0.033) deltaTime = 0.033;
        
        // Добавляем новые частицы
        this.timeSinceLastEmission += deltaTime;
        const emitTarget = this.particlesPerSecond * deltaTime;
        if (emitTarget >= 1 || this.timeSinceLastEmission > 0.03) {
            const emitCount = Math.min(
                Math.floor(emitTarget) + 2,
                this.maxParticles - this.activeParticleCount
            );
            if (emitCount > 0) {
                this.emitParticles(emitCount);
                this.timeSinceLastEmission = 0;
            }
        }
        
        // Обновляем все частицы и удаляем мёртвые
        let writeIndex = 0;
        
        for (let i = 0; i < this.activeParticleCount; i++) {
            const p = this.particles[i];
            
            // Уменьшаем жизнь
            p.life -= deltaTime;
            
            if (p.life > 0) {
                // Слабая гравитация (искры лёгкие)
                p.vy -= 2.5 * deltaTime;
                // Сопротивление воздуха
                p.vx *= 0.98;
                p.vy *= 0.98;
                p.vz *= 0.98;
                
                p.x += p.vx * deltaTime;
                p.y += p.vy * deltaTime;
                p.z += p.vz * deltaTime;
                
                // Сохраняем в буфер
                this.positions[writeIndex * 3] = p.x;
                this.positions[writeIndex * 3 + 1] = p.y;
                this.positions[writeIndex * 3 + 2] = p.z;
                
                // Цвет с затуханием (остывание)
                const lifeFactor = p.life / p.maxLife;
                
                // По мере остывания: белый -> жёлтый -> оранжевый -> красный -> тёмный
                if (lifeFactor > 0.7) {
                    // Ярко-белый
                    this.colorsBuffer[writeIndex * 3] = p.r;
                    this.colorsBuffer[writeIndex * 3 + 1] = p.g;
                    this.colorsBuffer[writeIndex * 3 + 2] = p.b;
                } else if (lifeFactor > 0.4) {
                    // Жёлто-оранжевый
                    const t = (lifeFactor - 0.4) / 0.3;
                    this.colorsBuffer[writeIndex * 3] = 1.0;
                    this.colorsBuffer[writeIndex * 3 + 1] = 0.7 + t * 0.2;
                    this.colorsBuffer[writeIndex * 3 + 2] = 0.3 + t * 0.2;
                } else if (lifeFactor > 0.15) {
                    // Красноватый (догорающие искры)
                    const t = lifeFactor / 0.4;
                    this.colorsBuffer[writeIndex * 3] = 0.8 * t;
                    this.colorsBuffer[writeIndex * 3 + 1] = 0.3 * t;
                    this.colorsBuffer[writeIndex * 3 + 2] = 0.1 * t;
                } else {
                    // Почти погасли
                    this.colorsBuffer[writeIndex * 3] = 0.3 * lifeFactor;
                    this.colorsBuffer[writeIndex * 3 + 1] = 0.1 * lifeFactor;
                    this.colorsBuffer[writeIndex * 3 + 2] = 0;
                }
                
                this.particles[writeIndex] = p;
                writeIndex++;
            }
        }
        
        // Обновляем количество живых частиц
        this.activeParticleCount = writeIndex;
        
        // Обновляем буферы
        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.color.needsUpdate = true;
    }
    
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    }
}