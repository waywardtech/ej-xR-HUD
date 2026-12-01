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
// Lightweight session association: geometry and category only, never identity.
export function intersectionOverUnion(a,b){
 const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),right=Math.min(a.x+a.w,b.x+b.w),bottom=Math.min(a.y+a.h,b.y+b.h);
 const intersection=Math.max(0,right-x)*Math.max(0,bottom-y),union=a.w*a.h+b.w*b.h-intersection;
 return union>0?intersection/union:0;
}
export class SessionTracker{
 constructor({ttlMs=1500,minOverlap=.25}={}){this.ttlMs=ttlMs;this.minOverlap=minOverlap;this.reset()}
 reset(){this.tracks=[];this.nextId=1}
 update(detections,now){
  this.tracks=this.tracks.filter(t=>now-t.seenAt<=this.ttlMs&&now>=t.seenAt);
  const candidates=[];
  for(let i=0;i<this.tracks.length;i++)for(let j=0;j<detections.length;j++)if(this.tracks[i].category===detections[j].category){const overlap=intersectionOverUnion(this.tracks[i],detections[j]);if(overlap>=this.minOverlap)candidates.push({i,j,overlap})}
  candidates.sort((a,b)=>b.overlap-a.overlap||a.i-b.i||a.j-b.j);const usedTracks=new Set(),usedDetections=new Set(),assigned=new Map();
  for(const match of candidates)if(!usedTracks.has(match.i)&&!usedDetections.has(match.j)){usedTracks.add(match.i);usedDetections.add(match.j);assigned.set(match.j,this.tracks[match.i].id)}
  const observations=detections.map((d,i)=>({...d,id:assigned.get(i)??this.nextId++,seenAt:now}));
  const observed=new Set(observations.map(d=>d.id));this.tracks=[...this.tracks.filter(t=>!observed.has(t.id)),...observations];return observations;
 }
}
export class CenterDwell{
 constructor({dwellMs=2000,maxGapMs=1500}={}){this.dwellMs=dwellMs;this.maxGapMs=maxGapMs;this.reset()}
 reset(){this.id=null;this.since=null;this.lastSeen=null;this.selected=false}
 update(observations,now){
  const candidate=observations.filter(d=>d.x<=.5&&d.y<=.5&&d.x+d.w>=.5&&d.y+d.h>=.5).sort((a,b)=>a.w*a.h-b.w*b.h||b.score-a.score)[0];
  if(!candidate){this.reset();return this.snapshot(now)}
  if(this.id!==candidate.id||this.lastSeen===null||now<this.lastSeen||now-this.lastSeen>this.maxGapMs){this.id=candidate.id;this.since=now;this.selected=false}
  this.lastSeen=now;if(now-this.since>=this.dwellMs)this.selected=true;return this.snapshot(now);
 }
 expire(now){if(this.lastSeen!==null&&(now<this.lastSeen||now-this.lastSeen>this.maxGapMs))this.reset();return this.snapshot(now)}
 snapshot(now){return {id:this.id,selected:this.selected,progress:this.since===null?0:Math.min(1,Math.max(0,(now-this.since)/this.dwellMs))}}
}
