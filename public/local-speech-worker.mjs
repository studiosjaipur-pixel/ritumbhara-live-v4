// Opt-in local speech worker. This downloads model weights only; audio is never uploaded.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.useBrowserCache = true;
env.remoteHost = 'https://huggingface.co/';
env.backends.onnx.wasm.numThreads = 1;
const model = 'onnx-community/whisper-tiny';
const revision = 'ff4177021cc41f7db950912b73ea4fdf7d01d8e7';
let recognizer;
async function loadModel(){
  if (!recognizer) recognizer = await pipeline('automatic-speech-recognition',model,{revision,device:'wasm',dtype:'q8',progress_callback:progress=>{
    self.postMessage({type:'progress',value:typeof progress.progress==='number'?Math.round(progress.progress):null});
  }});
  return recognizer;
}
self.onmessage = async event => {
  const data=event.data;
  if(!data||!['load','transcribe'].includes(data.type))return;
  try {
    const asr=await loadModel();
    if(data.type==='load'){self.postMessage({type:'ready'});return;}
    if(!(data.audio instanceof Float32Array)||data.audio.length<1600||data.audio.length>320000){self.postMessage({type:'error',message:'Please record a short request (up to 20 seconds).'});return;}
    const output=await asr(data.audio,{task:'transcribe',language:data.language==='hi-IN'?'hindi':'english',return_timestamps:false,max_new_tokens:128});
    const text=String(Array.isArray(output)?output[0]?.text:output?.text||'').trim().slice(0,500);
    data.audio.fill(0);
    self.postMessage(text?{type:'transcript',text}:{type:'error',message:'No speech recognised. Try again or type.'});
  } catch {self.postMessage({type:'error',message:'The on-device model could not run. Check your connection for the first model download, or use device dictation or type.'});}
};
