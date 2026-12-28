"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RailRound = void 0;
exports.readLevel = readLevel;
// Own plain data after releasing the JsonAsset. A short pattern can serve a long route.
function readLevel(value) {
    const level = value;
    if (!level ||
        !Array.isArray(level.sequence) || !level.sequence.length ||
        level.sequence.some(lane => lane !== 0 && lane !== 1) ||
        typeof level.trains !== 'number' || !Number.isSafeInteger(level.trains) || level.trains < 1 ||
        typeof level.seconds !== 'number' || !Number.isSafeInteger(level.seconds) || level.seconds < 0)
        throw Error('轨道关卡数据不完整');
    return { sequence: level.sequence.slice(), trains: level.trains, seconds: level.seconds };
}
class RailRound {
    constructor(level) {
        this.level = level;
        this.lane = 0;
        this.count = 0;
        this.progress = 0;
        this.elapsed = 0;
        this.waiting = false;
        this.phase = 'go';
        this.lockAt = .55;
        // The first twelve arrivals accelerate, then the speed stays constant.
        let duration = Math.max(0, level.trains - 12) / .8;
        for (let i = 0; i < Math.min(level.trains, 12); i++)
            duration += 1 / (.32 + i * .04);
        // Timed levels leave at least a quarter of the budget for dispatching the next train.
        this.pace = level.seconds ? Math.max(1, duration / (level.seconds * .75)) : 1;
    }
    get target() { return this.level.sequence[Math.min(this.count, this.level.trains - 1) % this.level.sequence.length]; }
    get canSwitch() { return this.phase === 'go' && !this.waiting && this.progress < this.lockAt; }
    get left() { return Math.max(0, this.level.seconds - this.elapsed); }
    press() {
        if (this.phase !== 'go')
            return;
        if (this.waiting)
            this.waiting = false;
        else if (this.canSwitch)
            this.lane = 1 - this.lane;
    }
    advance(dt) {
        if (this.phase !== 'go' || !Number.isFinite(dt) || dt <= 0)
            return;
        const duration = Math.min(dt, this.level.seconds ? this.left : dt);
        let remaining = duration;
        while (remaining > 0 && this.phase === 'go') {
            if (this.waiting) {
                this.elapsed += remaining;
                break;
            }
            const speed = Math.min(.8, .32 + this.count * .04) * this.pace;
            const untilStation = (1 - this.progress) / speed;
            if (remaining < untilStation) {
                this.progress += remaining * speed;
                this.elapsed += remaining;
                break;
            }
            this.elapsed += untilStation;
            remaining -= untilStation;
            this.progress = 1;
            if (this.lane !== this.target)
                this.phase = 'lost';
            else if (++this.count === this.level.trains)
                this.phase = 'won';
            else {
                this.progress = 0;
                this.waiting = this.level.seconds > 0;
            }
        }
        if (this.phase === 'go' && this.level.seconds && this.left < 1e-8)
            this.phase = 'timeout';
    }
}
exports.RailRound = RailRound;
