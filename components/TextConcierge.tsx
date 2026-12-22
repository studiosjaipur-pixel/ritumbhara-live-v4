"use client";
import { useEffect,useRef,useState } from "react";
import { publicProperties } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { bookingEngine } from "@/config/booking.config";
import { emptyTrip,respond,readyTrip,todayIST } from "@/lib/concierge.mjs";

type LinkItem={label:string;href:string};
type Stay={slug:string;name:string;destination:string;type:string;total:number;currency:string;nights:number;maxGuests:number|null;matchedPreferences?:string[];checkoutUrl:string};
type Turn={role:"guest"|"assistant";text:string;links?:LinkItem[];stays?:Stay[]};
const btn="min-h-[44px] px-3 rounded-lg border border-charcoal/20 text-sm font-semibold disabled:opacity-50";
const primary=btn+" bg-burgundy text-white border-burgundy";
const fields="min-h-[40px] w-full min-w-0 border border-charcoal/20 rounded-sm bg-white px-2 text-sm";
const labels:Record<string,string>={kitchen:"Kitchen",workspace:"Work desk",pool:"Pool",balcony:"Balcony",parking:"Parking",wifi:"Wi-Fi"};
const intro:Turn={role:"assistant",text:"Namaste! I can help you find the right Ritumbhara stay, compare amenities, explain booking policies or check your dates. What are you looking for?"};
function safeCheckout(url:string){
 if(url.startsWith("/checkout?"))return url;
 try{const u=new URL(url);if(u.protocol==="https:"&&u.hostname==="www.ritumbhara.com"&&u.pathname==="/checkout")return u.pathname+u.search;return u.protocol==="https:"&&u.hostname==="w.hostexbooking.site"&&u.pathname.startsWith("/redirect/")?url:null;}catch{return null;}
}
export default function TextConcierge(){
 const [trip,setTrip]=useState(emptyTrip),[focus,setFocus]=useState(""),[today,setToday]=useState(""),[input,setInput]=useState("");
 const [turns,setTurns]=useState<Turn[]>([intro]),[status,setStatus]=useState<"idle"|"checking">("idle"),[draftOpen,setDraftOpen]=useState(false);
 const version=useRef(0),req=useRef<AbortController|null>(null),end=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{setToday(todayIST());return()=>req.current?.abort();},[]);
 useEffect(()=>{end.current?.scrollIntoView({block:"nearest",behavior:"auto"});},[turns,status]);
 function invalidate(){version.current++;req.current?.abort();req.current=null;setStatus("idle");setTurns(t=>t.map(x=>x.stays?{...x,stays:undefined,text:x.text+" (Earlier search; details may have changed.)"}:x));}
 function update(next:ReturnType<typeof emptyTrip>){invalidate();setTrip(next);if(next.destination!==trip.destination)setFocus("");}
 function send(value:string){
   const v=value.trim();if(!v)return;invalidate();
   const r=respond(trip,v,todayIST(),publicProperties,destinations,bookingEngine,focus);
   setTrip(r.trip);setFocus(r.focus);setInput("");setDraftOpen(true);
   // Do not store raw sensitive text in messages; show only a generic label if identifiers look sensitive.
   const sensitive=/\b\d{7,}\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|password|otp|card number|booking id/i.test(v);
   setTurns(t=>[...t.slice(-18),{role:"guest",text:sensitive?"[Personal or booking details omitted]":v.slice(0,350)},{role:"assistant",text:r.message,links:r.links}]);
 }
 async function check(){
   if(!readyTrip(trip,todayIST())||req.current)return;
   const token=++version.current,controller=new AbortController();req.current=controller;setStatus("checking");
   const timeout=setTimeout(()=>controller.abort(),15000);
   setTurns(t=>[...t.slice(-18),{role:"guest",text:"Check live stays for "+trip.destination+", "+trip.checkIn+" to "+trip.checkOut+", "+trip.guests+" guests."}]);
   try{
     const res=await fetch("/api/agent/availability",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({destination:trip.destination==="any"?"":trip.destination,checkIn:trip.checkIn,checkOut:trip.checkOut,guests:trip.guests,preferences:trip.preferences,limit:10}),signal:controller.signal});
     if(!res.ok)throw Error("quote");
     const data=await res.json();
     if(version.current!==token)return;
     if(!data.ok||!Array.isArray(data.results))throw Error("data");
     const stays=(data.results as Stay[]).filter(r=>publicProperties.some(p=>p.slug===r.slug)&&r.currency==="INR"&&typeof r.maxGuests==="number"&&r.maxGuests>=trip.guests&&Number.isFinite(r.total)&&r.total>0&&r.nights===(Date.parse(trip.checkOut)-Date.parse(trip.checkIn))/86400000&&typeof r.checkoutUrl==="string"&&!!safeCheckout(r.checkoutUrl)&&(!focus||r.slug===focus)&&(!trip.type||typeof r.type==="string"&&r.type.toLowerCase()===trip.type)&&trip.preferences.every(p=>r.matchedPreferences?.includes(p)));
     setTurns(t=>[...t.slice(-18),{role:"assistant",text:stays.length?"I found "+stays.length+" matching live quote"+(stays.length===1?".":"s.")+" Prices are totals for your selected dates and may change at checkout.":"No matching live quote was returned. A stay might be unavailable or its rates could not be checked. Try changing the dates or preferences, or ask our team.",stays,links:stays.length?[]:[{label:"Browse stays",href:"/book"},{label:"Contact team",href:"/contact"}]}]);
   }catch{if(version.current===token)setTurns(t=>[...t.slice(-18),{role:"assistant",text:"I couldn't verify live rates just now. No availability or price is confirmed. Try again or contact our team.",links:[{label:"Contact team",href:"/contact"}]}]);}
   finally{clearTimeout(timeout);if(req.current===controller){req.current=null;setStatus("idle");}}
 }
 function reset(){invalidate();setTrip(emptyTrip());setFocus("");setInput("");setTurns([intro]);setDraftOpen(false);}
 const ready=!!today&&readyTrip(trip,today);
 return <section aria-label="Text concierge" className="space-y-3">
   <p className="text-xs text-charcoal-soft">Free guided text concierge. Uses published Ritumbhara information and structured booking phrases; not a generative AI model. No names, booking IDs or payment details, please. Only selected dates, guest count and preferences are sent for live quotes.</p>
   <div aria-label="Conversation" className="space-y-2" role="log" aria-live="polite">
   {turns.map((t,i)=><div key={i} className={"text-sm whitespace-pre-line rounded-xl px-3 py-2 "+(t.role==="guest"?"bg-burgundy text-white ml-8":"bg-white border border-charcoal/10 mr-3")}><p>{t.text}</p>
     {!!t.links?.length&&<div className="mt-2 flex flex-wrap gap-2">{t.links.map(l=><a key={l.href} href={l.href} className="text-burgundy underline font-medium inline-flex min-h-[40px] items-center">{l.label}</a>)}</div>}
     {t.stays?.map(r=><div key={r.slug} className="border-t border-charcoal/15 pt-3 mt-3"><p className="font-semibold">{r.name}</p><p className="text-xs">{r.destination} · {r.type}</p><p className="font-semibold">₹{r.total.toLocaleString("en-IN")} total · {r.nights} nights</p><div className="flex flex-wrap gap-2 mt-2"><a className={btn+" flex items-center"} href={"/properties/"+r.slug}>View stay</a><a className={primary+" flex items-center"} href={safeCheckout(r.checkoutUrl)||"/book"}>Continue to checkout</a></div></div>)}
   </div>)}
   {status==="checking"&&<p role="status" className="text-sm">Checking live dates and rates…</p>}<div ref={end}/>
   </div>
   {turns.length===1&&<div className="flex flex-wrap gap-2">{["Which Jaipur studios have a kitchen?","What are check-in times?","Things to do in Alwar","Jaipur for 2 guests tomorrow"].map(p=><button key={p} type="button" className={btn} onClick={()=>send(p)}>{p}</button>)}</div>}
   <form onSubmit={e=>{e.preventDefault();send(input);}} className="flex flex-col gap-2">
     <label htmlFor="concierge-request" className="sr-only">Ask the concierge</label><textarea id="concierge-request" rows={2} maxLength={350} value={input} onChange={e=>setInput(e.target.value)} className={fields+" py-2"} placeholder="Ask in English or Hinglish…" autoComplete="off" />
     <button className={primary} type="submit" disabled={!input.trim()}>Send</button>
   </form>
   <details open={draftOpen} onToggle={e=>setDraftOpen(e.currentTarget.open)} className="border-t border-charcoal/15 pt-2">
     <summary className="font-semibold text-sm min-h-[42px] cursor-pointer">Review your trip{focus?" · "+(publicProperties.find(p=>p.slug===focus)?.name||""):""}</summary>
     <div className="space-y-2">
       {focus&&<button className={btn} type="button" onClick={()=>{invalidate();setFocus("");}}>Search all matching properties instead</button>}
       <label className="block text-xs">Destination<select className={fields} value={trip.destination} onChange={e=>update({...trip,destination:e.target.value})}><option value="">Choose destination</option><option value="jaipur">Jaipur</option><option value="alwar">Alwar</option><option value="sariska">Sariska</option><option value="any">Anywhere</option></select></label>
       <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2"><label className="block text-xs">Check-in<input className={fields} type="date" min={today} value={trip.checkIn} onChange={e=>update({...trip,checkIn:e.target.value})}/></label><label className="block text-xs">Check-out<input className={fields} type="date" min={trip.checkIn||today} value={trip.checkOut} onChange={e=>update({...trip,checkOut:e.target.value})}/></label></div>
       <label className="block text-xs">Guests<input className={fields} type="number" min={1} max={20} value={trip.guests||""} onChange={e=>update({...trip,guests:Number(e.target.value)})}/></label>
       <div className="flex flex-wrap gap-2">{Object.entries(labels).map(([id,label])=><button key={id} className={btn+(trip.preferences.includes(id)?" bg-sage text-white":"")} type="button" aria-pressed={trip.preferences.includes(id)} onClick={()=>update({...trip,preferences:trip.preferences.includes(id)?trip.preferences.filter(p=>p!==id):[...trip.preferences,id]})}>{label}</button>)}</div>
       <button className={primary+" w-full"} type="button" disabled={!ready||status==="checking"} onClick={check}>Check live stays</button>
       {!ready&&<p className="text-xs">Enter valid future dates (1–60 nights), destination and 1–20 guests.</p>}
     </div>
   </details>
   <div className="flex flex-wrap gap-3 items-center text-xs"><a href="/contact" className="underline">Need a human? Contact us</a><button type="button" onClick={reset} className={btn}>Clear conversation</button></div>
 </section>
}
