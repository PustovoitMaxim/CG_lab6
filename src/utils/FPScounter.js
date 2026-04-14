export class FPSCounter {
    constructor(updateInterval = 2000) {
        this.fps = 60;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.history = [];
        this.updateInterval = updateInterval;
        this.lastLogTime = this.lastTime;
        this.onUpdate = null;
    }

    update() {
        const now = performance.now();
        const delta = now - this.lastTime;
        this.frameCount++;
        
        if (delta >= 1000) {
            this.fps = (this.frameCount * 1000) / delta;
            this.frameCount = 0;
            this.lastTime = now;
            
            if (this.onUpdate) this.onUpdate(Math.round(this.fps));
            
            if (now - this.lastLogTime >= this.updateInterval) {
                this.lastLogTime = now;
                this.history.push({ time: new Date().toLocaleTimeString(), fps: Math.round(this.fps) });
                if (this.history.length > 10) this.history.shift();
                console.table(this.history.slice(-5));
            }
        }
        return this.fps;
    }
}