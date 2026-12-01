// Decode only project marker IDs. Arbitrary QR content is discarded inside the worker.
importScripts('./vendor/jsqr/jsQR.js');
onmessage = event => {
  const {width,height,pixels}=event.data;
  try {
    const result=jsQR(new Uint8ClampedArray(pixels),width,height,{inversionAttempts:'dontInvert'});
    const value=result?.data;
    const match=typeof value==='string' ? /^EJHUD:([A-Z0-9_-]{1,24})$/.exec(value) : null;
    postMessage({id:match?match[1]:null});
  } catch (error) { postMessage({error:'decode failed'}); }
};
