export const STALE_MS=750;
export function isStale(now,last,limit=STALE_MS){return now-last>limit}
export function fit(sourceWidth,sourceHeight,viewWidth,viewHeight,scale){const z=Math.min(viewWidth/sourceWidth,viewHeight/sourceHeight)*scale;return [sourceWidth*z/viewWidth,sourceHeight*z/viewHeight]}
export function frameRate(count,elapsed){return elapsed>0?count*1000/elapsed:0}
export function relativeBrightness(rgba){
 if(!rgba||rgba.length===0||rgba.length%4!==0) return null;
 let total=0;for(let i=0;i<rgba.length;i+=4)total+=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2];
 return 100*total/(255*(rgba.length/4));
}
export function imageLevels(rgba,width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||!rgba||rgba.length!==width*height*4)return null;
 const cw=Math.max(1,Math.floor(width/4)),ch=Math.max(1,Math.floor(height/4));
 const x0=Math.floor((width-cw)/2),y0=Math.floor((height-ch)/2),sum=[0,0,0],center=[0,0,0],bins=Array(8).fill(0),centerBins=Array(8).fill(0);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2];
  sum[0]+=r;sum[1]+=g;sum[2]+=b;
  const bucket=Math.min(7,Math.floor(((.2126*r+.7152*g+.0722*b)/255)*8));bins[bucket]++;
  if(x>=x0&&x<x0+cw&&y>=y0&&y<y0+ch){center[0]+=r;center[1]+=g;center[2]+=b;centerBins[bucket]++}
 }
 const convert=(a,n)=>{const rgb=a.map(v=>100*v/(n*255));return {rgb,brightness:.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}};
 return {frame:convert(sum,width*height),center:convert(center,cw*ch),histogram:bins.map(v=>v/(width*height)),centerHistogram:centerBins.map(v=>v/(cw*ch))};
}
export function audioRms(samples){if(!samples||!samples.length)return null;let sum=0;for(const sample of samples){const value=(sample-128)/128;sum+=value*value}return Math.min(100,100*Math.sqrt(sum/samples.length))}
