// Bounded, local-only interpretation of booking phrases. No model, transcript storage or network.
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
