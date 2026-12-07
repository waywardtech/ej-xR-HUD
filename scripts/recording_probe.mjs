// Runs the production recorder against synthetic WebGL and HUD canvases.
import http from 'node:http';
import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const runs=Number(process.env.PROBE_RUNS||1);
const size=Number(process.env.PROBE_SIZE||960);
const renderSize=Number(process.env.PROBE_RENDER_SIZE||1280);
if(![640,960,1280].includes(renderSize))throw Error('PROBE_RENDER_SIZE must be 640, 960 or 1280');
const renderFps=Number(process.env.PROBE_RENDER_FPS||60);
if(![15,30,60].includes(renderFps))throw Error('PROBE_RENDER_FPS must be 15, 30 or 60');
const ffprobe=process.env.PROBE_FFPROBE;
const durationMs=Number(process.env.PROBE_DURATION_MS||2500);
if(!Number.isInteger(durationMs)||durationMs<1000||durationMs>30000)throw Error('PROBE_DURATION_MS must be between 1000 and 30000');
const toleranceMs=250;
if(![640,960,1280].includes(size))throw Error('PROBE_SIZE must be 640, 960 or 1280');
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
        const result=await page.evaluate(async({size,renderSize,renderFps,durationMs,independent})=>{
          const {HudRecorder}=await import('/recording.js');
          const scene=document.createElement('canvas'),hud=document.createElement('canvas');
          for(const canvas of [scene,hud]){canvas.width=renderSize;canvas.height=Math.round(renderSize*9/16)}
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
          recorder.start(scene.width,scene.height,durationMs,size);
          const track=recorder.stream.getVideoTracks()[0];
          const mimeType=recorder.recorder.mimeType;
          let next,lastDraw=-Infinity;
          function draw(now){
            next=requestAnimationFrame(draw);
            if(now-lastDraw<1000/renderFps-1)return;
            lastDraw=now;
            if(firstDrawMs===null)firstDrawMs=Math.round(performance.now()-requested);
            gl.clearColor(draws++%2?.8:.4,.05,.03,1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            overlay.fillStyle='#ffb29c';
            overlay.fillRect(20+draws%50,20,80,8);
            recorder.frame(scene,hud,now);
          }
          next=requestAnimationFrame(draw);
          const blob=await clip;
          cancelAnimationFrame(next);
          let decodedFrames=0;
          if(blob?.size&&!independent){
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
          return {startupMs,firstDrawMs,mimeType,draws,submittedFrames:recorder.submittedFrames,
            bytes:blob?.size||0,decodedFrames,trackState:track.readyState,status,
            payload:independent&&blob?.size?Array.from(new Uint8Array(await blob.arrayBuffer())):null};
        },{size,renderSize,renderFps,durationMs,independent:Boolean(ffprobe)});
        return {run:first+index,size,renderSize,renderFps,requestedDurationMs:durationMs,...result};
      }finally{await page.close()}
    }));
    for(const item of batch){
      if(item.status==='rejected'){console.error(item.reason);failures++;continue}
      const result=item.value;
      const {payload,...summary}=result;
      if(payload){
        const probe=spawnSync(ffprobe,['-v','error','-select_streams','v:0','-show_frames',
          '-show_entries','frame=best_effort_timestamp_time,duration_time','-of','json','pipe:0'],
          {input:Buffer.from(payload),encoding:'utf8',timeout:8000,windowsHide:true});
        if(probe.status===0){
          const frames=(JSON.parse(probe.stdout).frames||[])
            .map(frame=>({time:Number(frame.best_effort_timestamp_time),duration:Number(frame.duration_time)}))
            .filter(frame=>Number.isFinite(frame.time)).sort((a,b)=>a.time-b.time);
          const last=frames.at(-1);
          summary.decodedFrames=frames.length;
          summary.mediaSpanMs=frames.length>1?Math.round((last.time-frames[0].time)*1000):0;
          summary.decodedDurationMs=summary.mediaSpanMs+Math.round((last?.duration||0)*1000);
          summary.shortfallMs=durationMs-summary.decodedDurationMs;
          summary.reachedDuration=frames.length>1&&summary.shortfallMs<=toleranceMs;
          summary.withinTolerance=summary.reachedDuration&&Math.abs(summary.shortfallMs)<=toleranceMs;
        }else{
          summary.decodeError=probe.error?.message||probe.stderr.trim()||'ffprobe failed';
        }
      }
      console.log(JSON.stringify(summary));
      if(summary.startupMs===null||summary.decodedFrames<2||summary.trackState!=='ended'||
        (ffprobe&&!summary.reachedDuration))failures++;
    }
  }
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
if(failures)process.exitCode=1;
