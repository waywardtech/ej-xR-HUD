// Composited, video-only capture. No media is saved until the user downloads it.
export class HudRecorder {
  constructor({onStatus,onReady,maxDuration=30000,maxBytes=50*1024*1024,startTimeout=20000,finishTimeout=5000}={}) {
    this.onStatus=onStatus||(()=>{});this.onReady=onReady||(()=>{});this.maxDuration=maxDuration;this.maxBytes=maxBytes;this.startTimeout=startTimeout;this.finishTimeout=finishTimeout;
    this.canvas=document.createElement('canvas');this.context=this.canvas.getContext('2d',{alpha:false});this.recorder=null;this.stream=null;this.parts=[];this.total=0;this.failed=false;this.timer=null;this.startedAt=null;this.requestedAt=null;this.endedAt=null;this.startedEvent=false;this.stopRequested=false;this.startTimer=null;this.stopTimer=null;this.finishRecording=null;this.lastFrameAt=-Infinity;
    this.submittedFrames=0;
  }
  start(width,height,duration=this.maxDuration,maxDimension=1280,{preferAlternate=false}={}) {
    if(!Number.isFinite(duration)||duration<=0||duration>30000)throw Error('Invalid recording limit');
    if(!Number.isFinite(maxDimension)||maxDimension<320||maxDimension>1280)throw Error('Invalid recording size');
    if(this.recorder)throw Error('Recording is already active or finishing');
    this.maxDuration=duration;
    if(!this.context||!this.canvas.captureStream||typeof MediaRecorder==='undefined')throw Error('Recording is not supported in this browser');
    const scale=Math.min(1,maxDimension/Math.max(width,height));this.canvas.width=Math.max(2,Math.round(width*scale));this.canvas.height=Math.max(2,Math.round(height*scale));
    try {
      this.stream=this.canvas.captureStream(15);
      if(!this.stream.getVideoTracks()[0])throw Error('Canvas video capture unavailable');
      const preferred=preferAlternate?['video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4','video/webm']:['video/webm;codecs=vp8','video/mp4','video/webm','video/webm;codecs=vp9'];
      const candidates=typeof MediaRecorder.isTypeSupported==='function'?preferred.filter(x=>{try{return MediaRecorder.isTypeSupported(x)}catch{return false}}):[];let lastError;
      for(const type of [...candidates,undefined]){
        let active;
        try {
          active=type?new MediaRecorder(this.stream,{mimeType:type}):new MediaRecorder(this.stream);this.recorder=active;
          this.parts=[];this.total=0;this.failed=false;this.startedEvent=false;this.stopRequested=false;this.startedAt=null;this.endedAt=null;this.lastFrameAt=-Infinity;this.submittedFrames=0;
          active.onstart=()=>{if(this.recorder!==active||this.stopRequested||active.state==='inactive')return;clearTimeout(this.startTimer);this.startedEvent=true;this.startedAt=performance.now();this.onStatus('RECORDING · VIDEO ONLY');this.timer=setTimeout(()=>{this.onStatus('RECORDING TIME LIMIT — FINISHING');this.stop()},this.maxDuration)};
          active.ondataavailable=e=>{if(this.recorder!==active)return;if(e.data?.size){this.total+=e.data.size;if(this.total>this.maxBytes){this.failed=true;this.onStatus('RECORDING TOO LARGE — DISCARDED');this.stop()}else if(!this.failed)this.parts.push(e.data)}};
          active.onerror=()=>{if(this.recorder!==active)return;this.failed=true;this.onStatus('RECORDING FAILED — DISCARDED');this.stop()};
          const finish=()=>{if(this.recorder!==active)return;if(this.endedAt===null)this.endedAt=performance.now();clearTimeout(this.timer);clearTimeout(this.startTimer);clearTimeout(this.stopTimer);this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.recorder=null;this.finishRecording=null;const blob=!this.failed&&this.parts.length?new Blob(this.parts,{type:active.mimeType||'video/webm'}):null;this.parts=[];this.onReady(blob)};this.finishRecording=finish;active.onstop=finish;
          this.requestedAt=performance.now();
          this.onStatus('STARTING RECORDING · VIDEO ONLY');
          this.startTimer=setTimeout(()=>{
            if(this.recorder!==active||this.startedEvent||this.stopRequested)return;
            this.failed=true;
            const detail=this.submittedFrames
              ? 'ENCODER DID NOT START ('+this.submittedFrames+' HUD FRAMES SUBMITTED)'
              : 'NO HUD FRAMES SUBMITTED';
            this.onStatus('RECORDING START TIMED OUT · '+detail+' — DISCARDED');
            if(active.state==='inactive')finish();
            else this.stop();
          },this.startTimeout);
          active.start(1000);
          return;
        } catch(e) {
          lastError=e;clearTimeout(this.timer);clearTimeout(this.startTimer);this.recorder=null;this.finishRecording=null;
          if(active&&active.state!=='inactive')try{active.stop()}catch{}
        }
      }
      throw lastError||Error('No recording format available');
    } catch(e) {clearTimeout(this.startTimer);clearTimeout(this.timer);clearTimeout(this.stopTimer);this.finishRecording=null;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.recorder=null;throw e}
  }
  frame(scene,hud,now=performance.now()){
    if(!this.recorder||this.recorder.state!=='recording'||this.stopRequested||now-this.lastFrameAt<1000/15)return;
    this.lastFrameAt=now;
    this.context.drawImage(scene,0,0,this.canvas.width,this.canvas.height);
    this.context.drawImage(hud,0,0,this.canvas.width,this.canvas.height);
    this.submittedFrames++;
  }
  stop() {
    const active = this.recorder;
    if (!active) return;
    // An encoder may become inactive before delivering its error or final
    // data. Discard failures immediately, but let a normal final chunk arrive.
    if (active.state === 'inactive' && this.failed) {
      this.finishRecording?.();
      return;
    }
    if (this.stopRequested) return;
    this.endedAt = performance.now();
    this.stopRequested = true;
    clearTimeout(this.timer);
    clearTimeout(this.startTimer);
    if (!this.startedEvent && !this.failed) {
      this.failed = true;
      this.onStatus('RECORDING CANCELLED DURING STARTUP — DISCARDED');
    }
    this.stopTimer = setTimeout(() => {
      if (this.recorder !== active) return;
      this.failed = true;
      this.onStatus('RECORDING FINISH TIMED OUT — DISCARDED');
      this.finishRecording?.();
    }, this.finishTimeout);
    if (active.state === 'inactive') return;
    try {
      active.stop();
    } catch {
      this.failed = true;
      this.onStatus('RECORDING FAILED — DISCARDED');
      this.finishRecording?.();
    }
  }

  get startupElapsedSeconds(){return this.recorder&&!this.startedEvent&&this.requestedAt!==null?Math.min(this.startTimeout/1000,Math.max(0,(performance.now()-this.requestedAt)/1000)):0}
  get elapsedSeconds(){return this.startedAt===null?0:Math.max(0,Math.min(this.maxDuration/1000,((this.endedAt??performance.now())-this.startedAt)/1000))}
  get started(){return this.startedEvent && this.recording}
  get recording(){return this.recorder?.state==='recording'&&!this.stopRequested}
  get busy(){return this.recorder!==null}
}
