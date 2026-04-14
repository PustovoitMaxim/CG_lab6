import * as THREE from 'three';

// Создание текстуры для частиц
function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 200, 100, 0.9)');
    gradient.addColorStop(0.5, 'rgba(255, 80, 40, 0.6)');
    gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

const glowTexture = createGlowTexture();

export class ParticleSystem {
    constructor(count, options) {
        this.count = count;
        this.options = options;
        this.active = true;
        
        this.material = new THREE.PointsMaterial({
            color: options.color || 0xffaa66,
            size: options.size || 0.2,
            map: glowTexture,
            transparent: true,
            opacity: options.opacity || 0.95,
            blending: options.blending || THREE.AdditiveBlending,
            vertexColors: true
        });
        
        this.geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(count * 3);
        this.colorsBuffer = new Float32Array(count * 3);
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colorsBuffer, 3));
        
        this.mesh = new THREE.Points(this.geometry, this.material);
        
        this.particlesData = [];
        this._init();
    }
    
    _init() {
        const opts = this.options;
        
        for (let i = 0; i < this.count; i++) {
            let pos;
            if (opts.fixedEmitter) {
                pos = new THREE.Vector3(opts.fixedEmitter.x, opts.fixedEmitter.y, opts.fixedEmitter.z);
            } else {
                pos = new THREE.Vector3(
                    (Math.random() - 0.5) * (opts.positionRange?.x || 8),
                    Math.random() * (opts.positionRange?.y || 5) + (opts.positionRange?.yMin || 0),
                    (Math.random() - 0.5) * (opts.positionRange?.z || 8)
                );
            }
            
            const vel = opts.velocityFunc ? opts.velocityFunc(pos, i) : new THREE.Vector3(0, 0, 0);
            const life = opts.lifeFunc ? opts.lifeFunc() : 1.0;
            const color = opts.color || 0xffaa66;
            
            this.particlesData.push({
                position: pos,
                velocity: vel,
                life: life,
                maxLife: life,
                color: color
            });
        }
        
        this._updateBuffers();
        console.log(`[ParticleSystem] Инициализировано ${this.particlesData.length} частиц`);
    }
    
    _updateBuffers() {
        for (let i = 0; i < this.particlesData.length; i++) {
            const p = this.particlesData[i];
            this.positions[i*3] = p.position.x;
            this.positions[i*3+1] = p.position.y;
            this.positions[i*3+2] = p.position.z;
            
            const lifeFactor = Math.max(0, p.life / p.maxLife);
            const color = new THREE.Color(p.color);
            this.colorsBuffer[i*3] = color.r * lifeFactor;
            this.colorsBuffer[i*3+1] = color.g * lifeFactor;
            this.colorsBuffer[i*3+2] = color.b * lifeFactor;
        }
        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.color.needsUpdate = true;
    }
    
    update(deltaTime) {
        if (!this.active) return;
        
        const opts = this.options;
        
        for (let i = 0; i < this.particlesData.length; i++) {
            const p = this.particlesData[i];
            
            if (p.life <= 0 && opts.isContinuous && opts.resetFunc) {
                opts.resetFunc(p, i);
            }
            
            if (opts.physicsUpdate) {
                opts.physicsUpdate(p, deltaTime);
            } else {
                p.position.x += p.velocity.x * deltaTime;
                p.position.y += p.velocity.y * deltaTime;
                p.position.z += p.velocity.z * deltaTime;
            }
            
            p.life -= deltaTime;
            
            this.positions[i*3] = p.position.x;
            this.positions[i*3+1] = p.position.y;
            this.positions[i*3+2] = p.position.z;
            
            const lifeFactor = Math.max(0, p.life / p.maxLife);
            const color = new THREE.Color(p.color);
            this.colorsBuffer[i*3] = color.r * lifeFactor;
            this.colorsBuffer[i*3+1] = color.g * lifeFactor;
            this.colorsBuffer[i*3+2] = color.b * lifeFactor;
        }
        
        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.color.needsUpdate = true;
    }
    
    dispose() {
        this.geometry.dispose();
        this.material.dispose();
        if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    }
}
