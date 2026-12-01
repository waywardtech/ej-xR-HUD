// Selection for normalized, already-localized observations; no detector or identity inference.
export class DwellSelector {
  constructor({dwellMs=2000, expiryMs=500, radius=.08}={}) { this.dwellMs=dwellMs; this.expiryMs=expiryMs; this.radius=radius; this.reset(); }
  reset() { this.id=null; this.since=null; this.lastSeen=null; this.selected=false; }
  update(observation, now) {
    if (!observation || !Number.isFinite(observation.x) || !Number.isFinite(observation.y) || observation.id == null) {
      if (this.lastSeen !== null && now-this.lastSeen > this.expiryMs) this.reset();
      return this.snapshot(now);
    }
    if (this.lastSeen !== null && now-this.lastSeen > this.expiryMs) this.reset();
    const inside=Math.hypot(observation.x-.5, observation.y-.5)<=this.radius;
    if (!inside) { this.reset(); return this.snapshot(now); }
    if (this.id!==observation.id || this.since===null) { this.id=observation.id; this.since=now; this.selected=false; }
    this.lastSeen=now;
    if (now-this.since>=this.dwellMs) this.selected=true;
    return this.snapshot(now);
  }
  snapshot(now) { return {id:this.id, selected:this.selected, progress:this.since===null?0:Math.min(1,Math.max(0,(now-this.since)/this.dwellMs))}; }
}
