// Experimental, local-only object detector. Images never leave this worker.
import {ObjectDetector} from './vendor/mediapipe/vision_bundle.mjs';
let detector=null;
onmessage=async event=>{
 const {type,bitmap}=event.data;
 try{
  if(type==='init'){
   const files={wasmLoaderPath:new URL('./vendor/mediapipe/wasm/vision_wasm_module_internal.js',self.location.href).href,wasmBinaryPath:new URL('./vendor/mediapipe/wasm/vision_wasm_module_internal.wasm',self.location.href).href};
   detector=await ObjectDetector.createFromOptions(files,{baseOptions:{modelAssetPath:'./models/efficientdet_lite0_float16.tflite',delegate:'CPU'},runningMode:'IMAGE',scoreThreshold:.5,maxResults:5});
   postMessage({type:'ready'});return;
  }
  if(type==='detect'&&bitmap&&detector){const width=bitmap.width,height=bitmap.height;const result=detector.detect(bitmap);bitmap.close();postMessage({type:'result',width,height,detections:result.detections.map(d=>({category:d.categories[0]?.categoryName||'object',score:d.categories[0]?.score||0,box:d.boundingBox}))});return}
 }catch(error){bitmap?.close?.();postMessage({type:'error',message:String(error?.message||error)})}
};
