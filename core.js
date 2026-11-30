export const STALE_MS=750;
export function isStale(now,last,limit=STALE_MS){return now-last>limit}
export function fit(sourceWidth,sourceHeight,viewWidth,viewHeight,scale){const z=Math.min(viewWidth/sourceWidth,viewHeight/sourceHeight)*scale;return [sourceWidth*z/viewWidth,sourceHeight*z/viewHeight]}
export function frameRate(count,elapsed){return elapsed>0?count*1000/elapsed:0}
