export const STALE_MS=750;
export function isStale(now,last,limit=STALE_MS){return now-last>limit}
export function fit(sourceWidth,sourceHeight,viewWidth,viewHeight,scale){const z=Math.min(viewWidth/sourceWidth,viewHeight/sourceHeight)*scale;return [sourceWidth*z/viewWidth,sourceHeight*z/viewHeight]}
export function frameRate(count,elapsed){return elapsed>0?count*1000/elapsed:0}
export function relativeBrightness(rgba){
 if(!rgba||rgba.length===0||rgba.length%4!==0) return null;
 let total=0;for(let i=0;i<rgba.length;i+=4)total+=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2];
 return 100*total/(255*(rgba.length/4));
}
