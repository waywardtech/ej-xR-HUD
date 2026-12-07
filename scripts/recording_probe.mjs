// Runs the production recorder against synthetic WebGL and HUD canvases.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const runs=Number(process.env.PROBE_RUNS||1);
const concurrency=Number(process.env.PROBE_CONCURRENCY||1);
if(!Number.isInteger(runs)||runs<1||runs>20)throw Error('PROBE_RUNS must be between 1 and 20');
if(!Number.isInteger(concurrency)||concurrency<1||concurrency>8)throw Error('PROBE_CONCURRENCY must be between 1 and 8');
const recorderModule=await readFile(new URL('../recording.js',import.meta.url));
const server=http.createServer((req,res)=>{
  if(req.url==='/recording.js'){
    res.setHeader('Content-Type','text/javascript');
    res.end(recorderModule);
  }else res.end('<!doctype html><title>Recorder probe</title>');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser;
let failures=0;
try{
  browser=await chromium.launch({
    executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless:true,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding']
  });
  for(let first=1;first<=runs;first+=concurrency){
    const batch=await Promise.allSettled(Array.from({length:Math.min(concurrency,runs-first+1)},async(_,index)=>{
      const page=await browser.newPage({viewport:{width:1280,height:720}});
      try{
        await page.goto(url);
        const result=await page.evaluate(async()=>{
          const {HudRecorder}=await import('/recording.js');
          const scene=document.createElement('canvas'),hud=document.createElement('canvas');
          for(const canvas of [scene,hud]){canvas.width=1280;canvas.height=720}
          const gl=scene.getContext('webgl',{preserveDrawingBuffer:false});
          if(!gl)throw Error('WebGL unavailable');
          const overlay=hud.getContext('2d');
          let status,draws=0,firstDrawMs=null,startupMs=null,resolveClip;
          const clip=new Promise(resolve=>{resolveClip=resolve});
          const requested=performance.now();
          const recorder=new HudRecorder({
            onStatus(message){
              status=message;
              if(message==='RECORDING · VIDEO ONLY')startupMs=Math.round(performance.now()-requested);
            },
            onReady:resolveClip
          });
          recorder.start(scene.width,scene.height,2500,960);
          const track=recorder.stream.getVideoTracks()[0];
          let next;
          function draw(now){
            if(firstDrawMs===null)firstDrawMs=Math.round(performance.now()-requested);
            gl.clearColor(draws++%2?.8:.4,.05,.03,1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            overlay.fillStyle='#ffb29c';
            overlay.fillRect(20+draws%50,20,80,8);
            recorder.frame(scene,hud,now);
            next=requestAnimationFrame(draw);
          }
          next=requestAnimationFrame(draw);
          const blob=await clip;
          cancelAnimationFrame(next);
          let decodedFrames=0;
          if(blob?.size){
            const video=document.createElement('video'),src=URL.createObjectURL(blob);
            video.muted=true;video.playsInline=true;video.src=src;
            decodedFrames=await new Promise(resolve=>{
              let frames=0;
              const timer=setTimeout(done,8000);
              function done(){clearTimeout(timer);video.pause();resolve(frames)}
              function next(){video.requestVideoFrameCallback(()=>++frames>=2?done():next())}
              video.onended=done;video.onerror=done;
              next();video.play().catch(done);
            });
            URL.revokeObjectURL(src);
          }
          return {startupMs,firstDrawMs,draws,submittedFrames:recorder.submittedFrames,
            bytes:blob?.size||0,decodedFrames,trackState:track.readyState,status};
        });
        return {run:first+index,...result};
      }finally{await page.close()}
    }));
    for(const item of batch){
      if(item.status==='rejected'){console.error(item.reason);failures++;continue}
      const result=item.value;
      console.log(JSON.stringify(result));
      if(result.startupMs===null||result.decodedFrames<2||result.trackState!=='ended')failures++;
    }
  }
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
if(failures)process.exitCode=1;
