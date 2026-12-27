import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {HudRecorder} from '../recording.js';
let originals,tracks,draws;
class FakeRecorder {
  static isTypeSupported(){return true}
  constructor(stream,options){this.stream=stream;this.mimeType=options?.mimeType||'video/webm';this.state='inactive'}
  start(){this.state='recording';this.onstart?.()}
  stop(){this.state='inactive';this.onstop()}
  chunk(size){this.ondataavailable({data:new Blob([new Uint8Array(size)])})}
}
before(()=>{originals={document:globalThis.document,MediaRecorder:globalThis.MediaRecorder};globalThis.MediaRecorder=FakeRecorder;globalThis.document={createElement(){return {width:0,height:0,getContext(){return {drawImage(...args){draws.push(args)}}},captureStream(fps){const track={stopped:false,stop(){this.stopped=true}};tracks.push(track);return {getVideoTracks:()=>[track],getTracks:()=>[track]}}}}}});
after(()=>{globalThis.document=originals.document;globalThis.MediaRecorder=originals.MediaRecorder});
test('composites both canvases and yields video on explicit stop',()=>{tracks=[];draws=[];let ready;const r=new HudRecorder({onReady:b=>{ready=b}});r.start(100,50);r.frame('scene','hud');assert.equal(draws.length,2);r.recorder.chunk(10);r.stop();assert.equal(ready.size,10);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false)});
test('discard oversized recordings',()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({maxBytes:5,onReady:b=>{ready=b},onStatus:s=>{status=s}});r.start(100,50);r.recorder.chunk(6);assert.equal(ready,null);assert.match(status,/DISCARDED/);assert.equal(tracks[0].stopped,true)});
test('duration limit stops capture',async()=>{tracks=[];draws=[];let ready='pending';const r=new HudRecorder({maxDuration:20,onReady:b=>{ready=b}});r.start(100,50);await new Promise(resolve=>setTimeout(resolve,60));assert.equal(ready,null);assert.equal(tracks[0].stopped,true)});

test('recording time advances during capture and freezes after stop',async()=>{tracks=[];draws=[];const r=new HudRecorder();r.start(100,50);await new Promise(resolve=>setTimeout(resolve,40));assert.ok(r.elapsedSeconds>=.02);r.stop();const ended=r.elapsedSeconds;await new Promise(resolve=>setTimeout(resolve,40));assert.equal(r.elapsedSeconds,ended)});

test('stop before encoder start cancels immediately and ignores late start',()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({onReady:b=>{ready=b},onStatus:s=>{status=s}});const original=FakeRecorder.prototype.start;FakeRecorder.prototype.start=function(){this.state='recording'};try{r.start(100,50);const active=r.recorder;r.frame('scene','hud');r.stop();assert.equal(r.recording,false);assert.equal(r.busy,false);assert.equal(ready,null);assert.match(status,/CANCELLED DURING STARTUP/);r.frame('new scene','new hud');assert.equal(draws.length,2);active.onstart();assert.equal(r.started,false);assert.equal(tracks[0].stopped,true)}finally{FakeRecorder.prototype.start=original}});

test('missing encoder start reports timeout and discards the clip',async()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({startTimeout:25,onReady:b=>{ready=b},onStatus:s=>{status=s}});const original=FakeRecorder.prototype.start;FakeRecorder.prototype.start=function(){this.state='recording'};try{r.start(100,50);r.recorder.chunk(10);await new Promise(resolve=>setTimeout(resolve,80));assert.equal(ready,null);assert.match(status,/START TIMED OUT.*NO HUD FRAMES SUBMITTED.*DISCARDED/);assert.equal(tracks[0].stopped,true)}finally{FakeRecorder.prototype.start=original}});

test('startup timeout releases a recorder left inactive without events',async()=>{
  tracks=[];
  let output='pending';
  const recorder=new HudRecorder({startTimeout:20,onReady:blob=>{output=blob}});
  const original=FakeRecorder.prototype.start;
  FakeRecorder.prototype.start=function(){};
  try{
    recorder.start(100,50);
    await new Promise(resolve=>setTimeout(resolve,70));
    assert.equal(output,null);
    assert.equal(recorder.busy,false);
    assert.equal(tracks[0].stopped,true);
  }finally{
    FakeRecorder.prototype.start=original;
  }
});
test('recording clock and duration limit begin after encoder startup',async()=>{tracks=[];draws=[];const r=new HudRecorder({maxDuration:35,startTimeout:500});const original=FakeRecorder.prototype.start;FakeRecorder.prototype.start=function(){this.state='recording'};try{r.start(100,50);const active=r.recorder;await new Promise(resolve=>setTimeout(resolve,65));assert.equal(r.busy,true);assert.equal(r.elapsedSeconds,0);active.onstart();assert.equal(r.started,true);await new Promise(resolve=>setTimeout(resolve,90));assert.equal(r.busy,false);assert.equal(tracks[0].stopped,true)}finally{FakeRecorder.prototype.start=original}});

test('compositing is limited to the 15 fps capture cadence',()=>{tracks=[];draws=[];const r=new HudRecorder();r.start(100,50);r.frame('scene','hud',0);r.frame('scene','hud',20);r.frame('scene','hud',66);assert.equal(draws.length,2);r.frame('scene','hud',67);assert.equal(draws.length,4);r.stop()});

test('encoder timeout reports the number of HUD frames submitted',async()=>{
  let status='';
  const recorder=new HudRecorder({startTimeout:20,onStatus:message=>{status=message}});
  const original=FakeRecorder.prototype.start;
  FakeRecorder.prototype.start=function(){this.state='recording'};
  try{
    recorder.start(100,50);
    recorder.frame('scene','hud',0);
    recorder.frame('scene','hud',100);
    await new Promise(resolve=>setTimeout(resolve,70));
    assert.match(status,/ENCODER DID NOT START \(2 HUD FRAMES SUBMITTED\).*DISCARDED/);
    assert.equal(recorder.busy,false);
  }finally{
    FakeRecorder.prototype.start=original;
  }
});
test('recording size preserves aspect ratio and respects the chosen maximum',()=>{tracks=[];draws=[];const r=new HudRecorder();r.start(1920,1080,30000,640);assert.equal(r.canvas.width,640);assert.equal(r.canvas.height,360);r.stop();assert.throws(()=>r.start(1920,1080,30000,9999),/Invalid recording size/)});

test('missing stop event releases resources and late callbacks cannot affect a new recording',async()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({finishTimeout:25,onReady:b=>{ready=b},onStatus:s=>{status=s}});r.start(100,50);const old=r.recorder;old.stop=function(){this.state='inactive'};r.stop();await new Promise(resolve=>setTimeout(resolve,70));assert.equal(ready,null);assert.match(status,/FINISH TIMED OUT.*DISCARDED/);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false);r.start(100,50);const current=r.recorder;old.ondataavailable({data:new Blob(['stale'])});old.onstop();assert.equal(r.recorder,current);assert.equal(tracks[1].stopped,false);current.chunk(10);r.stop();assert.equal(ready.size,10);assert.equal(tracks[1].stopped,true)});

test('a recorder stop exception discards the clip and releases its track',()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({onReady:b=>{ready=b},onStatus:s=>{status=s}});r.start(100,50);r.recorder.stop=()=>{throw Error('stop failed')};r.stop();assert.equal(ready,null);assert.match(status,/FAILED.*DISCARDED/);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false)});

test('recorder tries the next supported format if construction fails',()=>{tracks=[];draws=[];const original=globalThis.MediaRecorder,attempts=[];globalThis.MediaRecorder=class extends FakeRecorder{static isTypeSupported(){return true}constructor(stream,options){attempts.push(options?.mimeType);if(options?.mimeType==='video/webm;codecs=vp8')throw Error('encoder unavailable');super(stream,options)}};try{const r=new HudRecorder();r.start(100,50);assert.deepEqual(attempts,['video/webm;codecs=vp8','video/mp4']);assert.equal(r.recorder.mimeType,'video/mp4');r.stop();assert.equal(tracks[0].stopped,true)}finally{globalThis.MediaRecorder=original}});
test('recorder releases its stream if every format fails to construct',()=>{tracks=[];draws=[];const original=globalThis.MediaRecorder;globalThis.MediaRecorder=class{static isTypeSupported(){return true}constructor(){throw Error('all formats unavailable')}};try{const r=new HudRecorder();assert.throws(()=>r.start(100,50),/all formats unavailable/);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false)}finally{globalThis.MediaRecorder=original}});

test('recorder tries another format after a synchronous start failure',()=>{tracks=[];draws=[];const original=globalThis.MediaRecorder,attempts=[];let failed;globalThis.MediaRecorder=class extends FakeRecorder{static isTypeSupported(){return true}constructor(stream,options){super(stream,options);attempts.push(options?.mimeType)}start(){if(this.mimeType==='video/webm;codecs=vp8'){failed=this;throw Error('start rejected')}super.start()}};try{const r=new HudRecorder();r.start(100,50);assert.deepEqual(attempts,['video/webm;codecs=vp8','video/mp4']);assert.equal(r.started,true);failed.onstart();failed.ondataavailable({data:new Blob(['stale'])});failed.onstop();assert.equal(r.recorder.mimeType,'video/mp4');assert.equal(tracks[0].stopped,false);r.recorder.chunk(10);r.stop();assert.equal(tracks[0].stopped,true)}finally{globalThis.MediaRecorder=original}});

test('all synchronous start failures release the video track',()=>{tracks=[];draws=[];const original=globalThis.MediaRecorder;globalThis.MediaRecorder=class extends FakeRecorder{static isTypeSupported(){return true}start(){throw Error('no encoder starts')}};try{const r=new HudRecorder();assert.throws(()=>r.start(100,50),/no encoder starts/);assert.equal(r.busy,false);assert.equal(tracks[0].stopped,true)}finally{globalThis.MediaRecorder=original}});

test('explicit alternate retry prefers VP9 when supported and otherwise uses the normal formats',()=>{tracks=[];draws=[];const original=globalThis.MediaRecorder,attempts=[];globalThis.MediaRecorder=class extends FakeRecorder{static isTypeSupported(type){return type!=='video/webm;codecs=vp9'||globalThis.allowVp9}constructor(stream,options){attempts.push(options?.mimeType);super(stream,options)}};try{globalThis.allowVp9=true;const r=new HudRecorder();r.start(100,50,30000,640,{preferAlternate:true});assert.equal(attempts[0],'video/webm;codecs=vp9');r.stop();globalThis.allowVp9=false;r.start(100,50,30000,640,{preferAlternate:true});assert.equal(attempts[1],'video/webm;codecs=vp8');r.stop()}finally{delete globalThis.allowVp9;globalThis.MediaRecorder=original}});

test('alternate retry falls back when VP9 construction fails',()=>{tracks=[];draws=[];const original=globalThis.MediaRecorder,attempts=[];globalThis.MediaRecorder=class extends FakeRecorder{static isTypeSupported(){return true}constructor(stream,options){attempts.push(options?.mimeType);if(options?.mimeType==='video/webm;codecs=vp9')throw Error('VP9 unavailable');super(stream,options)}};try{const r=new HudRecorder();r.start(100,50,30000,640,{preferAlternate:true});assert.deepEqual(attempts,['video/webm;codecs=vp9','video/webm;codecs=vp8']);r.stop();assert.equal(tracks[0].stopped,true)}finally{globalThis.MediaRecorder=original}});

test('inactive encoder error releases the stream even without a stop event', () => {
  tracks = []; draws = [];
  const results = [];
  const recorder = new HudRecorder({onReady: blob => results.push(blob)});
  recorder.start(320, 240);
  const old = recorder.recorder;
  old.chunk(16);
  old.state = 'inactive';
  old.onerror();
  try {
    assert.equal(recorder.busy, false);
    assert.equal(recorder.started, false);
    assert.equal(tracks[0].stopped, true);
    assert.deepEqual(results, [null]);
    recorder.start(320, 240);
    old.chunk(4);
    old.onstop();
    recorder.recorder.chunk(8);
    recorder.stop();
    assert.equal(results.length, 2);
    assert.equal(results[1].size, 8);
  } finally {
    recorder.recorder?.onstop();
  }
});

test('inactive encoder can still deliver its final chunk before stop', () => {
  tracks = []; draws = [];
  const results = [];
  const recorder = new HudRecorder({onReady: blob => results.push(blob)});
  recorder.start(320, 240);
  const old = recorder.recorder;
  old.state = 'inactive';
  recorder.stop();
  old.chunk(8);
  old.onstop();
  assert.equal(results.length, 1);
  assert.equal(results[0].size, 8);
  assert.equal(recorder.started, false);
});
