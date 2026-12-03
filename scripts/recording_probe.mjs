// Synthetic browser-only recorder probe. No camera, microphone, uploads or saved media.
import {chromium} from 'playwright-core';
const runs=Number(process.env.PROBE_RUNS||1);
if(!Number.isInteger(runs)||runs<1||runs>20)throw Error('PROBE_RUNS must be between 1 and 20');
let failures=0;
for(let i=0;i<runs;i++){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1000,height:600}});
  try{
   const result=await page.evaluate(async()=>{
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=576;
    const ctx=canvas.getContext('2d'),stream=canvas.captureStream(15),track=stream.getVideoTracks()[0];
    const type='video/webm;codecs=vp8';if(!MediaRecorder.isTypeSupported(type))throw Error('VP8 unavailable');
    const recorder=new MediaRecorder(stream,{mimeType:type}),chunks=[];let draws=0,firstDraw=null,started=null,failed=null,finished=false;
    const now=()=>performance.now(),requested=now();
    const draw=()=>{if(firstDraw===null)firstDraw=now();draws++;ctx.fillStyle=draws%2?'#c02020':'#801010';ctx.fillRect(0,0,canvas.width,canvas.height)};
    draw();const paint=setInterval(draw,67);
    const result=await new Promise(resolve=>{
     const done=()=>{if(finished)return;finished=true;clearInterval(paint);clearTimeout(startTimer);clearTimeout(finishTimer);stream.getTracks().forEach(t=>t.stop());resolve({startupMs:started===null?null:Math.round(started-requested),firstDrawMs:Math.round(firstDraw-requested),draws,bytes:chunks.reduce((n,b)=>n+b.size,0),failure:failed})};
     let finishTimer;const startTimer=setTimeout(()=>{failed='start timeout';clearInterval(paint);if(recorder.state!=='inactive')recorder.stop();finishTimer=setTimeout(done,5000)},20000);
     recorder.onstart=()=>{if(failed)return;started=now();clearTimeout(startTimer);setTimeout(()=>{clearInterval(paint);if(recorder.state!=='inactive')recorder.stop();finishTimer=setTimeout(done,5000)},2500)};
     recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onerror=()=>{failed='recorder error';if(recorder.state!=='inactive')recorder.stop()};recorder.onstop=done;recorder.start(1000);
    });
    let decodedFrames=null;
    if(!result.failure&&result.bytes){
     const video=document.createElement('video'),url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||type}));video.muted=true;video.playsInline=true;video.src=url;
     decodedFrames=await new Promise(resolve=>{let count=0,settled=false;const timer=setTimeout(done,8000);function done(){if(settled)return;settled=true;clearTimeout(timer);video.pause();resolve(count)}video.onended=done;video.onerror=done;function next(){video.requestVideoFrameCallback(()=>{count++;if(count>=2)done();else next()})}if(typeof video.requestVideoFrameCallback!=='function'){done();return}next();video.play().catch(done)});URL.revokeObjectURL(url);
    }
    return {...result,decodedFrames,trackState:track.readyState};
   });
   console.log(JSON.stringify({run:i+1,...result}));if(result.failure||result.bytes<1000||result.decodedFrames<2||result.trackState!=='ended')failures++;
  }finally{await page.close();await browser.close()}
}
if(failures)process.exitCode=1;
