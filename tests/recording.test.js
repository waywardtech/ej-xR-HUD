import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {HudRecorder} from '../recording.js';
let originals,tracks,draws;
class FakeRecorder {
  static isTypeSupported(){return true}
  constructor(stream,options){this.stream=stream;this.mimeType=options.mimeType;this.state='inactive'}
  start(){this.state='recording'}
  stop(){this.state='inactive';this.onstop()}
  chunk(size){this.ondataavailable({data:new Blob([new Uint8Array(size)])})}
}
before(()=>{originals={document:globalThis.document,MediaRecorder:globalThis.MediaRecorder};globalThis.MediaRecorder=FakeRecorder;globalThis.document={createElement(){return {width:0,height:0,getContext(){return {drawImage(...args){draws.push(args)}}},captureStream(fps){const track={stopped:false,stop(){this.stopped=true}};tracks.push(track);return {getVideoTracks:()=>[track],getTracks:()=>[track]}}}}}});
after(()=>{globalThis.document=originals.document;globalThis.MediaRecorder=originals.MediaRecorder});
test('composites both canvases and yields video on explicit stop',()=>{tracks=[];draws=[];let ready;const r=new HudRecorder({onReady:b=>{ready=b}});r.start(100,50);r.frame('scene','hud');assert.equal(draws.length,2);r.recorder.chunk(10);r.stop();assert.equal(ready.size,10);assert.equal(tracks[0].stopped,true);assert.equal(r.busy,false)});
test('discard oversized recordings',()=>{tracks=[];draws=[];let ready='pending',status='';const r=new HudRecorder({maxBytes:5,onReady:b=>{ready=b},onStatus:s=>{status=s}});r.start(100,50);r.recorder.chunk(6);assert.equal(ready,null);assert.match(status,/DISCARDED/);assert.equal(tracks[0].stopped,true)});
test('duration limit stops capture',async()=>{tracks=[];draws=[];let ready='pending';const r=new HudRecorder({maxDuration:20,onReady:b=>{ready=b}});r.start(100,50);await new Promise(resolve=>setTimeout(resolve,60));assert.equal(ready,null);assert.equal(tracks[0].stopped,true)});
