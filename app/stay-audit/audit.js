export function mountAudit(root){const id=crypto.randomUUID();
const panel=root.querySelector('#panel'),intro=root.querySelector('.intro'),book=root.querySelector('.consult')
let step=1,d={type:'Hotel'}
const icons=['M4 36h32M8 36V9h24v27M12 9V4h16v5M16 36v-8h8v8M13 14h2v3h-2zM19 14h2v3h-2zM25 14h2v3h-2zM13 21h2v3h-2zM19 21h2v3h-2zM25 21h2v3h-2z','M3 18 20 4l17 14M7 15v20h26V15M16 35V24a4 4 0 0 1 8 0v11M26 9V5h5v8M3 35h34M18 14h4']
function field(key,name,example,limits=''){
return '<label class="field">'+name+'<input required name="'+key+'" '+(limits?'type="number" '+limits:'maxlength="80" pattern=".*\\S.*"')+' placeholder="e.g. '+example+'"></label>'}
function select(key,name,options){return '<label class="field">'+name+'<select required name="'+key+'"><option value="">Select an option</option>'+options.map(v=>'<option>'+v+'</option>').join('')+'</select></label>'}
const pct='min="0" max="100" step="any"'
function draw(){
intro.hidden=step===5
panel.className=step===5?'report':''
if(step===5)return report()
const hotel=d.type==='Hotel'
let content=[
`<h2>Your contact details</h2><p>Ritumbhara saves your details when you continue, even if you don’t finish the audit.</p>
<label class="field">Full name<input name="fullName" autocomplete="name" required maxlength="80" placeholder="Your name"></label>
<label class="field">Contact number<input type="tel" name="phone" required autocomplete="tel" maxlength="24" placeholder="+91 98765 43210"></label>
<label class="field">Email address<input type="email" required name="email" autocomplete="email" maxlength="254" placeholder="you@example.com"></label>
<label class="consent"><input type="checkbox" name="permission" required>I agree that Ritumbhara and Shivam Lohiya may save my contact details, property name, type, location and goal and contact me about this audit.</label><p role="alert" id="notice"></p>`,
'<h2>Property details</h2><fieldset><legend>Property type</legend><div class="grid">'+['Hotel','Short-term rental'].map((t,i)=>'<label class="choice"><input type="radio" required name="type" value="'+t+'"><svg viewBox="0 0 40 40"><path d="'+icons[i]+'"/></svg>'+t+'</label>').join('')+'</div></fieldset>'+field('name','Property name','The Palm House')+'<div class="grid">'+field('city','City or location','Jaipur')+field('units',hotel?'Number of rooms':'Rental units','12','min="1" max="100000"')+'</div>',
'<h2>Booking performance</h2><p>Use averages for the last 30 days. Estimates are fine.</p>'+field('occ','Occupancy (%)','65',pct)+field('rate',hotel?'Average room rate per night (₹)':'Average rate per unit per night (₹)','4500','min="0" max="100000000" step="any"')+field('direct','Share of bookings made directly (%)','20',pct)+'<p><small>Count your website, phone and WhatsApp. Exclude travel platforms and agents.</small></p>',
'<h2>Guest experience</h2>'+select('rating','Average guest rating (out of 5)',['Below 4','4 to 4.49','4.5 or above','No ratings yet'])+select('issue','Most common guest concern',['Cleanliness','Check-in','Amenities','Value for money','No recurring issue'])+select('pricing','How often do you review rates?',['Rarely','Monthly','Weekly','Daily'])+select('goal','What matters most right now?',['Increase occupancy','Improve nightly rates','Grow direct bookings','Improve guest reviews'])
][step-1]
panel.innerHTML='<div class="row"><span class="step">Step '+step+' of 4</span><span>About 2 minutes</span></div><div class="progress">'+[1,2,3,4].map(n=>'<i class="'+(n<=step?'on':'')+'"></i>').join('')+'</div><form>'+content+'<div class="actions">'+(step>1?'<button class="secondary" type="button">Back</button>':'')+'<button class="primary">'+(step===4?'View my audit report':step===1?'Save and continue':'Continue')+'</button></div></form><div class="meta"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg>Contact saved · Financial figures stay in this tab</div>'
const f=panel.querySelector('form')
for(const el of f.elements)if(el.name in d){if(el.type==='checkbox')el.checked=d.permission==='on';else if(el.type==='radio')el.checked=el.value===d.type;else el.value=d[el.name]}
f.onchange=e=>{if(e.target.name==='type')f.elements.units.parentNode.firstChild.data=e.target.value==='Hotel'?'Number of rooms':'Rental units'}
function move(n){Object.assign(d,Object.fromEntries(new FormData(f)));step+=n;draw();window.scrollTo(0,0)}
if(step===1)panel.querySelector('.meta').remove()
else f.insertAdjacentHTML('beforeend','<p id="notice" role="alert"></p>')
f.onsubmit=async e=>{
 e.preventDefault()
 if(step===2||step===3)return move(1)
 const values={...d,...Object.fromEntries(new FormData(f))}
 const {fullName,phone,email,permission}=values
 const notice=f.querySelector('#notice')
 if(!fullName.trim())return notice.textContent='Enter your name.'
 if(!/^\+?[0-9 ()-]+$/.test(phone.trim())||!/^\d{8,15}$/.test(phone.replace(/\D/g,'')))return notice.textContent='Enter a phone number with 8 to 15 digits.'
 if(!/^\S+@[^@\s]+\.[^@\s]+$/.test(email))return notice.textContent='Enter a complete email address.'
 const button=f.querySelector('.primary')
 button.disabled=true;button.textContent='Saving…';const back=f.querySelector('.secondary');if(back)back.disabled=true
 notice.textContent=''
 for(const field of f.elements)if(field!==button&&field!==back)field.disabled=true
 try{
 const res=await fetch('/api/stay-audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,fullName,phone,email,consent:permission==='on',...(step===1?{stage:'contact'}:{property:values.name,city:values.city,kind:values.type,goal:values.goal})}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined})
 if(!res.ok||!(await res.json()).saved)throw Error()
 }catch{
 for(const field of f.elements)field.disabled=false
 notice.textContent=step===1?'Your details could not be saved. Check your connection and try again.':'Your contact details are saved. Please retry to finish the audit.'
 button.disabled=false;button.textContent='Try again';if(back)back.disabled=false;return
 }
 Object.assign(d,values);step++;draw();window.scrollTo(0,0)
}
if(step>1)f.querySelector('.secondary').onclick=()=>move(-1)
}
function report(){
const hotel=d.type==='Hotel',unit=hotel?'room':'unit',money=v=>'₹'+Math.round(v).toLocaleString('en-IN'),rev=d.occ*d.rate/100
const fix={'Cleanliness':'Photograph the bathroom, bedding and high-touch surfaces after each clean. Have a second person check the next five turnovers.','Check-in':hotel?'Send directions and ID requirements before arrival. Time the next ten arrivals and address the longest delay.':'Send the map pin, a photo of the entrance and access instructions before arrival. Test the route with a first-time visitor.','Amenities':'Check Wi-Fi, hot water and cooling before the next arrival. Update the listing if any advertised amenity is unavailable.','Value for money':'Compare the final price including fees with three similar stays. Clarify inclusions and show the exact space guests receive.','No recurring issue':d.rating==='No ratings yet'?'Ask each guest for an honest review after checkout. Track how many of your next ten stays lead to a review.':'Read your last ten reviews and group complaints by topic. Ask departing guests what would have made their stay easier.'}
const rows=[
['Increase occupancy',+d.occ<60?3:1,d.occ+'% occupancy',+d.occ<80?'Fill the quietest dates':'Protect busy dates',(+d.occ<80?(hotel?'Identify the weakest weekday over four weeks. Offer a weekday package to nearby offices and track booked room nights.':'Check your next four weeks for gaps shorter than your minimum stay. Open one gap if the rate covers turnover costs and track enquiries.'):'Keep peak dates out of promotions. Compare booking pace for quieter nights before extending discounts.')],
['Improve nightly rates',['Monthly','Rarely'].includes(d.pricing)?3:1,'Rate reviews · '+d.pricing,(+d.occ>=80?'Test a higher peak rate':'Check rates against demand'),(+d.occ>=80?'Try a 5% increase to '+money(d.rate*1.05)+' on a few high-demand dates. Compare revenue per available '+unit+' with similar dates before expanding.':'Compare all-in rates with three similar stays in your area for one weekday and one weekend. Review new bookings weekly before changing the next set of dates.')],
['Grow direct bookings',+d.direct<30?3:1,d.direct+'% direct bookings',+d.direct<50?'Make direct booking easier':'Measure repeat bookings',+d.direct<50?'Test the booking process on a phone. Put availability, total price and a clear enquiry button together. Count enquiries and confirmed bookings weekly.':'With permission, send past guests a direct return offer. Track confirmed stays and compare net revenue after discounts with platform bookings.'],
['Improve guest reviews',d.issue!=='No recurring issue'||d.rating==='Below 4'?4:1,'Rating · '+d.rating+(d.issue==='No recurring issue'?'':' · '+d.issue),d.issue==='No recurring issue'?'Build a feedback routine':'Address '+d.issue.toLowerCase(),fix[d.issue]]
].sort((a,b)=>b[1]+5*(b[0]===d.goal)-a[1]-5*(a[0]===d.goal))
panel.innerHTML='<div class="tag">Your property audit</div><h2></h2><div id="details"></div><div class="stats grid"><div><b>'+money(rev)+'</b>Per available '+unit+' per night</div><div><b>'+money(rev*d.units*30)+'</b>Estimated 30-day revenue</div></div><small>Based on '+d.units+' '+unit+(+d.units===1?'':'s')+' available every night at '+d.occ+'% occupancy and a '+money(d.rate)+' average booked rate, before expenses.</small><p>Your goal is to '+d.goal.toLowerCase()+'. Start with the first action, then review progress after 30 days.</p><p style="margin-bottom:20px"><small>These suggestions use your answers and simple rules. Local market data is not included.</small></p>'+rows.map(r=>'<div class="rec"><small>'+r[2]+'</small><h3>'+r[3]+'</h3><p>'+r[4]+'</p></div>').join('')+'<div class="cta"><h3>Discuss your audit with Shivam Lohiya</h3><p>Bring your report to a 1:1 call to work through your priorities and plan your next steps. Your financial figures stay in this tab.</p></div><div class="actions"><button id="printAudit">Print / Save PDF</button><button class="secondary" id="edit">Edit answers</button><button class="secondary" id="resetAudit">New audit</button></div>'
panel.querySelector('#printAudit').onclick=()=>window.print()
panel.querySelector('#resetAudit').onclick=()=>window.location.reload()
panel.querySelector('#edit').onclick=()=>{step=1;draw();scrollTo(0,0)}
panel.querySelector('h2').textContent=d.name
panel.querySelector('#details').textContent=d.type+' · '+d.city
const link=book.cloneNode();link.removeAttribute('class');link.textContent='Schedule a 1:1 call on Topmate';panel.querySelector('.cta').append(link)
}
draw()

}
