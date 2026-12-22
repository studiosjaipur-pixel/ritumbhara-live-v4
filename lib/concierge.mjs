// Bounded local interpretation of typed booking phrases. No model, storage or network.
export const emptyTrip = () => ({ destination: "", checkIn: "", checkOut: "", guests: 0, preferences: /** @type {string[]} */ ([]), type: "" });
export const todayIST = (now = Date.now()) => new Date(now + 19800000).toISOString().slice(0, 10);
export const validDate = (/** @type {string} */ value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
export const plusDays = (/** @type {string} */ date, /** @type {number} */ days) => new Date(Date.parse(date) + days * 86400000).toISOString().slice(0,10);
const words = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,ek:1,do:2,teen:3,char:4,chaar:4,paanch:5,panch:5,che:6,chhe:6,saat:7,aath:8,nau:9,das:10,"एक":1,"दो":2,"तीन":3,"चार":4,"पांच":5,"पाँच":5,"छह":6};
const numberPattern = "(\\d{1,2}|" + Object.keys(words).join("|") + ")";
const numberOf = (/** @type {string} */ s) => Number(s) || words[/** @type {keyof typeof words} */(s)] || 0;
const prefs = { kitchen: /kitchen(?:ette)?|rasoi|रसोई/u, workspace: /work ?desk|workspace|काम करने/u, pool: /pool|स्विमिंग/u, balcony:/balcony|बालकनी/u, parking:/parking|पार्किंग/u,wifi:/wi[- ]?fi|internet/u };
const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
/** @param {string} text @param {string} today */
function extractDates(text,today){
  const out = /** @type {{date:string,index:number}[]} */([]);
  function add(/** @type {string} */ date, /** @type {number} */ index){if(validDate(date))out.push({date,index});}
  for(const m of text.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)){add(m[0],m.index??0);}
  for(const m of text.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(20\d{2}))?\b/g)){
    let year=m[3]?Number(m[3]):Number(today.slice(0,4));const md=String(months.indexOf(m[2].slice(0,3))+1).padStart(2,"0")+"-"+m[1].padStart(2,"0");let d=year+"-"+md;
    if(!m[3]&&d<today)d=(year+1)+"-"+md;
    add(d,m.index??0);
  }
  for(const m of text.matchAll(/\b(today|tomorrow|aaj|kal)\b|आज|कल/g)){add(/tomorrow|kal|कल/.test(m[0])?plusDays(today,1):today,m.index??0);}
  return out.sort((a,b)=>a.index-b.index).map(x=>x.date);
}
/** @param {ReturnType<typeof emptyTrip>} current @param {string} input @param {string} today */
export function interpret(current,input,today){
  const t=input.toLowerCase().trim().replace(/[०-९]/g,s=>String("०१२३४५६७८९".indexOf(s)));
  const next={...current,preferences:[...current.preferences]};
  // Do not consider requests about existing bookings or payments as new search details.
  if(/refund|cancel|cancellation|existing booking|booking id|change my booking|payment|otp|credit card|पासवर्ड|रिफंड|रद्द/.test(t))return {trip:current,message:"I only help find a new stay. For an existing booking, refund or payment, use Contact."};
  const dests=[...t.matchAll(/jaipur|जयपुर|alwar|अलवर|sariska|सरिस्का/g)];
  if(dests.length){const last=dests[dests.length-1][0];next.destination=/jaipur|जयपुर/.test(last)?"jaipur":/alwar|अलवर/.test(last)?"alwar":"sariska";}
  if(/anywhere|kahi bhi|कहीं भी/.test(t))next.destination="any";
  const ds=extractDates(t,today);
  if(/\b\d{4}-\d{2}-\d{2}\b/.test(t)&&[...t.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)].some(m=>!validDate(m[0])))return {trip:next,message:"That date is invalid. Please use the date fields or say a valid date."};
  if(ds.length>=2){next.checkIn=ds[0];next.checkOut=ds[1];}
  else if(ds.length===1){if(/check.?out|depart|leave|checkout|जाना/.test(t)|| (next.checkIn&&!next.checkOut&&!/check.?in|arriv|coming|arrival|instead|actually|change/.test(t))){next.checkOut=ds[0];}else{next.checkIn=ds[0];if(next.checkOut<=next.checkIn)next.checkOut="";}}
  const duration=t.match(new RegExp(numberPattern+"\\s*(?:nights?|raat|रात)(?![a-z])","u"));
  if(duration&&next.checkIn){const n=numberOf(duration[1]);if(n>=1&&n<=60)next.checkOut=plusDays(next.checkIn,n);}
  const g=[...t.matchAll(new RegExp(numberPattern+"\\s*(?:guests?|adults?|people|persons?|log|jan|लोग|व्यक्ति|जने)(?![a-z])","gu"))];
  if(g.length)next.guests=numberOf(g[g.length-1][1]);
  else if(/^\s*(?:actually\s+|make it\s+)?\d{1,2}\s*$/.test(t))next.guests=Number(t.match(/\d+/)?.[0]||0);
  else if(/(?:with|and) my (?:wife|husband|partner)|me and my (?:wife|husband|partner)|wife ke saath|पत्नी के साथ|पति के साथ/.test(t))next.guests=2;
  else if(/just me|solo|alone|akela|अकेला/.test(t))next.guests=1;
  if(/studio|स्टूडियो/.test(t))next.type="studio";
  if(/villa|विला/.test(t))next.type="villa";
  if(/apartment|अपार्टमेंट/.test(t))next.type="serviced apartment";
  if(/any property|any type|koi bhi/.test(t))next.type="";
  if(/no preferences|no amenities|kuch nahi/.test(t))next.preferences=[];
  for(const [key,pattern] of Object.entries(prefs)){
    const m=pattern.exec(t);
    if(m){const before=t.slice(Math.max(0,m.index-16),m.index);if(/(?:no|not|without|remove|don't need|nahi|नहीं)\s*$/.test(before)||/^(?:\s*(?:nahi|नहीं))/.test(t.slice(m.index+m[0].length))){next.preferences=next.preferences.filter(x=>x!==key);}else if(!next.preferences.includes(key)){next.preferences.push(key);}}
  }
  return {trip:next,message:promptTrip(next,today)};
}
/** @param {ReturnType<typeof emptyTrip>} t @param {string} today */
export function promptTrip(t,today){
  if(!t.destination)return "Where would you like to stay: Jaipur, Alwar or Sariska?";
  if(!validDate(t.checkIn)||t.checkIn<today)return "What is your check-in date? Use a future date or say tomorrow.";
  if(!validDate(t.checkOut)||t.checkOut<=t.checkIn)return "When will you check out, or how many nights will you stay?";
  if((Date.parse(t.checkOut)-Date.parse(t.checkIn))/86400000>60)return "Please choose a stay of 1 to 60 nights.";
  if(!Number.isInteger(t.guests)||t.guests<1||t.guests>20)return "How many guests will stay? Choose 1 to 20.";
  return "Please review the trip details, then select Check live stays.";
}
/** @param {ReturnType<typeof emptyTrip>} t @param {string} today */
export function readyTrip(t,today){return ["jaipur","alwar","sariska","any"].includes(t.destination)&&validDate(t.checkIn)&&validDate(t.checkOut)&&t.checkIn>=today&&t.checkOut>t.checkIn&&(Date.parse(t.checkOut)-Date.parse(t.checkIn))/86400000<=60&&Number.isInteger(t.guests)&&t.guests>=1&&t.guests<=20;}

// The caller provides only active, public catalogue data and current site-policy text.
/** @param {ReturnType<typeof emptyTrip>} current @param {string} input @param {string} today @param {{slug:string,name:string,destinationSlug:string,propertyType:string,description:string,amenities:string[],maxGuests?:number}[]} properties @param {{slug:string,name:string,shortStory:string,transportation:string,thingsToDo:{title:string,description:string}[]}[]} destinations @param {{checkIn:string,checkOut:string,cancellation:string,payment:string}} policy @param {string} focus */
export function respond(current,input,today,properties,destinations,policy,focus=""){
 const text=input.trim().toLowerCase();const links=/** @type {{label:string,href:string}[]} */([]);
 const contact={label:"Contact the Ritumbhara team",href:"/contact"};
 const stayLink=p=>({label:p.name,href:"/properties/"+p.slug});
 const reply=(message,trip=current,nextFocus=focus,search=false)=>({message,trip,focus:nextFocus,links,search});
 // Only public properties; no private addresses, data or unlisted inventory.
 const named=properties.filter(p=>text.includes(p.name.toLowerCase())||text.includes(p.slug)||((p.name.match(/\d+/)||[])[0]&&new RegExp("\\b(?:studio|apartment|villa|room)\\s*"+p.name.match(/\d+/)[0]+"\\b").test(text)));
 const ambiguous=named.length>1;
 const picked=named.length===1?named[0]:properties.find(p=>p.slug===focus);
 const explicitDestination=destinations.find(d=>text.includes(d.slug)||({jaipur:"जयपुर",alwar:"अलवर",sariska:"सरिस्का"})[d.slug]&&text.includes(({jaipur:"जयपुर",alwar:"अलवर",sariska:"सरिस्का"})[d.slug]));
 const tripResult=interpret(current,input,today);
 let trip=tripResult.trip;
 if(named.length===1){
   trip={...trip,destination:named[0].destinationSlug};
 }
 if(explicitDestination&&picked&&picked.destinationSlug!==explicitDestination.slug&&!named.length)focus="";
 let selected=focus?properties.find(p=>p.slug===focus):undefined;
 if(named.length===1)selected=named[0];
 if(/all (matching )?(stays|properties)|any property|koi bhi/.test(text)){selected=undefined;focus="";}
 const nextFocus=selected?.slug||"";
 if(ambiguous){named.forEach(p=>links.push(stayLink(p)));return reply("Which of these stays do you mean?",trip,"");}
 if(/refund|cancel my|existing booking|booking id|booking number|change my booking|payment failed|otp|credit card|पासवर्ड|रिफंड|रद्द/.test(text)){links.push(contact);return reply("I can help with new-stay questions and rates, but cannot access, cancel or change a reservation or handle payment. Please contact the team. Don't share booking IDs, contact or payment details here.");}
 if(/^(hi|hello|hey|namaste|नमस्ते|thanks|thank you)[!. ]*$/.test(text))return reply("Namaste! Ask me about a stay, amenities, check-in times, places to visit, or live prices. Try: Jaipur for two guests tomorrow.");
 if(/check.?in time|check.?out time|early check.?in|late check.?out|late arrival|arrival time|check in kab|checkout kab|timing/.test(text)){links.push({label:"Booking terms",href:"/terms-of-stay"},contact);return reply("Check-in and checkout times vary by property and booking channel. The exact times shown on your selected stay’s booking page or checkout apply. For early arrival, late departure or exceptions, please confirm with the team; they are not guaranteed.",trip,nextFocus);}
 if(/cancellation policy|cancel policy|cancellation|refund policy|payment policy|payment terms|prepayment/.test(text)){links.push({label:"Terms of stay",href:"/terms-of-stay"},contact);return reply("Cancellation and payment terms vary by property, dates and rate plan. Some rates may be non-refundable. Check the policy shown on your selected stay’s secure checkout before paying; the concierge cannot promise a refund or flexible cancellation.",current,nextFocus);}
 if(/contact|whatsapp|phone|call|human|staff help|reception| शिकायत|संपर्क/.test(text)){links.push(contact);return reply("Our team can help with questions outside this concierge. Visit Contact for phone, email and WhatsApp options.",current,nextFocus);}
 if(/things to do|places to visit|attractions|sightseeing|safari|tourist|ghumne|ghoomne|घूमने|visit where/.test(text)){
   let d=explicitDestination||destinations.find(d=>d.slug===trip.destination);if(!d)return reply("Which destination would you like to explore: Jaipur, Alwar or Sariska?",trip,nextFocus);
   links.push({label:"Explore "+d.name,href:"/destinations/"+d.slug},{label:"Travel guides",href:"/journal"});
   return reply(d.thingsToDo.length?d.thingsToDo.map(x=>x.title+": "+x.description).join("\n"):"Explore our "+d.name+" destination page and Journal for local travel guides.",trip,nextFocus);
 }
 if(/where|location|address|airport|railway|near |distance|कहाँ|kahan|kahaan/.test(text)&&!/availability|book|want|chahiye|need|price|rate/.test(text)){
   let d=explicitDestination||destinations.find(d=>d.slug===trip.destination||d.slug===selected?.destinationSlug);
   if(!d)return reply("Which stay or destination do you mean?",trip,nextFocus);
   links.push({label:"Explore "+d.name,href:"/destinations/"+d.slug});if(selected)links.unshift(stayLink(selected));
   return reply(d.shortStory+" "+d.transportation+" Check the property page for the exact verified location and directions.",trip,nextFocus);
 }
 const terms={kitchen:/kitchen|rasoi|रसोई/,workspace:/workspace|work ?desk|desk/,pool:/pool|स्विमिंग/,balcony:/balcony|बालकनी/,parking:/parking|पार्किंग/,wifi:/wi[- ]?fi|internet/,pets:/pet|dog|cat/,bed:/king bed|queen bed/,aircon:/\bac\b|air conditioning/,breakfast:/breakfast|food|nashta/,lift:/lift|elevator/,laundry:/washing machine|laundry|washer/};
 const askAmenity=Object.entries(terms).find(([_,r])=>r.test(text));
 const matched=p=>{if(!askAmenity)return false;const a=p.amenities.join(" ").toLowerCase();return askAmenity[1].test(a);};
 const bookingIntent=/book|availability|available|price|rate|cost|charges|how much|kitna|kitne|कितना|reserve|stay for|coming|arriv|tomorrow|today|nights?|chahiye|चाहिए|\d{4}-\d{2}-\d{2}|guests?|adults?|people|log\b|लोग/.test(text);
 if(!bookingIntent)trip={...trip,preferences:[...current.preferences]};
 if(askAmenity&&selected&&!bookingIntent){links.push(stayLink(selected));return reply(matched(selected)?selected.name+" lists "+askAmenity[0]+" in its amenities. Check the property page for details.":selected.name+" does not have that amenity confirmed in the published listing. Please check with the team rather than assume.",trip,nextFocus);}
 if((/amenities|facilities|details|tell me about|what does/.test(text)||named.length)&&selected&&!bookingIntent){
   links.push(stayLink(selected));return reply(selected.name+": "+selected.description+" "+(selected.maxGuests?"Listed maximum: "+selected.maxGuests+" guests. ":"")+"See the property page for more amenities, photos and booking options.",trip,nextFocus);
 }
 if((askAmenity||/properties|studios|rooms|villas|apartments|options|what stays|show stays/.test(text))&&!bookingIntent){
   let d=explicitDestination||destinations.find(d=>d.slug===trip.destination);const subset=properties.filter(p=>(!d||p.destinationSlug===d.slug)&&(!askAmenity||matched(p)));
   subset.slice(0,8).forEach(p=>links.push(stayLink(p)));
   return reply(subset.length?"Here are "+(askAmenity?"published stays listing "+askAmenity[0]:"our published stays")+(d?" in "+d.name:"")+". "+subset.slice(0,8).map(p=>p.name+(p.maxGuests?" (up to "+p.maxGuests+")":"")).join("; ")+". This is catalogue information, not confirmed availability. Tell me your dates and guest count for live quotes.":"I don't have a published stay with that feature confirmed. Please contact our team.",trip,nextFocus);
 }
 const changed=JSON.stringify(trip)!==JSON.stringify(current);
 if(bookingIntent||changed||/^(yes|haan|ha|ok|okay|check|search|find|continue|sure)$/.test(text)&&current.destination){
   if(!readyTrip(trip,today))return reply(promptTrip(trip,today),trip,nextFocus);
   return reply("I have your trip details. Select Check live stays to look for verified quotes. No booking is made here.",trip,nextFocus,true);
 }
 if(/^(jaipur|alwar|sariska)$/.test(text))return reply(promptTrip(trip,today),trip,nextFocus);
 links.push(contact);return reply("I couldn't confidently answer that. I can help with published stays, amenities, policies, destinations and live availability. Try asking about a specific property, or contact our team.",trip,nextFocus);
}
