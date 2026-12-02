import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {HudRecorder} from '../recording.js';
let originals,tracks,draws;
class FakeRecorder {
  static isTypeSupported(){return true}
  constructor(stream,options){this.stream=stream;this.mimeType=options.mimeType;this.state='inactive'}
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

test('missing encoder start reports timeout and discards the clip',async()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({startTimeout:25,onReady:b=>{ready=b},onStatus:s=>{status=s}});const original=FakeRecorder.prototype.start;FakeRecorder.prototype.start=function(){this.state='recording'};try{r.start(100,50);r.recorder.chunk(10);await new Promise(resolve=>setTimeout(resolve,80));assert.equal(ready,null);assert.match(status,/START TIMED OUT.*DISCARDED/);assert.equal(tracks[0].stopped,true)}finally{FakeRecorder.prototype.start=original}});

test('recording clock and duration limit begin after encoder startup',async()=>{tracks=[];draws=[];const r=new HudRecorder({maxDuration:35,startTimeout:500});const original=FakeRecorder.prototype.start;FakeRecorder.prototype.start=function(){this.state='recording'};try{r.start(100,50);const active=r.recorder;await new Promise(resolve=>setTimeout(resolve,65));assert.equal(r.busy,true);assert.equal(r.elapsedSeconds,0);active.onstart();assert.equal(r.started,true);await new Promise(resolve=>setTimeout(resolve,90));assert.equal(r.busy,false);assert.equal(tracks[0].stopped,true)}finally{FakeRecorder.prototype.start=original}});

test('compositing is limited to the 15 fps capture cadence',()=>{tracks=[];draws=[];const r=new HudRecorder();r.start(100,50);r.frame('scene','hud',0);r.frame('scene','hud',20);r.frame('scene','hud',66);assert.equal(draws.length,2);r.frame('scene','hud',67);assert.equal(draws.length,4);r.stop()});

test('recording size preserves aspect ratio and respects the chosen maximum',()=>{tracks=[];draws=[];const r=new HudRecorder();r.start(1920,1080,30000,640);assert.equal(r.canvas.width,640);assert.equal(r.canvas.height,360);r.stop();assert.throws(()=>r.start(1920,1080,30000,9999),/Invalid recording size/)});

test('missing stop event releases resources and late callbacks cannot affect a new recording',async()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({finishTimeout:25,onReady:b=>{ready=b},onStatus:s=>{status=s}});r.start(100,50);const old=r.recorder;old.stop=function(){this.state='inactive'};r.stop();await new Promise(resolve=>setTimeout(resolve,70));assert.equal(ready,null);assert.match(status,/FINISH TIMED OUT.*DISCARDED/);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false);r.start(100,50);const current=r.recorder;old.ondataavailable({data:new Blob(['stale'])});old.onstop();assert.equal(r.recorder,current);assert.equal(tracks[1].stopped,false);current.chunk(10);r.stop();assert.equal(ready.size,10);assert.equal(tracks[1].stopped,true)});

test('a recorder stop exception discards the clip and releases its track',()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({onReady:b=>{ready=b},onStatus:s=>{status=s}});r.start(100,50);r.recorder.stop=()=>{throw Error('stop failed')};r.stop();assert.equal(ready,null);assert.match(status,/FAILED.*DISCARDED/);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false)});
