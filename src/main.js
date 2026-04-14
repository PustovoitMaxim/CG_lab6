import { initScene, scene, camera, renderer, pointLight } from './core/scene.js';
import { initControls, controls } from './core/controls.js';
import { addHelpers, addStars } from './utils/helpers.js';
import { EffectFactory } from './systems/effects.js';
import { FPSCounter } from './utils/FPSCounter.js';

// Инициализация
initScene();
initControls(camera, renderer);
addHelpers(scene);
const starsObj = addStars(scene);

// Система частиц
let currentParticleSystem = null;
const PARTICLE_COUNT = 10000;

function switchEffect(effectName) {
    console.log(`\n========== СМЕНА ЭФФЕКТА НА: ${effectName} ==========`);
    
    // Полностью удаляем старую систему
    if (currentParticleSystem) {
        console.log('[Main] Удаление старой системы');
        if (currentParticleSystem.dispose) {
            currentParticleSystem.dispose();
        }
        currentParticleSystem = null;
    }
    
    // Создаём новую систему
    switch (effectName) {
        case 'sparkler':
            currentParticleSystem = EffectFactory.createSparkler(PARTICLE_COUNT);
            break;
        case 'firework':
            currentParticleSystem = EffectFactory.createFirework(PARTICLE_COUNT);
            break;
        case 'smoke':
            currentParticleSystem = EffectFactory.createSmoke(PARTICLE_COUNT);
            break;
        case 'rain':
            currentParticleSystem = EffectFactory.createRain(PARTICLE_COUNT);
            break;
        case 'clouds':
            currentParticleSystem = EffectFactory.createClouds(PARTICLE_COUNT);
            break;
        default:
            currentParticleSystem = EffectFactory.createSparkler(PARTICLE_COUNT);
    }
    
    if (currentParticleSystem && currentParticleSystem.mesh) {
        scene.add(currentParticleSystem.mesh);
        console.log('[Main] Система добавлена на сцену');
    } else if (currentParticleSystem) {
        console.log('[Main] Система создана');
    } else {
        console.error('[Main] ОШИБКА: система не создалась');
    }
}

// FPS счётчик
const fpsCounter = new FPSCounter(2000);
fpsCounter.onUpdate = (fps) => {
    document.getElementById('fpsPanel').innerHTML = `FPS: ${fps} <span style="color:#ffaa66">| Частиц: ${PARTICLE_COUNT}</span>`;
};

// Кнопки (без кнопки для искр, так как эффект дублируется)
document.getElementById('btnSparkler').addEventListener('click', () => switchEffect('sparkler'));
document.getElementById('btnSmoke').addEventListener('click', () => switchEffect('smoke'));
document.getElementById('btnRain').addEventListener('click', () => switchEffect('rain'));
document.getElementById('btnClouds').addEventListener('click', () => switchEffect('clouds'));
document.getElementById('btnFirework').addEventListener('click', () => switchEffect('firework'));

// Убираем кнопку sparkles, так как её нет в фабрике
// document.getElementById('btnSparkles') - удалить из HTML или скрыть

// Стартовый эффект
switchEffect('sparkler');

// Анимация
let lastTime = performance.now();

function animateLights(time) {
    pointLight.intensity = 0.6 + Math.sin(time * 0.003) * 0.3;
}

function animate() {
    const now = performance.now();
    let delta = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    if (delta <= 0) delta = 0.016;
    
    fpsCounter.update();
    
    if (currentParticleSystem && currentParticleSystem.update) {
        currentParticleSystem.update(delta);
    }
    
    if (starsObj) starsObj.rotation.y += 0.0005;
    animateLights(now);
    
    controls.update();
    renderer.render(scene, camera);
    
    requestAnimationFrame(animate);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

console.log("=== СИСТЕМА ЧАСТИЦ ЗАПУЩЕНА ===");
console.log("=== ДОСТУПНЫЕ ЭФФЕКТЫ: Бенгальский огонь, Фейерверк, Дым, Дождь, Облака ===");