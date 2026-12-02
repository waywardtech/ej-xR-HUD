// Face locations only; no face identity, embeddings or recognition.
import {FaceDetector} from './vendor/mediapipe/vision_bundle.mjs';
let detector=null;
onmessage=async event=>{
 const {type,bitmap}=event.data;
 try{
  if(type==='init'){
   const files={wasmLoaderPath:new URL('./vendor/mediapipe/wasm/vision_wasm_module_internal.js',self.location.href).href,wasmBinaryPath:new URL('./vendor/mediapipe/wasm/vision_wasm_module_internal.wasm',self.location.href).href};
   detector=await FaceDetector.createFromOptions(files,{baseOptions:{modelAssetPath:'./models/blaze_face_short_range.tflite',delegate:'CPU'},runningMode:'IMAGE',minDetectionConfidence:.6});
   postMessage({type:'ready'});return;
  }
  if(type==='detect'&&bitmap&&detector){const width=bitmap.width,height=bitmap.height;const result=detector.detect(bitmap);bitmap.close();postMessage({type:'result',width,height,faces:result.detections.map(d=>({score:d.categories[0]?.score||0,box:d.boundingBox}))});return}
 }catch(error){bitmap?.close?.();postMessage({type:'error',message:String(error?.message||error)})}
};
