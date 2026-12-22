"use client";
import LocalSpeechInput from "@/components/LocalSpeechInput";
import { useEffect, useRef, useState } from "react";
import { emptyTrip, interpret, promptTrip, readyTrip, todayIST } from "@/lib/voice-booking.mjs";
import { microphoneCapability, createRecognitionSession } from "@/lib/voice-recognition.mjs";

type VoiceWindow = Window & {SpeechRecognition?: new () => object; webkitSpeechRecognition?: new () => object};
type Stay = {slug:string; name:string; type:string; destination:string; total:number; nights:number; matchedPreferences?:string[]; stayUrl:string; checkoutUrl:string; currency:string; maxGuests:number|null};
const control = "w-full min-w-0 min-h-[44px] border border-charcoal/25 rounded-sm bg-white px-2 text-sm text-charcoal";
const button = "min-h-[44px] px-3 rounded-sm border border-charcoal/25 text-sm font-medium disabled:opacity-50";
const primary = button+" bg-burgundy text-ivory border-burgundy";
const labels: Record<string,string>={kitchen:"Kitchen / kitchenette",workspace:"Work desk",pool:"Pool",balcony:"Balcony",parking:"Parking",wifi:"Wi-Fi"};
function safeCheckout(url:string){
  if(url.startsWith("/checkout?"))return url;
  try{const u=new URL(url);if(u.protocol==="https:"&&u.hostname==="www.ritumbhara.com"&&u.pathname==="/checkout")return u.pathname+u.search;return u.protocol==="https:"&&u.hostname==="w.hostexbooking.site"&&u.pathname.startsWith("/redirect/")?url:null;}catch{return null;}
}
export default function VoiceBookingAssistant(){
  const [trip,setTrip]=useState(emptyTrip);
  const [today,setToday]=useState("");
  const [input,setInput]=useState("");
  const [language,setLanguage]=useState("en-IN");
  const [supported,setSupported]=useState(false);
  const [capability,setCapability]=useState("");
  const [attempted,setAttempted]=useState(false);
  const [localBusy,setLocalBusy]=useState(false);
  const [localReset,setLocalReset]=useState(0);
  const [finishing,setFinishing]=useState(false);
  const [listening,setListening]=useState(false);
  const [speaking,setSpeaking]=useState(false);
  const [speechSupported,setSpeechSupported]=useState(false);
  const [note,setNote]=useState("");
  const [reply,setReply]=useState("Where would you like to stay: Jaipur, Alwar or Sariska?");
  const [status,setStatus]=useState<"idle"|"checking"|"done"|"error">("idle");
  const [results,setResults]=useState<Stay[]>([]);
  const recognition=useRef<ReturnType<typeof createRecognitionSession>|null>(null);
  const request=useRef<AbortController|null>(null);
  const version=useRef(0);
  const playback=useRef<SpeechSynthesisUtterance|null>(null);
  function abortRecognition(){const session=recognition.current;recognition.current=null;session?.cancel();}
  useEffect(()=>{
    const w=window as VoiceWindow;setToday(todayIST());const reason=microphoneCapability(w);setCapability(reason);setSupported(!reason);setSpeechSupported("speechSynthesis" in window);
    const cancel=()=>{abortRecognition();setListening(false);if(playback.current){window.speechSynthesis.cancel();playback.current=null;setSpeaking(false);}};
    window.addEventListener("pagehide",cancel);
    return ()=>{window.removeEventListener("pagehide",cancel);abortRecognition();request.current?.abort();if(playback.current)window.speechSynthesis.cancel();};
  },[]);
  function invalidate(){version.current++;request.current?.abort();request.current=null;setStatus("idle");setResults([]);}
  function update(next:ReturnType<typeof emptyTrip>){invalidate();setTrip(next);setReply(promptTrip(next,todayIST()));}
  function submit(e:React.FormEvent){e.preventDefault();if(!input.trim()||listening||localBusy)return;const r=interpret(trip,input,todayIST());invalidate();setTrip(r.trip);setReply(r.message);setInput("");}
  function startVoice(){
    if(recognition.current||speaking||localBusy)return;
    const w=window as VoiceWindow;const C=w.SpeechRecognition||w.webkitSpeechRecognition;
    const unsupported=microphoneCapability(w);if(!C||unsupported){setNote(unsupported||"Speech recognition is unavailable.");return;}
    setAttempted(true);setListening(true);setFinishing(false);
    const session=createRecognitionSession(C,language,(message:string)=>setNote(message),(text:string)=>setInput(text),()=>{recognition.current=null;setListening(false);setFinishing(false);});
    recognition.current=session;session.start();
  }
  function finishVoice(){if(recognition.current&&!finishing){setFinishing(true);recognition.current.finish();}}
  function stopVoice(){abortRecognition();setListening(false);setFinishing(false);}
  function readReply(){
    if(!speechSupported||listening||localBusy)return;
    if(speaking){window.speechSynthesis.cancel();playback.current=null;setSpeaking(false);return;}
    const u=new SpeechSynthesisUtterance(reply);u.lang="en-IN";playback.current=u;
    u.onend=u.onerror=()=>{if(playback.current===u){playback.current=null;setSpeaking(false);}};setSpeaking(true);
    window.speechSynthesis.speak(u);
  }
  async function search(){
    const date=todayIST();if(!readyTrip(trip,date)){setReply(promptTrip(trip,date));return;}
    if(request.current)return;const token=++version.current;const ctl=new AbortController();request.current=ctl;const timer=setTimeout(()=>ctl.abort(),15000);
    setResults([]);setStatus("checking");setReply("Checking verified live quotes…");
    try{
      const response=await fetch("/api/agent/availability",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({destination:trip.destination==="any"?"":trip.destination,checkIn:trip.checkIn,checkOut:trip.checkOut,guests:trip.guests,preferences:trip.preferences,limit:10}),signal:ctl.signal});
      if(!response.ok)throw Error("unavailable");const data=await response.json();
      if(version.current!==token)return;
      if(!data.ok||!Array.isArray(data.results))throw Error("invalid");
      const options=(data.results as Stay[]).filter(r=>r.currency==="INR"&&typeof r.maxGuests==="number"&&r.maxGuests>=trip.guests&&Number.isFinite(r.total)&&r.total>0&&typeof r.slug==="string"&&/^[a-z0-9-]+$/.test(r.slug)&&typeof r.name==="string"&&typeof r.type==="string"&&r.nights===(Date.parse(trip.checkOut)-Date.parse(trip.checkIn))/86400000&&typeof r.checkoutUrl==="string"&&!!safeCheckout(r.checkoutUrl)&&(!trip.type||r.type.toLowerCase()===trip.type)&&trip.preferences.every(p=>r.matchedPreferences?.includes(p)));
      setResults(options);setStatus("done");setReply(options.length?"I found "+options.length+" matching live quote"+(options.length===1?".":"s.")+" Review the stay and continue to secure checkout. Prices may change.":"No matching live quote was returned. Some listings may be unavailable or their prices could not be checked. Try other dates or preferences, or Contact us.");
    }catch{if(version.current===token){setStatus("error");setReply("I couldn't verify live quotes just now. Try again or contact us. No availability or price is confirmed.");}}
    finally{clearTimeout(timer);if(request.current===ctl)request.current=null;}
  }
  const ready=!!today&&readyTrip(trip,today);
  return <section aria-label="Voice booking assistant" className="space-y-3">
    <p className="text-sm text-charcoal">1. Start the mic and speak when Listening appears, or type. 2. Review the text and select Apply request. 3. Confirm dates and guests, then check live stays. Common English and Hinglish booking phrases are supported, not general questions.</p>
    <p className="text-xs text-charcoal-soft">Microphone use is optional. Your browser may send audio to its speech recognition service. Ritumbhara does not record or store audio or transcripts. Please do not share names, phone numbers, payment details or booking IDs.</p>
    <form onSubmit={submit} className="space-y-2">
      <label htmlFor="voice-language" className="text-xs font-semibold">Speech language</label>
      <select id="voice-language" className={control} value={language} disabled={listening||localBusy} onChange={e=>setLanguage(e.target.value)}><option value="en-IN">English / Hinglish</option><option value="hi-IN">Hindi / Hinglish</option></select>
      <div className="flex flex-wrap gap-2">
        {supported?listening?<><button type="button" className={button} onClick={finishVoice} disabled={finishing}>{finishing?"Processing…":"Finish speaking"}</button><button type="button" className={button} onClick={stopVoice}>Cancel mic</button></>:<button type="button" className={button} onClick={startVoice} disabled={speaking||localBusy}>{attempted?"Retry microphone":"Start microphone"}</button>:<p role="status" className="text-xs">{capability||"Checking browser microphone support…"}</p>}
      </div>
      <p role="status" aria-live="polite" className="text-xs text-charcoal-soft">{note}</p>
      <details className="text-xs text-charcoal-soft"><summary className="cursor-pointer font-semibold min-h-[36px]">Microphone help / device dictation</summary><p>Open this HTTPS page directly in Chrome or Safari, not an embedded app. In Chrome allow the site’s microphone prompt; on Mac, also allow your browser under System Settings &gt; Privacy &amp; Security &gt; Microphone, then restart it if requested. If the browser speech service still fails, click the request field and use Mac Edit &gt; Start Dictation (enable Dictation in Keyboard settings if needed), or the microphone on your mobile keyboard. Review the words and select Apply request.</p></details>
      <label htmlFor="voice-query" className="text-xs font-semibold">Your request</label>
      <textarea id="voice-query" rows={3} maxLength={500} value={input} onChange={e=>setInput(e.target.value)} className={control+" py-2"} placeholder="Jaipur tomorrow, with my wife, need kitchenette." autoComplete="off"/>
      <button type="submit" className={primary+" w-full"} disabled={!input.trim()||listening||localBusy}>Apply request</button>
    </form>
    <LocalSpeechInput key={localReset} language={language} disabled={listening||speaking||status==="checking"} onText={setInput} onBusy={setLocalBusy}/>
    <div className="rounded-sm bg-white border border-charcoal/15 p-3"><p role="status" aria-live="polite" className="text-sm">{reply}</p>{speechSupported&&<button type="button" className={button+" mt-2"} onClick={readReply} disabled={listening||localBusy}>{speaking?"Stop reading":"Read response aloud"}</button>}</div>
    <fieldset className="space-y-2"><legend className="text-xs font-semibold">Review or correct your trip</legend>
      <label className="block text-xs">Destination<select className={control} value={trip.destination} onChange={e=>update({...trip,destination:e.target.value})}><option value="">Choose</option><option value="jaipur">Jaipur</option><option value="alwar">Alwar</option><option value="sariska">Sariska</option><option value="any">Anywhere</option></select></label>
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
      <label className="block text-xs">Check-in<input type="date" className={control} min={today} value={trip.checkIn} onChange={e=>update({...trip,checkIn:e.target.value})}/></label>
      <label className="block text-xs">Check-out<input type="date" className={control} min={trip.checkIn||today} value={trip.checkOut} onChange={e=>update({...trip,checkOut:e.target.value})}/></label>
      </div>
      <label className="block text-xs">Guests<input type="number" min={1} max={20} className={control} value={trip.guests||""} onChange={e=>update({...trip,guests:Number(e.target.value)})}/></label>
      <label className="block text-xs">Stay type<select className={control} value={trip.type} onChange={e=>update({...trip,type:e.target.value})}><option value="">Any type</option><option value="studio">Studio</option><option value="villa">Villa</option><option value="serviced apartment">Serviced apartment</option></select></label>
      <div className="flex flex-wrap gap-2">{Object.entries(labels).map(([id,label])=><button type="button" key={id} aria-pressed={trip.preferences.includes(id)} className={button+(trip.preferences.includes(id)?" bg-sage text-ivory":"")} onClick={()=>update({...trip,preferences:trip.preferences.includes(id)?trip.preferences.filter(p=>p!==id):[...trip.preferences,id]})}>{label}</button>)}</div>
    </fieldset>
    <div className="flex gap-2"><button className={primary+" flex-1"} type="button" disabled={!ready||status==="checking"||listening||localBusy} onClick={search}>{status==="checking"?"Checking…":"Check live stays"}</button><button className={button} type="button" onClick={()=>{stopVoice();update(emptyTrip());setInput("");setNote("");setAttempted(false);setLocalReset(n=>n+1);setLocalBusy(false);}}>Reset</button></div>
    {results.map(r=><div key={r.slug} className="border border-charcoal/15 rounded-sm bg-white p-3 space-y-2"><p className="font-semibold">{r.name}</p><p className="text-xs">{r.type} · {r.destination}</p><p className="font-semibold">₹{r.total.toLocaleString("en-IN")} total · {r.nights} nights</p><div className="flex flex-wrap gap-2"><a className={button+" inline-flex items-center"} href={"/properties/"+r.slug}>View stay</a><a className={primary+" inline-flex items-center"} href={safeCheckout(r.checkoutUrl)||"/book"}>Continue to checkout</a></div></div>)}
    <p className="text-xs text-charcoal-soft">No booking or payment takes place here. You can also <a href="/book" className="underline">browse stays</a> or <a href="/contact" className="underline">contact our team</a>.</p>
  </section>;
}
