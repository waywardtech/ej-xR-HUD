import {FaceScan} from './face-controller.js';
import {SoundLab} from './sound-lab.js';
import {HudRecorder} from './recording.js';
import {DwellSelector,SessionTracker,CenterDwell} from './perception.js';
import {isStale,fit,frameRate,imageLevels,audioRms} from './core.js';
const $=id=>document.getElementById(id), video=$('video'), scene=$('scene'), hud=$('hud'), ctx=hud.getContext('2d');
const gl=scene.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});
const faceScan=new FaceScan({video,status:$('faceStatus'),disable:()=>{$('faceScan').checked=false}});
let stream=null, generation=0, state='STOP', source='', reason='STANDBY — CHOOSE A SOURCE', lastFrame=0,lastMedia=-1,frameCount=0,camFPS=0,renderCount=0,renderFPS=0,epoch=performance.now(),callbackId=null,program=null,texture=null;
const MEMORY_KEY='ej-hud-simulated-target-label-v1';let simulatedLabel='';
const CALIBRATION_KEY='ej-hud-optics-v1';const opticalIds=['scale','offset','vertical','distortion'];
function updateOpticalOutputs(){for(const id of [...opticalIds,'alignmentSize'])$(id+'Value').value=$(id).value}
function restoreCalibration(){try{const raw=localStorage.getItem(CALIBRATION_KEY);if(!raw)return;const data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data)||!opticalIds.every(id=>typeof data[id]==='number'&&Number.isFinite(data[id])&&data[id]>=Number($(id).min)&&data[id]<=Number($(id).max))||(data.alignmentSize!==undefined&&(!Number.isInteger(data.alignmentSize)||data.alignmentSize<Number($('alignmentSize').min)||data.alignmentSize>Number($('alignmentSize').max)))){$('calibrationStatus').textContent='Saved optical settings invalid; defaults used.';return}for(const id of opticalIds)$(id).value=String(data[id]);$('alignmentSize').value=String(data.alignmentSize??Number($('alignmentSize').defaultValue));updateOpticalOutputs();$('calibrationStatus').textContent='Saved optical settings restored.'}catch(e){$('calibrationStatus').textContent='Saved optical settings unavailable; defaults used.'}}
function saveCalibration(){const data=Object.fromEntries([...opticalIds,'alignmentSize'].map(id=>[id,Number($(id).value)]));try{localStorage.setItem(CALIBRATION_KEY,JSON.stringify(data));$('calibrationStatus').textContent='Optical settings saved on this device.'}catch(e){$('calibrationStatus').textContent='Could not save optical settings.'}}
function resetCalibration(){try{localStorage.removeItem(CALIBRATION_KEY)}catch(e){$('calibrationStatus').textContent='Could not remove saved optical settings.';return}for(const id of [...opticalIds,'alignmentSize'])$(id).value=$(id).defaultValue;updateOpticalOutputs();$('calibrationStatus').textContent='Optical settings reset and saved profile removed.'}
function loadMemory(){try{const value=localStorage.getItem(MEMORY_KEY);simulatedLabel=typeof value==='string'&&value.length<=24&&!/[\u0000-\u001f\u007f]/.test(value)?value:'';$('targetLabel').value=simulatedLabel;$('memoryStatus').textContent=simulatedLabel?'Saved simulated label: '+simulatedLabel:'No simulated label saved.'}catch(e){simulatedLabel='';$('memoryStatus').textContent='Browser storage unavailable; labels cannot be saved.'}}
function saveMemory(){const value=$('targetLabel').value.trim();if(!value||value.length>24||/[\u0000-\u001f\u007f]/.test(value)){$('memoryStatus').textContent='Enter a label of 1–24 printable characters.';return}try{localStorage.setItem(MEMORY_KEY,value);simulatedLabel=value;$('targetLabel').value=value;$('memoryStatus').textContent='Saved simulated label: '+value}catch(e){$('memoryStatus').textContent='Could not save label; browser storage unavailable.'}}
function deleteMemory(){try{localStorage.removeItem(MEMORY_KEY);simulatedLabel='';$('targetLabel').value='';$('memoryStatus').textContent='Simulated label deleted.'}catch(e){$('memoryStatus').textContent='Could not delete label; browser storage unavailable.'}}
let recordingUrl=null,lastRecordingRender=-Infinity;
function discardRecording(){const preview=$('recordingPreview');preview.pause();preview.removeAttribute('src');preview.load();preview.hidden=true;if(recordingUrl)URL.revokeObjectURL(recordingUrl);recordingUrl=null;$('downloadRecording').hidden=true;$('downloadRecording').removeAttribute('href');$('discardRecording').hidden=true}
const hudRecorder=new HudRecorder({onStatus:message=>{$('recordingStatus').textContent=message;$('recordIndicator').textContent=message.startsWith('STARTING')?'● STARTING RECORDING · VIDEO ONLY':'● RECORDING · VIDEO ONLY'},onReady:blob=>{updateRecordingTime();$('recordIndicator').hidden=true;$('stopRecording').disabled=true;$('startRecording').disabled=false;$('recordingLimit').disabled=false;$('recordingSize').disabled=false;if(!blob||!blob.size){$('retryRecording').hidden=!/RECORDING (START|FINISH) TIMED OUT/.test($('recordingStatus').textContent);if(!$('recordingStatus').textContent.includes('DISCARDED'))$('recordingStatus').textContent='RECORDING EMPTY OR UNAVAILABLE';return}discardRecording();recordingUrl=URL.createObjectURL(blob);const preview=$('recordingPreview');preview.src=recordingUrl;preview.hidden=false;const link=$('downloadRecording');link.href=recordingUrl;link.download=blob.type.includes('mp4')?'ej-hud-recording.mp4':'ej-hud-recording.webm';link.hidden=false;$('discardRecording').hidden=false;$('recordingStatus').textContent='VIDEO READY · DOWNLOAD OR DISCARD'}});
function updateRecordingTime(){const seconds=Math.floor(hudRecorder.elapsedSeconds);$('recordingTime').textContent=`00:${String(seconds).padStart(2,'0')} / 00:${String(Math.round(hudRecorder.maxDuration/1000)).padStart(2,'0')}`;if(hudRecorder.recording&&!hudRecorder.started){const elapsed=Math.floor(hudRecorder.startupElapsedSeconds),limit=Math.round(hudRecorder.startTimeout/1000),message=`STARTING RECORDING · ${elapsed}/${limit} SEC`;if($('recordingStatus').textContent!==message)$('recordingStatus').textContent=message}}
function startRecording(preferAlternate=false){if(recordingUrl){$('recordingStatus').textContent='DOWNLOAD OR DISCARD THE EXISTING VIDEO FIRST';return}if(state!=='LIVE'){$('recordingStatus').textContent='START A SOURCE BEFORE RECORDING';return}if(hudRecorder.busy)return;lastRecordingRender=-Infinity;$('retryRecording').hidden=true;try{hudRecorder.start(hud.width,hud.height,Number($('recordingLimit').value),Number($('recordingSize').value),{preferAlternate});$('recordingLimit').disabled=true;$('recordingSize').disabled=true;updateRecordingTime();discardRecording();$('recordIndicator').hidden=false;$('startRecording').disabled=true;$('stopRecording').disabled=false}catch(e){$('recordingLimit').disabled=false;$('recordingSize').disabled=false;$('recordingStatus').textContent='RECORDING UNAVAILABLE: '+e.message}}
function stopRecording(){if(hudRecorder.recording){$('recordingStatus').textContent='FINISHING RECORDING';$('stopRecording').disabled=true;hudRecorder.stop();updateRecordingTime()}}
let snapshotUrl=null,snapshotRequested=false,snapshotBusy=false;
function discardSnapshot(){const preview=$('snapshotPreview');preview.removeAttribute('src');preview.hidden=true;if(snapshotUrl)URL.revokeObjectURL(snapshotUrl);snapshotUrl=null;$('downloadSnapshot').hidden=true;$('downloadSnapshot').removeAttribute('href');$('discardSnapshot').hidden=true}
function requestSnapshot(){if(snapshotUrl){$('snapshotStatus').textContent='DOWNLOAD OR DISCARD THE EXISTING IMAGE FIRST';return}if(state!=='LIVE'){$('snapshotStatus').textContent='START A SOURCE BEFORE CAPTURING';return}if(snapshotBusy)return;snapshotRequested=true;snapshotBusy=true;$('takeSnapshot').disabled=true;$('snapshotStatus').textContent='CAPTURING IMAGE'}
function cancelSnapshot(){if(snapshotBusy){snapshotRequested=false;snapshotBusy=false;$('takeSnapshot').disabled=false;$('snapshotStatus').textContent='IMAGE CAPTURE CANCELLED'}}
function captureSnapshotFrame(){if(!snapshotRequested)return;snapshotRequested=false;const token=generation;try{const canvas=document.createElement('canvas');const scale=Math.min(1,1920/Math.max(hud.width,hud.height));canvas.width=Math.max(2,Math.round(hud.width*scale));canvas.height=Math.max(2,Math.round(hud.height*scale));const c=canvas.getContext('2d',{alpha:false});if(!c||!canvas.toBlob)throw Error('Image capture unavailable');c.drawImage(scene,0,0,canvas.width,canvas.height);c.drawImage(hud,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(token!==generation||!snapshotBusy)return;snapshotBusy=false;$('takeSnapshot').disabled=false;if(!blob||!blob.size){$('snapshotStatus').textContent='IMAGE CAPTURE UNAVAILABLE';return}snapshotUrl=URL.createObjectURL(blob);$('snapshotPreview').src=snapshotUrl;$('snapshotPreview').hidden=false;const link=$('downloadSnapshot');link.href=snapshotUrl;link.download='ej-hud-snapshot.png';link.hidden=false;$('discardSnapshot').hidden=false;$('snapshotStatus').textContent='IMAGE READY · DOWNLOAD OR DISCARD'},'image/png')}catch(e){snapshotBusy=false;$('takeSnapshot').disabled=false;$('snapshotStatus').textContent='IMAGE CAPTURE UNAVAILABLE: '+e.message}}
const dwell=new DwellSelector({radius:.045});let acquisition={id:null,selected:false,progress:0};let simulatedTarget=null;
const MARKER_MEMORY_KEY='ej-hud-project-markers-v1';let markerLabels=Object.create(null);
function refreshMarkerList(){const list=$('storedMarkers'),selected=list.value;list.replaceChildren();const ids=Object.keys(markerLabels).sort();if(!ids.length){const option=document.createElement('option');option.value='';option.textContent='No saved markers';list.append(option)}for(const id of ids){const option=document.createElement('option');option.value=id;option.textContent=id+' — '+markerLabels[id];list.append(option)}if(ids.includes(selected))list.value=selected}
function loadMarkerLabels(){try{const raw=localStorage.getItem(MARKER_MEMORY_KEY);const data=raw?JSON.parse(raw):{};if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid');const entries=Object.entries(data);if(entries.length>100||entries.some(([id,label])=>! /^[A-Z0-9_-]{1,24}$/.test(id)||typeof label!=='string'||!label.trim()||label.length>24||/[\u0000-\u001f\u007f]/.test(label)))throw Error('invalid');markerLabels=Object.assign(Object.create(null),data);$('markerMemoryStatus').textContent=entries.length?'Saved marker labels loaded.':'No project marker labels saved.';refreshMarkerList()}catch(e){markerLabels=Object.create(null);refreshMarkerList();$('markerMemoryStatus').textContent='Marker labels unavailable or invalid; nothing loaded.'}}
function saveMarkerLabel(){const label=$('markerLabel').value.trim();if(!markerId||source!=='CAMERA'||state!=='LIVE'||performance.now()-markerSeenAt>1500){$('markerMemoryStatus').textContent='Observe a project marker before saving.';return}if(!$('markerConsent').checked){$('markerMemoryStatus').textContent='Confirm permission before saving a marker label.';return}if(!label||label.length>24||/[\u0000-\u001f\u007f]/.test(label)){$('markerMemoryStatus').textContent='Enter a label of 1–24 printable characters.';return}const next=Object.assign(Object.create(null),markerLabels,{[markerId]:label});if(Object.keys(next).length>100){$('markerMemoryStatus').textContent='Marker label limit reached.';return}try{localStorage.setItem(MARKER_MEMORY_KEY,JSON.stringify(next));markerLabels=next;refreshMarkerList();$('storedMarkers').value=markerId;$('markerLabel').value=label;$('markerConsent').checked=false;$('markerMemoryStatus').textContent='Marker label saved locally.'}catch(e){$('markerMemoryStatus').textContent='Could not save marker label; storage unavailable.'}}
function deleteMarkerLabel(){const id=$('storedMarkers').value;if(!Object.prototype.hasOwnProperty.call(markerLabels,id)){$('markerMemoryStatus').textContent='Choose a saved marker to delete.';return}const next=Object.assign(Object.create(null),markerLabels);delete next[id];try{if(Object.keys(next).length)localStorage.setItem(MARKER_MEMORY_KEY,JSON.stringify(next));else localStorage.removeItem(MARKER_MEMORY_KEY);markerLabels=next;refreshMarkerList();$('markerMemoryStatus').textContent='Marker label deleted.'}catch(e){$('markerMemoryStatus').textContent='Could not delete marker label; storage unavailable.'}}
let objectWorker=null,objectEpoch=0,objectBusy=false,objectReady=false,objectStarted=0,objectLastRun=-Infinity,objectResults=[],objectFrameTime=0,objectResultTime=-Infinity;
const objectTracker=new SessionTracker(),objectDwell=new CenterDwell();let objectSelection=objectDwell.snapshot(0);
const objectCanvas=document.createElement('canvas');const objectContext=objectCanvas.getContext('2d');
function stopObjects(message){cancelIdentify();tagObservations.clear();objectEpoch++;objectWorker?.terminate();objectWorker=null;objectBusy=false;objectReady=false;objectResults=[];objectResultTime=-Infinity;objectTracker.reset();objectDwell.reset();objectSelection=objectDwell.snapshot(0);objectLastRun=-Infinity;$('objectStatus').textContent=message}
function beginObjects(now){stopObjects('OBJECT DETECTION: LOADING LOCAL MODEL');try{if(!objectContext||typeof createImageBitmap!=='function')throw Error('unsupported');const token=objectEpoch;objectWorker=new Worker('detector-worker.js',{type:'module'});objectBusy=true;objectStarted=now;objectWorker.onmessage=event=>{if(token!==objectEpoch)return;const data=event.data;if(data.type==='error'){$('objectScan').checked=false;stopObjects('OBJECT DETECTION: UNAVAILABLE');return}if(data.type==='ready'){objectReady=true;objectBusy=false;$('objectStatus').textContent='OBJECT DETECTION: READY';return}if(data.type==='result'){objectBusy=false;const elapsed=performance.now()-objectFrameTime;if(elapsed>3000){objectResults=[];objectResultTime=-Infinity;objectTracker.reset();objectDwell.reset();objectSelection=objectDwell.snapshot(0);$('objectStatus').textContent='OBJECT DETECTION: RESULT TOO STALE';return}const w=data.width,h=data.height;const detections=(Array.isArray(data.detections)?data.detections:[]).filter(d=>d.box&&typeof d.category==='string'&&Number.isFinite(d.score)&&[w,h,d.box.originX,d.box.originY,d.box.width,d.box.height].every(Number.isFinite)&&w>0&&h>0&&d.box.width>0&&d.box.height>0).slice(0,5).map(d=>({category:d.category.slice(0,24),score:Math.max(0,Math.min(1,d.score)),x:d.box.originX/w,y:d.box.originY/h,w:d.box.width/w,h:d.box.height/h}));objectResults=objectTracker.update(detections,objectFrameTime);objectResultTime=objectFrameTime;objectSelection=objectDwell.update(objectResults,objectFrameTime);updateObjectStatus();observeTag()}};objectWorker.onerror=()=>{if(token!==objectEpoch)return;$('objectScan').checked=false;stopObjects('OBJECT DETECTION: UNAVAILABLE')};objectWorker.postMessage({type:'init'})}catch(e){$('objectScan').checked=false;stopObjects('OBJECT DETECTION: UNAVAILABLE')}}
function updateObjectStatus(){const stateText=objectSelection.id===null?'':objectSelection.selected?' · CENTER SELECTED':' · CENTER DWELL '+Math.round(objectSelection.progress*100)+'%';$('objectStatus').textContent=objectResults.length?'ESTIMATED OBJECTS: '+objectResults.map(d=>d.category+' '+Math.round(d.score*100)+'%').join(', ')+stateText:'OBJECT DETECTION: NONE OBSERVED'}
function scanObjects(now){if(!$('objectScan').checked||source!=='CAMERA')return;if(!objectWorker)beginObjects(now);if(!objectWorker)return;if(objectResults.length&&now-objectResultTime>3000){objectResults=[];objectTracker.reset();objectDwell.reset();objectSelection=objectDwell.snapshot(now);$('objectStatus').textContent='OBJECT DETECTION: RESULT EXPIRED'}else if(objectSelection.id!==null){const prior=objectSelection.id;objectSelection=objectDwell.expire(now);if(prior!==objectSelection.id)updateObjectStatus()}if(objectBusy){if(now-objectStarted>(objectReady?10000:30000)){$('objectScan').checked=false;stopObjects('OBJECT DETECTION: TIMED OUT')}return}if(!objectReady||now-objectLastRun<500||video.readyState<2||!video.videoWidth)return;try{const w=Math.min(video.videoWidth,480),h=Math.max(1,Math.round(video.videoHeight*w/video.videoWidth));objectCanvas.width=w;objectCanvas.height=h;objectContext.drawImage(video,0,0,w,h);objectBusy=true;objectStarted=objectFrameTime=objectLastRun=now;const token=objectEpoch;createImageBitmap(objectCanvas).then(bitmap=>{if(token!==objectEpoch||!objectWorker){bitmap.close();return}objectWorker.postMessage({type:'detect',bitmap},[bitmap])}).catch(()=>{if(token===objectEpoch){$('objectScan').checked=false;stopObjects('OBJECT DETECTION: UNAVAILABLE')}})}catch(e){$('objectScan').checked=false;stopObjects('OBJECT DETECTION: UNAVAILABLE')}}
function drawObjects(x,w,h,count,index,dimensions){if(source!=='CAMERA'||!objectResults.length)return;ctx.save();ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=Math.max(1,w/700);ctx.font=`${Math.max(9,Math.min(w,h)*.024)}px monospace`;ctx.textBaseline='top';const ox=count===2?(index===0?-1:1)*Number($('offset').value):0,oy=Number($('vertical').value);if(Number($('distortion').value)===0){for(const d of objectResults){const px=x+w*(.5+ox+(d.x-.5)*dimensions[0]),py=h*(.5-oy+(d.y-.5)*dimensions[1]),pw=w*d.w*dimensions[0],ph=h*d.h*dimensions[1];ctx.strokeRect(px,py,pw,ph);ctx.fillText('EST '+(tagFor(d)||d.category)+' '+Math.round(d.score*100)+'%',px,Math.max(2,py-14),Math.max(0,pw))}}else{ctx.fillText('EST OBJECTS: '+objectResults.map(d=>d.category).join(', '),x+w*.06,h*.46,w*.88)}ctx.restore()}
let markerWorker=null,markerBusy=false,markerEpoch=0,markerLastScan=-Infinity,markerStarted=0,markerId=null,markerSeenAt=0;
const markerCanvas=document.createElement('canvas');const markerContext=markerCanvas.getContext('2d',{willReadFrequently:true});
function stopMarker(message){$('markerConsent').checked=false;markerEpoch++;markerWorker?.terminate();markerWorker=null;markerBusy=false;markerId=null;markerLastScan=-Infinity;markerSeenAt=0;$('markerStatus').textContent=message}
function beginMarker(){stopMarker('PROJECT MARKER SCAN: STARTING');try{if(!markerContext)throw Error('canvas unavailable');const epoch=markerEpoch;markerWorker=new Worker('marker-worker.js');markerWorker.onmessage=event=>{if(epoch!==markerEpoch)return;markerBusy=false;if(event.data.error){$('marker').checked=false;stopMarker('PROJECT MARKER SCAN: UNAVAILABLE');return}markerSeenAt=markerStarted;const nextId=performance.now()-markerStarted<=1500?event.data.id:null;if(nextId!==markerId)$('markerConsent').checked=false;markerId=nextId;$('markerStatus').textContent=markerId?'PROJECT MARKER OBSERVED: '+markerId:'PROJECT MARKER: NONE OBSERVED'};markerWorker.onerror=()=>{if(epoch!==markerEpoch)return;$('marker').checked=false;stopMarker('PROJECT MARKER SCAN: UNAVAILABLE')};$('markerStatus').textContent='PROJECT MARKER SCAN: READY'}catch(e){$('marker').checked=false;stopMarker('PROJECT MARKER SCAN: UNAVAILABLE')}}
function scanMarker(now){if(!$('marker').checked||source!=='CAMERA')return;if(!markerWorker)beginMarker();if(!markerWorker)return;if(markerId&&now-markerSeenAt>1500){markerId=null;$('markerConsent').checked=false;$('markerStatus').textContent='PROJECT MARKER: NONE OBSERVED'}if(markerBusy){if(now-markerStarted>3000){$('marker').checked=false;stopMarker('PROJECT MARKER SCAN: TIMED OUT')}return}if(now-markerLastScan<500||video.readyState<2||!video.videoWidth)return;try{const w=Math.min(video.videoWidth,480),h=Math.max(1,Math.round(video.videoHeight*w/video.videoWidth));markerCanvas.width=w;markerCanvas.height=h;markerContext.drawImage(video,0,0,w,h);const frame=markerContext.getImageData(0,0,w,h);markerBusy=true;markerStarted=now;markerLastScan=now;markerWorker.postMessage({width:w,height:h,pixels:frame.data.buffer},[frame.data.buffer])}catch(e){$('marker').checked=false;stopMarker('PROJECT MARKER SCAN: UNAVAILABLE')}}
function renderSoundWaveform(){const canvas=$('soundWaveform'),c=canvas.getContext('2d');if(!c)return;const samples=soundLab.playing&&soundLab.waveform?soundLab.waveform:(soundLab.armed?audioSamples:null);c.fillStyle='#140706';c.fillRect(0,0,canvas.width,canvas.height);if(!samples?.length)return;c.strokeStyle='#ff9b80';c.lineWidth=2;c.beginPath();for(let i=0;i<64;i++){const value=samples[Math.floor(i*samples.length/64)],x=i*canvas.width/63,y=value*canvas.height/255;if(!i)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
let playbackContext=null;
let soundFileCache=[];
function renderFiledSound(){const canvas=$('filedSoundWaveform'),c=canvas.getContext('2d'),item=soundFileCache.find(f=>String(f.id)===$('soundFiles').value);if(c){c.fillStyle='#140706';c.fillRect(0,0,canvas.width,canvas.height)}if(!item){$('filedSoundDetails').textContent='No filed sound selected.';return}const waveform=item.waveform,valid=Array.isArray(waveform)&&waveform.length===64&&waveform.every(v=>Number.isFinite(v)&&v>=0&&v<=255);$('filedSoundDetails').textContent='FICTIONAL: '+item.label+' · '+new Date(item.created).toLocaleString()+(valid?' · TRIGGER SNAPSHOT':' · WAVEFORM UNAVAILABLE');if(!c||!valid)return;c.strokeStyle='#ff9b80';c.lineWidth=2;c.beginPath();for(let i=0;i<64;i++){const x=i*canvas.width/63,y=waveform[i]*canvas.height/255;if(!i)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
async function refreshSoundFiles(){try{const files=await soundLab.list(),select=$('soundFiles'),old=select.value;soundFileCache=files;select.replaceChildren();if(!files.length){const opt=document.createElement('option');opt.value='';opt.textContent='No filed sounds';select.append(opt)}for(const f of files){const opt=document.createElement('option');opt.value=String(f.id);opt.textContent='FICTIONAL: '+f.label+' · '+new Date(f.created).toLocaleString();select.append(opt)}if(files.some(f=>String(f.id)===old))select.value=old;renderFiledSound()}catch(e){soundFileCache=[];renderFiledSound();$('soundLabStatus').textContent='SOUND FILES UNAVAILABLE'}}
const soundLab=new SoundLab({onStatus:message=>{$('soundLabStatus').textContent=message;$('soundIndicator').textContent=message.startsWith('CAPTURING')?'● AUDIO RECORDING · LOCAL':'● SOUND ANALYSIS · AUTO FILE / REPLAY';renderSoundWaveform()},onChange:()=>{refreshSoundFiles()},onPlaybackEnd:()=>{if(playbackContext){const old=playbackContext;playbackContext=null;old.close().catch(()=>{})}},onArmed:active=>{$('soundIndicator').hidden=!active;$('armSound').disabled=active;$('disarmSound').disabled=!active}});
async function armSound(){if(!audioStream||!audioContext){$('soundLabStatus').textContent='ENABLE MICROPHONE FIRST';return false}const epoch=audioEpoch;try{return await soundLab.arm(audioStream,audioContext,Number($('soundThreshold').value))}catch(e){if(epoch===audioEpoch)$('soundLabStatus').textContent='SOUND ANALYSIS UNAVAILABLE: '+e.message;return false}}
async function playFiledSound(){if(soundLab.recorder){$('soundLabStatus').textContent='WAIT FOR CURRENT SOUND CAPTURE';return}const id=Number($('soundFiles').value);if(!id){$('soundLabStatus').textContent='CHOOSE A FILED SOUND';return}try{soundLab.stopPlayback();if(playbackContext)await playbackContext.close();const AudioContextType=window.AudioContext||window.webkitAudioContext;if(!AudioContextType)throw Error('Playback unavailable');playbackContext=new AudioContextType();await playbackContext.resume();await soundLab.playSaved(id,playbackContext)}catch(e){$('soundLabStatus').textContent='PLAYBACK UNAVAILABLE: '+e.message;if(playbackContext){playbackContext.close().catch(()=>{});playbackContext=null}}}
function stopSoundLab(){soundLab.disarm();if(playbackContext){playbackContext.close().catch(()=>{});playbackContext=null}}
let audioStream=null,audioContext=null,audioSource=null,audioAnalyser=null,audioSamples=null,audioEpoch=0,audioValue=null,audioHistory=[],lastAudioSample=-Infinity;
function stopAudio(message='MICROPHONE OFF'){cancelIdentify();stopSoundLab();audioEpoch++;if(audioSource)try{audioSource.disconnect()}catch(e){}audioSource=null;audioAnalyser=null;audioSamples=null;audioStream?.getTracks().forEach(t=>t.stop());audioStream=null;if(audioContext){const old=audioContext;audioContext=null;old.close().catch(()=>{})}audioValue=null;audioHistory=[];lastAudioSample=-Infinity;$('micIndicator').hidden=true;$('startAudio').disabled=false;$('stopAudio').disabled=true;$('audioStatus').textContent=message}
async function startAudio(){if(state!=='LIVE'){$('audioStatus').textContent='START A SOURCE FIRST';return false}stopAudio('REQUESTING MICROPHONE');const token=audioEpoch;$('startAudio').disabled=true;$('stopAudio').disabled=false;try{const AudioContextType=window.AudioContext||window.webkitAudioContext;if(!AudioContextType||!navigator.mediaDevices?.getUserMedia)throw Error('Microphone meter unavailable');const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});if(token!==audioEpoch||state!=='LIVE'){stream.getTracks().forEach(t=>t.stop());return}audioStream=stream;const audioTracks=stream.getAudioTracks();if(!audioTracks.length)throw Error('No microphone track');$('micIndicator').textContent='● MICROPHONE ACTIVE · STARTING';$('micIndicator').hidden=false;for(const t of audioTracks){t.addEventListener('ended',()=>{if(token===audioEpoch)stopAudio('MICROPHONE ENDED')});t.addEventListener('mute',()=>{if(token===audioEpoch)stopAudio('MICROPHONE INTERRUPTED')})}audioContext=new AudioContextType();let resumeTimer;try{await Promise.race([audioContext.resume(),new Promise((_,reject)=>{resumeTimer=setTimeout(()=>reject(Error("Tap ENABLE MICROPHONE in controls to continue")),5000)})])}finally{clearTimeout(resumeTimer)}if(token!==audioEpoch||state!=='LIVE')return;audioSource=audioContext.createMediaStreamSource(stream);audioAnalyser=audioContext.createAnalyser();audioAnalyser.fftSize=1024;audioSamples=new Uint8Array(audioAnalyser.fftSize);audioSource.connect(audioAnalyser);$('micIndicator').textContent='● MICROPHONE ACTIVE';$('micIndicator').hidden=false;$('audioStatus').textContent='MICROPHONE ACTIVE · LEVEL PENDING';return true}catch(e){if(token===audioEpoch)stopAudio('MICROPHONE UNAVAILABLE: '+(e.message||e.name));return false}}
function sampleAudio(now){if(!audioAnalyser||now-lastAudioSample<200)return;lastAudioSample=now;try{audioAnalyser.getByteTimeDomainData(audioSamples);audioValue=audioRms(audioSamples);if(audioValue===null)throw Error('no data');if(!identifyJob)soundLab.sample(audioValue,audioSamples,now);if(soundLab.armed||soundLab.playing)renderSoundWaveform();audioHistory.push(audioValue);if(audioHistory.length>60)audioHistory.shift();$('audioStatus').textContent='EST MIC LEVEL '+audioValue.toFixed(0)+'/100 · UNCALIBRATED'}catch(e){stopAudio('MICROPHONE METER UNAVAILABLE')}}
let lightReading=null,lightLevels=null,lightHistory=[],lastLightSample=-Infinity;
const lightCanvas=document.createElement('canvas');lightCanvas.width=32;lightCanvas.height=18;const lightContext=lightCanvas.getContext('2d',{willReadFrequently:true});
function clearLight(message){lightReading=null;lightLevels=null;lightHistory=[];lastLightSample=-Infinity;$('lightStatus').textContent=message}
function sampleLight(image,now){if(!$('light').checked||now-lastLightSample<1000)return;lastLightSample=now;try{if(!lightContext)throw Error('unavailable');lightContext.drawImage(image,0,0,32,18);const values=imageLevels(lightContext.getImageData(0,0,32,18).data,32,18);if(!values)throw Error('no data');lightLevels=values;lightReading=values.frame.brightness;lightHistory.push({frame:values.frame.brightness,center:values.center.brightness});if(lightHistory.length>30)lightHistory.shift();const f=values.frame,c=values.center;$('lightStatus').textContent=(source==='SIMULATED'?'SIMULATED':'ESTIMATED')+' LIGHT FRAME '+f.brightness.toFixed(0)+' CENTER '+c.brightness.toFixed(0)+'/100 · RGB FRAME '+f.rgb.map(v=>v.toFixed(0)).join('/')+' CENTER '+c.rgb.map(v=>v.toFixed(0)).join('/')+' (NOT LUX)'}catch(e){$('light').checked=false;clearLight('LIGHT & COLOR: UNAVAILABLE')}}
const sim=document.createElement('canvas');sim.width=960;sim.height=540;const sx=sim.getContext('2d');
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function initGL(){if(!gl)throw Error('WebGL unavailable');uniformLocations.clear();program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=(p+1.0)*0.5;gl_Position=vec4(p,0.,1.);}'));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec2 uv; uniform sampler2D image; uniform vec2 imageFit; uniform vec2 centre; uniform float distortion; uniform float redMode; uniform float lines; uniform float noise; uniform float bleed; uniform vec2 pixels; uniform float tick;
void main(){vec2 p=uv-vec2(.5)-centre; float r=dot(p,p); p*=1.0+distortion*r*3.0; vec2 q=p/imageFit+vec2(.5); if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0){gl_FragColor=vec4(.025,.005,.005,1.);return;} q=(floor(q*pixels)+.5)/pixels; vec3 c=texture2D(image,q).rgb; if(redMode>0.5){float y=dot(c,vec3(.299,.587,.114));float b=texture2D(image,vec2(clamp(q.x+bleed,0.,1.),q.y)).r; float n=fract(sin(dot(floor(gl_FragCoord.xy/3.0)+tick,vec2(12.9898,78.233)))*43758.5453)-.5; c=vec3(y*1.15+b*.08,y*.25,y*.18)+n*noise; if(redMode>2.5)c=c.gbr;else if(redMode>1.5)c=c.brg; c*=1.0-lines*step(.5,fract(gl_FragCoord.y*.25));} gl_FragColor=vec4(c,1.);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);$('rendererInfo').textContent='WEBGL DISPLAY · CLEAN CAMERA STREAM SEPARATE';}
function paintStop(message){const w=hud.width,h=hud.height,n=$('mode').value==='dual'?2:1;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${Math.max(12,Math.min(26,w/n*.035))}px monospace`;for(let i=0;i<n;i++){ctx.fillText('STOP',w*(i+.5)/n,h*.36);ctx.font=`${Math.max(10,Math.min(16,w/n*.022))}px monospace`;ctx.fillText('REMOVE VIEWER',w*(i+.5)/n,h*.43)}ctx.textAlign='left'}
function stop(message='STOP — CAMERA OFF · REMOVE VIEWER'){$('basicHide').hidden=true;$('autoDisclosure').hidden=true;generation++;cancelSnapshot();faceScan.stop($('faceScan').checked?'FACE LOCALIZATION: NO ACTIVE CAMERA':'FACE LOCALIZATION: OFF');stopObjects($('objectScan').checked?'OBJECT DETECTION: NO ACTIVE CAMERA':'OBJECT DETECTION: OFF');stopAudio();stopRecording();stopMarker($('marker').checked?'PROJECT MARKER SCAN: NO ACTIVE CAMERA':'PROJECT MARKER SCAN: OFF');clearLight($('light').checked?'LIGHT & COLOR: NO ACTIVE SOURCE':'LIGHT & COLOR: OFF');dwell.reset();acquisition=dwell.snapshot(0);simulatedTarget=null;$('perceptionStatus').textContent='PERCEPTION: UNAVAILABLE';if('speechSynthesis' in window)speechSynthesis.cancel();state='STOP';source='';scene.style.visibility='hidden';ctx.clearRect(0,0,hud.width,hud.height);paintStop(message);if(callbackId!==null&&video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(callbackId);callbackId=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.pause();video.srcObject=null;reason=message;$('status').textContent=message;$('status').classList.toggle('alarm',message.startsWith('STOP'));$('panel').hidden=false;$('controls').hidden=true;}
function received(now,token){if(token!==generation||state!=='LIVE')return;lastFrame=now;frameCount++;if(video.requestVideoFrameCallback)callbackId=video.requestVideoFrameCallback(t=>received(t,token));}
async function startCamera({hideControls=false}={}){stop('REQUESTING CAMERA PERMISSION');if(hideControls){$('panel').hidden=true;$('controls').hidden=false}const token=generation;try{if(!gl||!program)throw Error('WebGL unavailable');if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('Camera needs trusted HTTPS or localhost');const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30,max:60}}});if(token!==generation){s.getTracks().forEach(t=>t.stop());return}stream=s;for(const t of s.getVideoTracks()){t.addEventListener('ended',()=>{if(token===generation)stop('STOP — CAMERA ENDED · REMOVE VIEWER')});t.addEventListener('mute',()=>{if(token===generation)stop('STOP — CAMERA INTERRUPTED · REMOVE VIEWER')})}video.srcObject=s;
let playbackTimer;
try {
  await Promise.race([video.play(),new Promise((_,reject)=>{
    playbackTimer=setTimeout(()=>reject(Error('CAMERA PLAYBACK TIMED OUT · TAP START TO RETRY')),8000);
  })]);
} finally { clearTimeout(playbackTimer); }
if(token!==generation)return null;state='LIVE';source='CAMERA';scene.style.visibility='visible';lastFrame=performance.now();lastMedia=video.currentTime;frameCount=0;camFPS=0;if(video.requestVideoFrameCallback)callbackId=video.requestVideoFrameCallback(t=>received(t,token));$('status').textContent='LIVE CAMERA — ADULT BENCH TEST ONLY';return token}catch(e){if(token===generation)stop('STOP — '+(e.message||e.name)+' · REMOVE VIEWER');return null}}
function startSimulation(){stop('STARTING SIMULATION');if(!program){stop('STOP — WEBGL UNAVAILABLE');return}state='LIVE';source='SIMULATED';scene.style.visibility='visible';lastFrame=performance.now();frameCount=0;camFPS=0;$('status').textContent='SIMULATED CAMERA — NO LIVE VIDEO';}
function simulation(now){sx.fillStyle='#29232a';sx.fillRect(0,0,960,540);let g=sx.createLinearGradient(0,0,960,540);g.addColorStop(0,'#546d75');g.addColorStop(1,'#aa755c');sx.fillStyle=g;sx.fillRect(0,0,960,540);sx.fillStyle='#263938';sx.fillRect(0,360,960,180);sx.fillStyle='#d7b493';sx.fillRect(100,120,190,240);sx.fillStyle='#526272';sx.fillRect(650,80,180,300);sx.fillStyle='#edc697';sx.beginPath();const targetX=480+Math.sin(now/3000)*70;sx.arc(targetX,270,48,0,Math.PI*2);sx.fill();simulatedTarget={id:'simulation-target',x:targetX/960,y:.5};acquisition=dwell.update(simulatedTarget,now);$('perceptionStatus').textContent=acquisition.selected?'SIMULATED TARGET SELECTED':'SIMULATED TARGET: DWELL '+Math.round(acquisition.progress*100)+'%';}
function updateOrientation(){const portrait=innerHeight>innerWidth,dual=$('mode').value==='dual';document.body.classList.toggle('dual-view',dual);$('orientationStatus').hidden=!dual||!portrait}
function resize(){
  const displayCap=$('mode').value==='dual'&&$('cardboardPerformance').checked?1:2;
  let scale=Math.min(devicePixelRatio||1,displayCap);
  if(hudRecorder.recording){
    // Avoid drawing pixels the recorder would immediately downsample.
    const captureEdge=Math.max(hudRecorder.canvas.width,hudRecorder.canvas.height);
    scale=Math.min(scale,captureEdge/Math.max(1,innerWidth,innerHeight));
  }
  const w=Math.max(1,Math.round(innerWidth*scale));
  const h=Math.max(1,Math.round(innerHeight*scale));
  for(const canvas of [scene,hud]){
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w;
      canvas.height=h;
    }
  }
}
const uniformLocations=new Map();
function uniform(name,val){if(!uniformLocations.has(name))uniformLocations.set(name,gl.getUniformLocation(program,name));const l=uniformLocations.get(name);if(Array.isArray(val))gl.uniform2fv(l,val);else gl.uniform1f(l,val)}
function drawLevels(x,w,h,u,pad){if(!lightLevels)return;const left=x+w*.62,top=h*.23,bw=w*.29,row=Math.max(u*1.25,11),small=Math.max(9,u*.72);ctx.save();ctx.font=`${small}px monospace`;ctx.fillStyle='#ffd4c5';ctx.textAlign='left';ctx.fillText((source==='SIMULATED'?'SIM':'EST')+' IMAGE RGB / %',left,top);for(const [i,entry] of [lightLevels.frame,lightLevels.center].entries()){const y=top+row*(1+i*2.2);ctx.fillStyle='#ffd4c5';ctx.fillText((i?'CENTER ':'FRAME  ')+entry.brightness.toFixed(0),left,y);for(let c=0;c<3;c++){const yy=y+row*.8+c*row*.34;ctx.fillStyle=['#ff6c61','#8ed68a','#8cb7ff'][c];ctx.fillRect(left,yy,bw*entry.rgb[c]/100,Math.max(1,row*.18))}}const y=top+row*5.8,chartH=Math.max(14,h*.055);ctx.strokeStyle='#ffb7a5';ctx.strokeRect(left,y,bw,chartH);if(lightHistory.length>1){for(const [key,color] of [['frame','#ffb7a5'],['center','#ffffff']]){ctx.strokeStyle=color;ctx.beginPath();lightHistory.forEach((v,i)=>{const xx=left+i*bw/29,yy=y+chartH*(1-v[key]/100);if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)});ctx.stroke()}}ctx.fillStyle='#ffd4c5';ctx.fillText('FRAME / CENTER',left,y+chartH+2);const hy=y+chartH+row*1.5,hh=Math.max(14,h*.04),bar=bw/10;ctx.fillText('F/C DARK → LIGHT',left,hy);for(let i=0;i<8;i++){const bh=hh*lightLevels.histogram[i],ch=hh*lightLevels.centerHistogram[i];ctx.fillStyle='#ff9b80';ctx.fillRect(left+i*bar,hy+row+hh-bh,bar*.34,bh);ctx.fillStyle='#fff';ctx.fillRect(left+i*bar+bar*.38,hy+row+hh-ch,bar*.34,ch)}ctx.restore()}
function drawSoundAnalysis(x,w,h,u,pad){if(!soundLab.armed&&!soundLab.playing)return;const samples=soundLab.playing&&soundLab.waveform?soundLab.waveform:audioSamples;if(!samples)return;ctx.save();const left=x+pad,top=h*.23,width=w*.32,height=Math.max(16,h*.055);ctx.fillStyle='#ffd4c5';ctx.font=`${Math.max(9,u*.72)}px monospace`;ctx.fillText(soundLab.recorder?'CAPTURING AUDIO':soundLab.playing?'TRIGGER WAVEFORM / FICTIONAL':'SOUND / FICTIONAL',left,top);ctx.strokeStyle='#ffb7a5';ctx.strokeRect(left,top+u,width,height);ctx.beginPath();for(let i=0;i<64;i++){const value=samples[Math.floor(i*samples.length/64)],px=left+i*width/63,py=top+u+height*value/255;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.stroke();if(soundLab.lastLabel)ctx.fillText('RANDOM: '+soundLab.lastLabel,left,top+u+height+3,width);ctx.restore()}
function drawAudio(x,w,h,u,pad){if(audioValue===null)return;const left=x+w*.62,top=h*.83,bw=w*.29,hh=Math.max(12,h*.04);ctx.save();ctx.fillStyle='#ffd4c5';ctx.font=`${Math.max(9,u*.72)}px monospace`;ctx.fillText('EST MIC LEVEL '+audioValue.toFixed(0)+'/100',left,top);ctx.strokeStyle='#ffd4c5';ctx.strokeRect(left,top+u,bw,hh);if(audioHistory.length>1){ctx.beginPath();audioHistory.forEach((v,i)=>{const xx=left+i*bw/59,yy=top+u+hh*(1-v/100);if(!i)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)});ctx.stroke()}ctx.restore()}
function drawObjectInset(x,w,h,u,pad){if(source!=='CAMERA'||!objectSelection.selected||!video.videoWidth||video.readyState<2)return;const d=objectResults.find(item=>item.id===objectSelection.id);if(!d)return;const sx=Math.max(0,(d.x-d.w*.1)*video.videoWidth),sy=Math.max(0,(d.y-d.h*.1)*video.videoHeight),ex=Math.min(video.videoWidth,(d.x+d.w*1.1)*video.videoWidth),ey=Math.min(video.videoHeight,(d.y+d.h*1.1)*video.videoHeight),sw=ex-sx,sh=ey-sy;if(sw<=0||sh<=0)return;const iw=Math.min(w*.23,h*.22/.75),ih=iw*.75,ix=x+w-pad-iw,iy=h*.60,scale=Math.min(iw/sw,ih/sh),dw=sw*scale,dh=sh*scale;ctx.save();ctx.fillStyle='#100706';ctx.fillRect(ix-3,iy-3,iw+6,ih+6);ctx.drawImage(video,sx,sy,sw,sh,ix+(iw-dw)/2,iy+(ih-dh)/2,dw,dh);ctx.strokeStyle='#ffd4c5';ctx.strokeRect(ix,iy,iw,ih);ctx.fillStyle='#fff';ctx.font=`${Math.max(9,u*.72)}px monospace`;ctx.textBaseline='top';ctx.fillText('EST INSET: '+(tagFor(d)||d.category),ix,iy-1.2*u,iw);ctx.restore()}
function drawEye(x,w,h,index,count,sw,sh,now){gl.viewport(x,0,w,h);const dimensions=fit(sw,sh,w,h,Number($('scale').value));uniform('imageFit',dimensions);uniform('centre',[count===2?(index===0?-1:1)*Number($('offset').value):0,Number($('vertical').value)]);uniform('distortion',Number($('distortion').value));uniform('redMode',({red:1,green:2,blue:3})[$('vision').value]||0);uniform('lines',Number($('lines').value));uniform('noise',Number($('noise').value));uniform('bleed',Number($('bleed').value));uniform('pixels',[Math.max(1,sw/Number($('resolution').value)),Math.max(1,sh/Number($('resolution').value))]);uniform('tick',Math.floor(now/400));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
ctx.save();ctx.beginPath();ctx.rect(x,0,w,h);ctx.clip();drawObjects(x,w,h,count,index,dimensions);if(source==='CAMERA')faceScan.draw(ctx,x,w,h,count,index,dimensions,Number($('offset').value),Number($('vertical').value),Number($('distortion').value));const u=Math.max(10,Math.min(w,h)*.03),cx=x+w/2+(count===2?(index===0?-1:1)*w*Number($('offset').value):0),cy=h/2-h*Number($('vertical').value);ctx.strokeStyle='#ff987c';ctx.fillStyle='#ffd4c5';ctx.lineWidth=Math.max(1,w/700);ctx.font=`${u}px monospace`;ctx.textBaseline='top';const pad=w*.06;ctx.fillText('EJ / OPTICAL 01',x+pad,h*.08);if(hudRecorder.recording){ctx.save();ctx.fillStyle='#a11e18';ctx.fillRect(x+w*.4,h*.035,w*.2,u*1.5);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(hudRecorder.started?`REC 00:${String(Math.floor(hudRecorder.elapsedSeconds)).padStart(2,'0')}`:`REC START ${Math.floor(hudRecorder.startupElapsedSeconds)}S`,x+w*.5,h*.04,w*.19);ctx.restore()}ctx.fillText(source==='SIMULATED'?'SIMULATED CAMERA':'LIVE CAMERA',x+pad,h*.13);if(count===2&&innerHeight>innerWidth){ctx.save();ctx.fillStyle='#fff2cb';ctx.textAlign='center';ctx.fillText('ROTATE TO LANDSCAPE',x+w*.5,h*.19,w*.84);ctx.restore()}ctx.textAlign='right';ctx.fillText(`CAM ${source==='SIMULATED'?'SIM':video.requestVideoFrameCallback?'REAL':'EST'} ${camFPS.toFixed(0)} FPS`,x+w-pad,h*.08);ctx.fillText(`RENDER REAL ${renderFPS.toFixed(0)} FPS`,x+w-pad,h*.13);ctx.textAlign='left';drawLevels(x,w,h,u,pad);drawAudio(x,w,h,u,pad);drawSoundAnalysis(x,w,h,u,pad);drawObjectInset(x,w,h,u,pad);if(source==='CAMERA'&&objectSelection.id!==null)ctx.fillText(objectSelection.selected?'EST CENTER / SELECTED':`EST CENTER / DWELL ${Math.round(objectSelection.progress*100)}%`,x+pad,h*.76,w*.5);ctx.fillText('MONO / NO DEPTH',x+pad,h*.83);ctx.fillText(lightReading===null?'REL LIGHT N/A':`${source==='SIMULATED'?'SIM':'EST'} REL LIGHT ${lightReading.toFixed(0)}/100`,x+pad,h*.88);if(source==='CAMERA'&&markerId){ctx.fillText('PROJECT MARKER',x+pad,h*.53);ctx.fillText(markerLabels[markerId]||markerId,x+pad,h*.58,w-2*pad)}if($('fiction').value!=='off'){ctx.fillText('SIMULATED FAULT',x+pad,h*.63);ctx.fillText($('fiction').value,x+pad,h*.68,w-2*pad)}if(source==='SIMULATED'){ctx.fillText(acquisition.selected?'SIM TARGET / SELECTED':`SIM TARGET / DWELL ${Math.round(acquisition.progress*100)}%`,x+pad,h*.76);if(acquisition.selected&&simulatedTarget){const iw=Math.min(w*.23,h*.22/.75),ih=iw*.75,ix=x+w-pad-iw,iy=h*.60;ctx.fillStyle='#100706';ctx.fillRect(ix-3,iy-3,iw+6,ih+6);ctx.drawImage(sim,Math.max(0,simulatedTarget.x*960-75),195,150,150,ix,iy,iw,ih);ctx.strokeStyle='#ffd4c5';ctx.strokeRect(ix,iy,iw,ih);ctx.fillStyle='#fff';ctx.font=`${Math.max(9,u*.72)}px monospace`;ctx.fillText(simulatedLabel?'SIM: '+simulatedLabel:'SIMULATED INSET',ix,iy-1.2*u,iw)}}ctx.beginPath();ctx.moveTo(cx-u,cy);ctx.lineTo(cx-u*.35,cy);ctx.moveTo(cx+u*.35,cy);ctx.lineTo(cx+u,cy);ctx.moveTo(cx,cy-u);ctx.lineTo(cx,cy-u*.35);ctx.moveTo(cx,cy+u*.35);ctx.lineTo(cx,cy+u);ctx.stroke();if(count===2&&$('alignmentGuide').checked){ctx.save();ctx.strokeStyle='#ffe4c2';ctx.lineWidth=Math.max(1,w/700);const guideRadius=Math.min(w,h)*Number($('alignmentSize').value)/100;ctx.beginPath();ctx.arc(cx,cy,guideRadius,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffe4c2';ctx.textAlign='center';ctx.font=`${Math.max(9,u*.72)}px monospace`;ctx.fillText(index===0?'LEFT EYE GUIDE':'RIGHT EYE GUIDE',cx,cy+guideRadius+u*.7,w*.8);ctx.restore()}if($('grid').checked){ctx.strokeStyle='#fff9';for(let i=1;i<8;i++){ctx.beginPath();ctx.moveTo(x+w*i/8,0);ctx.lineTo(x+w*i/8,h);ctx.moveTo(x,h*i/8);ctx.lineTo(x+w,h*i/8);ctx.stroke()}}ctx.restore()}
function render(now){
  try{
    resize();
    const w=hud.width,h=hud.height;
    if(state==='LIVE'){
      if(source==='SIMULATED')lastFrame=now;
      else if(!video.requestVideoFrameCallback&&video.currentTime!==lastMedia&&video.readyState>=2){
        lastMedia=video.currentTime;
        lastFrame=now;
        frameCount++;
      }
      if(isStale(now,lastFrame))stop('STOP — STALE FRAME · REMOVE VIEWER');
    }
    if(now-epoch>=1000){
      camFPS=frameRate(frameCount,now-epoch);
      renderFPS=frameRate(renderCount,now-epoch);
      frameCount=renderCount=0;
      epoch=now;
    }
    if(state==='LIVE'){
      const simulated=source==='SIMULATED';
      const image=simulated?sim:video;
      const sw=simulated?sim.width:video.videoWidth;
      const sh=simulated?sim.height:video.videoHeight;
      const recording=hudRecorder.recording;
      const startingRecorder=recording&&!hudRecorder.started;
      const renderInterval=startingRecorder?100:1000/15;
      if(!recording)lastRecordingRender=-Infinity;
      if(sw&&sh&&(!recording||now-lastRecordingRender>=renderInterval)){
        if(recording)lastRecordingRender=now;
        if(simulated){simulation(now);frameCount++}
        ctx.clearRect(0,0,w,h);
        sampleAudio(now);
        if(source==='CAMERA'&&!startingRecorder){
          scanMarker(now);
          scanObjects(now);
          if($('faceScan').checked)faceScan.scan(now);
        }
        sampleLight(image,now);
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        const count=$('mode').value==='dual'?2:1;
        for(let i=0;i<count;i++){
          const x=Math.floor(w*i/count),right=Math.floor(w*(i+1)/count);
          drawEye(x,right-x,h,i,count,sw,sh,now);
        }
        captureSnapshotFrame();
        if(recording){hudRecorder.frame(scene,hud,now);updateRecordingTime()}
        renderCount++;
      }
    }else{
      ctx.clearRect(0,0,w,h);
      if(gl){
        gl.viewport(0,0,w,h);
        gl.clearColor(.06,.015,.012,1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      paintStop(reason);
    }
  }catch(e){
    stop('STOP — RENDER ERROR · REMOVE VIEWER');
    console.error(e);
  }
  requestAnimationFrame(render);
}
for(const id of ['scale','offset','vertical','distortion','lines','noise','bleed','alignmentSize']){const el=$(id),out=$(id+'Value');const update=()=>out.value=el.value;el.addEventListener('input',update);update()}
loadMarkerLabels();$('saveMarkerLabel').onclick=saveMarkerLabel;$('deleteMarkerLabel').onclick=deleteMarkerLabel;restoreCalibration();$('saveCalibration').onclick=saveCalibration;$('resetCalibration').onclick=resetCalibration;loadMemory();$('saveLabel').onclick=saveMemory;$('deleteLabel').onclick=deleteMemory;window.addEventListener('storage',event=>{if(event.key===MEMORY_KEY||event.key===null)loadMemory();if(event.key===MARKER_MEMORY_KEY||event.key===null)loadMarkerLabels()});
$('boot').onclick=()=>{stop('BOOT — INITIALIZING');const token=generation;const lines=['BOOT — OPTICAL SYSTEM INITIALIZING','BOOT — DISPLAY AND SAFETY CHECK','BOOT COMPLETE — CHOOSE A SOURCE'];lines.forEach((line,i)=>setTimeout(()=>{if(generation===token){reason=line;$('status').textContent=line}},i*1100));if($('voice').checked&&$('basicSound').checked&&'speechSynthesis' in window){const voice=speechSynthesis.getVoices().find(v=>v.localService);if(voice){const utterance=new SpeechSynthesisUtterance('Optical system initialized. Select a source.');utterance.voice=voice;utterance.volume=.35;speechSynthesis.speak(utterance)}else $('status').textContent='BOOT — LOCAL VOICE UNAVAILABLE'}};
$('soundFiles').onchange=renderFiledSound;$('armSound').onclick=armSound;$('disarmSound').onclick=()=>stopSoundLab();$('soundThreshold').oninput=()=>{$('soundThresholdValue').value=$('soundThreshold').value;if(soundLab.armed)soundLab.threshold=Number($('soundThreshold').value)};$('playSound').onclick=playFiledSound;$('deleteSound').onclick=async()=>{const id=Number($('soundFiles').value);if(!id){$('soundLabStatus').textContent='CHOOSE A FILED SOUND';return}try{await soundLab.remove(id);$('soundLabStatus').textContent='SOUND FILE DELETED'}catch(e){$('soundLabStatus').textContent='COULD NOT DELETE SOUND FILE'}};$('clearSounds').onclick=async()=>{if(!confirm('Permanently delete all filed sounds from this browser?'))return;stopSoundLab();try{await soundLab.clear();$('soundLabStatus').textContent='ALL SOUND FILES DELETED'}catch(e){$('soundLabStatus').textContent='COULD NOT DELETE SOUND FILES'}};refreshSoundFiles();
$('startAudio').onclick=startAudio;$('stopAudio').onclick=()=>stopAudio();
$('takeSnapshot').onclick=requestSnapshot;$('discardSnapshot').onclick=()=>{discardSnapshot();$('snapshotStatus').textContent='IMAGE DISCARDED'};
$('recordingLimit').onchange=()=>{$('recordingTime').textContent=`00:00 / 00:${String(Number($('recordingLimit').value)/1000).padStart(2,'0')}`};
$('retryRecording').onclick=()=>{$('recordingSize').value='640';startRecording(true)};$('startRecording').onclick=()=>startRecording();$('stopRecording').onclick=stopRecording;$('discardRecording').onclick=()=>{discardRecording();$('recordingStatus').textContent='VIDEO DISCARDED'};
$('faceScan').onchange=()=>{if(!$('faceScan').checked)faceScan.stop('FACE LOCALIZATION: OFF');else if(source==='CAMERA'&&state==='LIVE')faceScan.begin(performance.now());else faceScan.stop('FACE LOCALIZATION: NO ACTIVE CAMERA')};
$('objectScan').onchange=()=>{if(!$('objectScan').checked)stopObjects('OBJECT DETECTION: OFF');else if(source==='CAMERA'&&state==='LIVE')beginObjects(performance.now());else stopObjects('OBJECT DETECTION: NO ACTIVE CAMERA')};
$('marker').onchange=()=>{if(!$('marker').checked)stopMarker('PROJECT MARKER SCAN: OFF');else if(source==='CAMERA'&&state==='LIVE')beginMarker();else stopMarker('PROJECT MARKER SCAN: NO ACTIVE CAMERA')};
$('light').onchange=()=>clearLight($('light').checked?'LIGHT & COLOR: WAITING FOR SOURCE':'LIGHT & COLOR: OFF');
$('cardboardPreset').onclick=()=>{if(hudRecorder.busy){$('cardboardPresetStatus').textContent='Stop or finish the recording before changing display setup.';return}$('mode').value='dual';$('cardboardPerformance').checked=true;$('recordingSize').value='640';updateOrientation();$('cardboardPresetStatus').textContent='Two-eye view and lower-load rendering selected. Review optical alignment before use.'};
$('mode').addEventListener('change',updateOrientation);window.addEventListener('resize',updateOrientation);updateOrientation();
const manualSetup=new URLSearchParams(location.search).get('setup')==='1';
const settingIds=['mode','vision','basicSound','grid','alignmentGuide','cardboardPerformance',
  'faceScan','objectScan','marker','light','voice','scale','offset','vertical','distortion',
  'alignmentSize','lines','noise','bleed','fiction','resolution','soundThreshold','recordingLimit','recordingSize'];
const preferencesCookie='ejhud-settings';
let pendingCameraGeneration=null;
function syncBasic(){
  $('basicMode').value=$('mode').value;
  $('basicVision').value=$('vision').value;
  $('basicHide').hidden=state!=='LIVE';
}
function savePreferences(){
  if(manualSetup)return;
  const values=Object.fromEntries(settingIds.map(id=>{
    const control=$(id);
    return [id,control.type==='checkbox'?control.checked:control.value];
  }));
  document.cookie=preferencesCookie+'='+encodeURIComponent(JSON.stringify(values))+
    '; Max-Age=31536000; Path=/; SameSite=Strict'+(location.protocol==='https:'?'; Secure':'');
}
function initializeSettings(){
  if(!manualSetup){
    for(const id of ['light','marker','objectScan','faceScan','voice'])$(id).checked=true;
    try{
      const cookie=document.cookie.split('; ').find(item=>item.startsWith(preferencesCookie+'='));
      const saved=JSON.parse(decodeURIComponent(cookie?.slice(preferencesCookie.length+1)||'{}'));
      for(const id of settingIds){
        const control=$(id), value=saved[id];
        if(control.type==='checkbox'&&typeof value==='boolean')control.checked=value;
        if(control.tagName==='SELECT'&&[...control.options].some(option=>option.value===value))control.value=value;
        if(control.type==='range'&&typeof value==='string'&&value!==''&&Number(value)>=Number(control.min)&&Number(value)<=Number(control.max))control.value=value;
      }
    }catch{}
    updateOpticalOutputs();
    $('soundThresholdValue').value=$('soundThreshold').value;
    $('recordingLimit').onchange();
    updateOrientation();
  }
  syncBasic();
  function selectSettings(advanced){
    $('basicSettings').hidden=advanced;
    $('advancedSettings').hidden=!advanced;
    $('advancedTab').setAttribute('aria-pressed',String(advanced));
    $('basicTab').setAttribute('aria-pressed',String(!advanced));
    syncBasic();
  }
  selectSettings(manualSetup);
  $('basicTab').onclick=()=>selectSettings(false);
  $('advancedTab').onclick=()=>selectSettings(true);
  for(const id of settingIds)$(id).addEventListener('change',()=>{savePreferences();syncBasic()});
  for(const id of ['cardboardPreset','resetCalibration','saveCalibration']){
    $(id).addEventListener('click',()=>{savePreferences();syncBasic()});
  }
  const ensureCamera=()=>{if(source!=='CAMERA'&&pendingCameraGeneration!==generation)startExperience(false)};
  $('basicMode').onchange=()=>{
    $('mode').value=$('basicMode').value;
    $('mode').dispatchEvent(new Event('change'));
    ensureCamera();
  };
  $('basicVision').onchange=()=>{
    $('vision').value=$('basicVision').value;
    $('vision').dispatchEvent(new Event('change'));
    ensureCamera();
  };
  $('basicSound').onchange=()=>{
    if(!$('basicSound').checked){
      $('autoDisclosure').hidden=true;
      stopAudio();
      if('speechSynthesis' in window)speechSynthesis.cancel();
    }
    if(source!=='CAMERA')ensureCamera();
    else if($('basicSound').checked)enableExperienceSound(generation);
  };
  $('basicStart').onclick=ensureCamera;
  $('basicStop').onclick=()=>stop();
  $('basicRestart').onclick=()=>{if(confirm('Restart camera and sound with the current settings?'))startExperience(false)};
  $('basicHide').onclick=()=>$('hide').click();
}

const tagStorageKey='ej-hud-object-tags-v1';
const tagObservations=new Map();
let objectTags=Object.create(null), identifyJob=null, tagNoticeTimer=null;
function loadTags(){
  try { Object.assign(objectTags,JSON.parse(localStorage.getItem(tagStorageKey)||'{}')); } catch{}
}
function tagFor(d){return d.tagKey?objectTags[d.tagKey]:null}
function cancelIdentify(){
  const job=identifyJob;
  identifyJob=null;
  clearTimeout(tagNoticeTimer);
  tagNoticeTimer=null;
  if(job){
    clearTimeout(job.timeout);
    clearTimeout(job.warning);
    try {job.recognition?.abort()} catch{}
  }
  $('identifyPrompt').hidden=true;
  $('identifyPrompt').classList.remove('warning','guess');
  $('identifyListen').hidden=true;
  $('identifyListen').textContent='Identify';
}
function objectTagKey(d){
  if(d.category.toLowerCase()==='person')return null;
  const x=Math.max(0,Math.min(objectCanvas.width-1,Math.round((d.x+d.w/2)*objectCanvas.width)));
  const y=Math.max(0,Math.min(objectCanvas.height-1,Math.round((d.y+d.h/2)*objectCanvas.height)));
  const rgb=objectContext.getImageData(x,y,1,1).data;
  return JSON.stringify([d.category,...Array.from(rgb.slice(0,3),v=>v>>6)]);
}
function observeTag(){
  if(manualSetup)return;
  const current=new Map();
  for(const d of objectResults){
    try { d.tagKey=objectTagKey(d); } catch { continue; }
    if(!d.tagKey)continue;
    const previous=tagObservations.get(d.id);
    current.set(d.id,previous?.key===d.tagKey?previous:{key:d.tagKey,first:objectFrameTime});
  }
  tagObservations.clear();
  for(const [id,value] of current)tagObservations.set(id,value);
  if(identifyJob||tagNoticeTimer||!objectSelection.selected||soundLab.playing||soundLab.recorder||soundLab.filing)return;
  const selected=objectResults.find(d=>d.id===objectSelection.id);
  const sighting=selected&&current.get(selected.id);
  if(!sighting||tagFor(selected)||objectFrameTime-sighting.first<1000)return;
  if(Object.keys(objectTags).length>=100||objectResults.filter(d=>d.tagKey===sighting.key).length!==1)return;
  const job={key:sighting.key,id:selected.id};
  identifyJob=job;
  $('identifyStatus').textContent='UNTAGGED OBJECT · '+selected.category;
  $('identifyPrompt').hidden=false;
  $('identifyPrompt').classList.add('warning');
  job.warning=setTimeout(()=>{if(identifyJob===job)listenForTag(job)},850);
  job.timeout=setTimeout(()=>{if(identifyJob===job)finishTag('Identify timed out')},12000);
}
function finishTag(message){
  cancelIdentify();
  $('identifyStatus').textContent=message;
  $('identifyPrompt').hidden=false;
  tagNoticeTimer=setTimeout(()=>{tagNoticeTimer=null;$('identifyPrompt').hidden=true},6000);
}
function listenForTag(job){
  if(identifyJob!==job)return;
  if(!objectResults.some(d=>d.id===job.id&&d.tagKey===job.key)){cancelIdentify();return}
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const track=audioStream?.getAudioTracks()[0];
  if(!Recognition||!('processLocally' in Recognition.prototype)||track?.readyState!=='live'){
    showObjectGuess(job);
    return;
  }
  const recognition=new Recognition();
  job.recognition=recognition;
  recognition.processLocally=true;
  recognition.lang='en-US';
  $('identifyStatus').textContent='IDENTIFY · Speak now';
  $('identifyListen').hidden=true;
  recognition.onresult=event=>{
    if(identifyJob!==job||recognition!==job.recognition||!event.results[0]?.isFinal)return;
    const text=event.results[0][0].transcript.trim().slice(0,64);
    if(!text){finishTag('No speech recognized');return}
    saveObjectTag(job,text);
  };
  recognition.onerror=event=>{
    if(identifyJob!==job)return;
    if(recognition!==job.recognition)return;
    if(event.error==='not-allowed'&&!job.tapped)offerIdentifyTap();
    else if(event.error==='language-not-supported'&&typeof Recognition.install==='function'){
      $('identifyStatus').textContent='Install the English (US) pack to identify objects';
      $('identifyListen').textContent='Install speech pack';
      $('identifyListen').hidden=false;
      job.needsPack=true;
    }else finishTag('Identify unavailable');
  };
  recognition.onend=()=>{
    if(identifyJob===job&&recognition===job.recognition&&!job.needsPack&&$('identifyListen').hidden)finishTag('No speech recognized');
  };
  try {recognition.start(track)} catch{
    if(job.tapped)finishTag('Identify unavailable');
    else offerIdentifyTap();
  }
}
function showObjectGuess(job){
  const [category,r,g,b]=JSON.parse(job.key);
  const color=Math.max(r,g,b)===0?'Dark':Math.min(r,g,b)===3?'Bright':
    r>g&&r>b?'Red':g>r&&g>b?'Green':b>r&&b>g?'Blue':
    r===g&&r>b?'Golden':r===b&&r>g?'Purple':g===b&&g>r?'Teal':'Gray';
  const guess=color+' '+category;
  $('identifyStatus').textContent='GUESS · '+guess;
  $('identifyPrompt').classList.remove('warning');
  $('identifyPrompt').classList.add('guess');
  clearTimeout(job.timeout);
  job.timeout=setTimeout(()=>saveObjectTag(job,guess),1800);
}
function saveObjectTag(job,text){
  if(identifyJob!==job)return;
  if(!objectResults.some(d=>d.id===job.id&&d.tagKey===job.key)){cancelIdentify();return}
  try{
    const saved=JSON.parse(localStorage.getItem(tagStorageKey)||'{}');
    if(!Object.hasOwn(saved,job.key)){
      saved[job.key]=text;
      localStorage.setItem(tagStorageKey,JSON.stringify(saved));
    }
    objectTags[job.key]=saved[job.key];
    finishTag('TAG FILED · '+objectTags[job.key]);
  }catch{finishTag('Tag could not be saved')}
}
function offerIdentifyTap(){
  $('identifyStatus').textContent='Tap Identify to speak a permanent tag';
  $('identifyListen').hidden=false;
}
$('identifyListen').onclick=async()=>{
  const job=identifyJob;
  if(!job)return;
  if(job.needsPack){
    clearTimeout(job.timeout);
    $('identifyListen').hidden=true;
    $('identifyStatus').textContent='Installing the on-device speech pack';
    try{
      const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
      const installed=await Recognition.install({langs:['en-US'],processLocally:true});
      if(identifyJob===job)finishTag(installed?'Speech pack ready · center the object again':'Speech pack unavailable');
    }catch{
      if(identifyJob===job)finishTag('Speech pack unavailable');
    }
    return;
  }
  job.tapped=true;
  listenForTag(job);
};

async function startExperience(hideControls=true){
  const starting=startCamera({hideControls});
  const requestGeneration=generation;
  pendingCameraGeneration=requestGeneration;
  const token=await starting;
  if(pendingCameraGeneration===requestGeneration)pendingCameraGeneration=null;
  if(token!==generation||state!=='LIVE'||source!=='CAMERA')return;
  syncBasic();
  if($('basicSound').checked)await enableExperienceSound(token);
}
async function enableExperienceSound(token){$('autoDisclosure').hidden=false;const starting=startAudio();const audioRequest=audioEpoch;const enabled=await starting;if((audioRequest!==audioEpoch&&audioStream)||token!==generation||state!=='LIVE'||!$('basicSound').checked)return;$('autoDisclosure').hidden=true;if(enabled){const armed=await armSound();if(token===generation&&state==='LIVE'&&!armed){$('soundIndicator').textContent='SOUND ANALYSIS UNAVAILABLE · OPEN CONTROLS';$('soundIndicator').hidden=false}}else{$('micIndicator').textContent='MICROPHONE UNAVAILABLE · OPEN CONTROLS';$('micIndicator').hidden=false}}
$('camera').onclick=()=>manualSetup?startCamera():startExperience(false);$('simulate').onclick=startSimulation;$('stop').onclick=()=>stop();$('hide').onclick=()=>{if(state==='LIVE'){$('panel').hidden=true;$('controls').hidden=false}};$('controls').onclick=()=>stop('STOP — CONTROLS OPEN · REMOVE VIEWER');document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('STOP — PAGE HIDDEN · REMOVE VIEWER')});window.addEventListener('pagehide',()=>stop('STOP — PAGE CLOSED'));scene.addEventListener('webglcontextlost',e=>{e.preventDefault();program=null;stop('STOP — GRAPHICS CONTEXT LOST · REMOVE VIEWER')});scene.addEventListener('webglcontextrestored',()=>{try{initGL()}catch(e){stop('STOP — GRAPHICS UNAVAILABLE')}});try{initGL()}catch(e){$('rendererInfo').textContent='WEBGL UNAVAILABLE';stop('STOP — WEBGL UNAVAILABLE')}requestAnimationFrame(render);
loadTags();
initializeSettings();
if(!manualSetup&&program)startExperience(true);
