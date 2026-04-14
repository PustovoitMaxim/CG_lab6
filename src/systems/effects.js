import { FireworkSystem } from './FireworkSystem.js';
import { SparklerSystem } from './SparklerSystem.js';
import { SmokeSystem } from './SmokeSystem.js';
import { RainSystem } from './RainSystem.js';
import { CloudSystem } from './CloudSystem.js';

export const EffectFactory = {
    // Бенгальский огонь - фонтан искр из центра
    createSparkler(count) {
        console.log('[EffectFactory] Бенгальский огонь');
        return new SparklerSystem(count);
    },

    // Фейерверк - взрывы в разных точках
    createFirework(count) {
        console.log('[EffectFactory] Фейерверк');
        return new FireworkSystem(count);
    },

    // Дым - поднимающиеся серые клубы
    createSmoke(count) {
        console.log('[EffectFactory] Дым');
        return new SmokeSystem(count);
    },

    // Дождь - падающие капли
    createRain(count) {
        console.log('[EffectFactory] Дождь');
        return new RainSystem(count);
    },

    // Облака - плывущие по небу
    createClouds(count) {
        console.log('[EffectFactory] Облака');
        return new CloudSystem(count);
    },

    // Искры (магические) - кружащиеся разноцветные частицы
    // ВАЖНО: этот эффект нужно создать отдельно, если нужен
    // Пока убираем, так как SparklerSystem уже есть
};