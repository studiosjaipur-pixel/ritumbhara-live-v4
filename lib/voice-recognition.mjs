// Web Speech lifecycle, injected constructor for testing. Never requests a mic until start.
export function recognitionError(code) {
  switch(code){
    case "not-allowed": return "Microphone permission was blocked. Allow it for this site in your browser and in macOS System Settings > Privacy & Security > Microphone, then Retry microphone.";
    case "service-not-allowed": return "This browser blocked its speech service. Open this page in a standalone Chrome browser, not a preview inside another app, or use device dictation.";
    case "audio-capture": return "No working microphone was found. Check your selected microphone, then Retry microphone.";
    case "network": return "The browser speech service could not connect. Check your internet connection or use device dictation.";
    case "no-speech": return "No speech was detected. Try again, speak after Listening appears, or use device dictation.";
    case "language-not-supported": return "This speech language is unavailable. Try English (India), or type.";
    case "aborted": return "Microphone cancelled. You can retry or type.";
    default: return "Couldn't read your speech. Try again in Chrome or use device dictation.";
  }
}
export function microphoneCapability(w){
  if(!w.isSecureContext)return "Microphone access needs a secure HTTPS page. Open the website directly in Chrome.";
  if(!w.SpeechRecognition&&!w.webkitSpeechRecognition)return "This browser does not support speech recognition. Open the page in standalone Chrome or use device dictation in the request field.";
  return "";
}
export function createRecognitionSession(C,lang,onNote,onText,onDone,schedule=setTimeout,unschedule=clearTimeout){
  let active=true,started=false,received=false,timer=null,r=null;
  function clear(){if(timer!==null){unschedule(timer);timer=null;}}
  function end(note,abort=false){
    if(!active)return;active=false;clear();
    if(r){r.onstart=r.onaudiostart=r.onend=r.onerror=r.onresult=null;if(abort){try{r.abort();}catch{}}}
    if(note)onNote(note);onDone();
  }
  function finish(){
    if(!active)return;
    if(!started){end("Microphone permission or speech service did not start. Retry in Chrome or use device dictation.",true);return;}
    clear();onNote("Processing your speech…");
    timer=schedule(()=>end(received?"Review the transcription, then select Apply request.":"Speech processing timed out. Please retry or use device dictation.",true),5000);
    try{r.stop();}catch{end("Could not finish speech. Please retry or type.",true);}
  }
  function cancel(){end("Microphone cancelled. You can retry or type.",true);}
  function start(){
    if(!active)return;
    onNote("Requesting browser microphone permission…");
    try {
      r=new C();r.lang=lang;r.continuous=false;r.interimResults=false;
      r.onstart=()=>{if(active){started=true;onNote("Listening… Speak now, then select Finish speaking.");}};
      r.onaudiostart=()=>{if(active){started=true;onNote("Listening… Microphone is capturing audio.");}};
      r.onresult=e=>{if(!active)return;let text="";for(let i=0;i<e.results.length;i++){text+=(i?" ":"")+(e.results[i]?.[0]?.transcript||"");}if(text.trim()){received=true;onText(text.slice(0,500));onNote("Review the transcription, then select Apply request.");}};
      r.onerror=e=>end(recognitionError(e.error),true);
      r.onend=()=>end(received?"Review the transcription, then select Apply request.":"No speech was recognised. Retry or use device dictation.");
      timer=schedule(finish,25000);r.start();
    } catch {end("The speech service could not start. Open standalone Chrome and check microphone access; or use device dictation.",true);}
  }
  return {start,finish,cancel};
}
