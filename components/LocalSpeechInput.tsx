"use client";
import { useEffect, useRef, useState } from "react";

type Phase="idle"|"loading"|"ready"|"requesting"|"recording"|"processing"|"error";
const button="min-h-[44px] px-3 rounded-sm border border-charcoal/25 text-sm font-medium disabled:opacity-50";
const MAX_MS=20000,MAX_BYTES=2*1024*1024;
export default function LocalSpeechInput({language,disabled,onText,onBusy}:{language:string;disabled:boolean;onText:(text:string)=>void;onBusy:(busy:boolean)=>void}){
  const [phase,setPhase]=useState<Phase>("idle"),[supported,setSupported]=useState(false),[note,setNote]=useState("");
  const worker=useRef<Worker|null>(null),stream=useRef<MediaStream|null>(null),recorder=useRef<MediaRecorder|null>(null);
  const chunks=useRef<Blob[]>([]),size=useRef(0),generation=useRef(0);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const callbacks=useRef({onText,onBusy});callbacks.current={onText,onBusy};
  function setStage(p:Phase){setPhase(p);callbacks.current.onBusy(["loading","requesting","recording","processing"].includes(p));}
  function clearTimer(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}}
  function stopTracks(){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;}
  function cleanup(){
    generation.current++;clearTimer();const r=recorder.current;recorder.current=null;if(r){r.ondataavailable=null;r.onstop=null;r.onerror=null;try{if(r.state!=="inactive")r.stop();}catch{}}
    stopTracks();chunks.current=[];size.current=0;worker.current?.terminate();worker.current=null;
  }
  function fail(message:string){cleanup();setStage("error");setNote(message);}
  function cancel(){cleanup();setStage("idle");setNote("On-device speech stopped. Your recording was discarded.");}
  useEffect(()=>{
    setSupported(window.isSecureContext&&typeof Worker!=="undefined"&&typeof WebAssembly!=="undefined"&&typeof MediaRecorder!=="undefined"&&!!navigator.mediaDevices?.getUserMedia&&typeof OfflineAudioContext!=="undefined");
    const onHide=()=>{cleanup();setStage("idle");};
    window.addEventListener("pagehide",onHide);
    return ()=>{window.removeEventListener("pagehide",onHide);cleanup();callbacks.current.onBusy(false);};
  },[]);
  function load(){
    if(disabled||!supported||worker.current)return;
    setStage("loading");setNote("Loading on-device model files… This may take a few minutes.");
    try{
      const w=new Worker("/local-speech-worker.mjs",{type:"module"});worker.current=w;
      w.onerror=()=>fail("The local model could not start in this browser. Use Mac or phone dictation, or type.");
      w.onmessage=e=>{
        if(worker.current!==w)return;
        const message=e.data;
        if(message.type==="progress"&&typeof message.value==="number")setNote("Downloading or checking a model file: "+message.value+"%. The complete first download may take several minutes.");
        else if(message.type==="ready"){clearTimer();setStage("ready");setNote("Model ready. Select Record locally to allow your microphone.");}
        else if(message.type==="transcript"){clearTimer();setStage("ready");callbacks.current.onText(String(message.text).slice(0,500));setNote("Review the transcribed text, then select Apply request.");}
        else if(message.type==="error")fail(String(message.message||"On-device speech failed."));
      };
      timer.current=setTimeout(()=>fail("Model download timed out. Retry on Wi-Fi or use device dictation."),180000);
      w.postMessage({type:"load"});
    }catch{fail("This browser cannot start the on-device model. Use device dictation or type.");}
  }
  function finish(){
    const r=recorder.current;if(!r||r.state==="inactive")return;
    clearTimer();setStage("processing");setNote("Decoding your short recording locally…");
    try{r.stop();stopTracks();}catch{fail("The recording could not be completed. Try again or type.");}
  }
  async function record(){
    if(disabled||phase!=="ready"||!worker.current)return;
    const token=++generation.current;setStage("requesting");setNote("Allow microphone access when your browser asks.");
    timer.current=setTimeout(()=>fail("Microphone permission did not start. Check settings or use device dictation."),20000);
    try{
      const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,channelCount:1},video:false});
      if(generation.current!==token){s.getTracks().forEach(t=>t.stop());return;}
      clearTimer();stream.current=s;chunks.current=[];size.current=0;
      const r=new MediaRecorder(s);recorder.current=r;
      r.onerror=()=>{if(generation.current===token)fail("Microphone recording failed. Check permissions or type.");};
      r.ondataavailable=e=>{if(generation.current!==token||!e.data.size)return;size.current+=e.data.size;if(size.current>MAX_BYTES){fail("Recording reached the size limit. Please retry with a shorter request.");return;}chunks.current.push(e.data);};
      r.onstop=async()=>{
        if(generation.current!==token)return;
        clearTimer();stopTracks();recorder.current=null;
        const blob=new Blob(chunks.current,{type:r.mimeType});chunks.current=[];size.current=0;
        if(!blob.size){setStage("ready");setNote("No audio was captured. Try again or type.");return;}
        try{
          const ctx=new OfflineAudioContext(1,1,16000);
          const audio=await ctx.decodeAudioData(await blob.arrayBuffer());
          if(generation.current!==token)return;
          if(audio.sampleRate!==16000||audio.duration>20.5||audio.duration<0.1)throw Error("duration");
          const sampleCount=Math.min(audio.length,320000);const samples=new Float32Array(sampleCount);
          for(let channel=0;channel<audio.numberOfChannels;channel++){const data=audio.getChannelData(channel);for(let i=0;i<sampleCount;i++)samples[i]+=data[i]/audio.numberOfChannels;}
          let energy=0;for(let i=0;i<sampleCount;i++)energy+=samples[i]*samples[i];
          if(Math.sqrt(energy/sampleCount)<0.001){samples.fill(0);setStage("ready");setNote("No audible speech detected. Check your microphone and try again.");return;}
          if(!worker.current)throw Error("worker");
          setNote("Transcribing on this device…");timer.current=setTimeout(()=>fail("Local transcription timed out. Try a shorter clip or device dictation."),90000);
          worker.current.postMessage({type:"transcribe",audio:samples,language},[samples.buffer]);
        }catch{if(generation.current===token)fail("Could not decode this recording on your device. Try standalone Chrome, device dictation or type.");}
      };
      r.start(250);setStage("recording");setNote("Recording locally… Speak now. Stops automatically in 20 seconds.");timer.current=setTimeout(finish,MAX_MS);
    }catch(e){
      if(generation.current!==token)return;
      const name=e instanceof Error?e.name:"";
      const message=name==="NotAllowedError"?"Microphone permission was denied. Allow this site and your browser’s system microphone access, then retry.":name==="NotFoundError"?"No microphone was found. Select a working microphone in system settings.":"Your microphone could not start. Use device dictation or type.";
      fail(message);
    }
  }
  const busy=["loading","requesting","recording","processing"].includes(phase);
  return <section className="rounded-sm border border-sage/40 p-3 space-y-2" aria-label="On-device speech recognition">
    <p className="font-semibold text-sm">Free on-device voice (experimental)</p>
    <p className="text-xs text-charcoal-soft">No speech service or API fee. First use downloads approximately 60–100 MB of model and runtime files from Hugging Face and jsDelivr; use Wi-Fi. The browser may cache these files. Audio is processed on your device, not uploaded or stored by Ritumbhara. Accuracy and speed vary, especially on phones.</p>
    {!supported?<p className="text-xs">On-device speech is unavailable here. Use device dictation or type.</p>:<div className="flex flex-wrap gap-2">
    {(phase==="idle"||phase==="error")&&<button type="button" className={button} disabled={disabled} onClick={load}>Load on-device voice</button>}
    {phase==="ready"&&<button type="button" className={button} disabled={disabled} onClick={record}>Record locally</button>}
    {phase==="recording"&&<button type="button" className={button} onClick={finish}>Finish recording</button>}
    {(busy||phase==="ready")&&<button type="button" className={button} onClick={cancel}>{phase==="ready"?"Unload model":"Cancel local voice"}</button>}</div>}
    <p aria-live="polite" role="status" className="text-xs text-charcoal-soft">{note}</p>
  </section>;
}
