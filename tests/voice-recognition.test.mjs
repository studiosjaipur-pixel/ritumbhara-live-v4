import {test} from "node:test";
import assert from "node:assert/strict";
import {microphoneCapability,createRecognitionSession} from "../lib/voice-recognition.mjs";

test("microphone capability requires HTTPS and handles prefixed browser API",()=>{
  assert.match(microphoneCapability({isSecureContext:false}),/HTTPS/);
  assert.match(microphoneCapability({isSecureContext:true}),/does not support/);
  assert.equal(microphoneCapability({isSecureContext:true,webkitSpeechRecognition:class{}}),"");
});
function setup(){
  const notes=[],texts=[],timers=new Map();
  let seq=0,done=0,instance;
  class Mock {
    constructor(){instance=this;this.stops=0;this.aborts=0;}
    start(){this.onstart?.();}
    stop(){this.stops++;}
    abort(){this.aborts++;}
  }
  const session=createRecognitionSession(Mock,"en-IN",n=>notes.push(n),s=>texts.push(s),()=>done++,cb=>{timers.set(++seq,cb);return seq;},id=>timers.delete(id));
  return {session,notes,texts,timers,get instance(){return instance;},get done(){return done;}};
}
test("only begins on Start; Finish stops but preserves recognition result",()=>{
  const m=setup();assert.equal(m.instance,undefined);m.session.start();
  assert.match(m.notes.at(-1),/Listening/);m.session.finish();assert.equal(m.instance.stops,1);assert.equal(m.instance.aborts,0);
  m.instance.onresult({results:[[{transcript:"Jaipur tomorrow"}]]});m.instance.onend();assert.deepEqual(m.texts,["Jaipur tomorrow"]);assert.equal(m.done,1);assert.equal(m.timers.size,0);
});
test("permission and network errors give specific diagnostic and clean up",()=>{
  for (const [error,pattern] of [["not-allowed",/permission was blocked/],["network",/could not connect/]]){const m=setup();m.session.start();m.instance.onerror({error});assert.match(m.notes.at(-1),pattern);assert.equal(m.done,1);assert.equal(m.instance.aborts,1);}
});
test("cancel aborts and detaches callbacks",()=>{const m=setup();m.session.start();m.session.cancel();assert.equal(m.instance.aborts,1);assert.equal(m.instance.onresult,null);assert.equal(m.done,1);});
test("timeout first stops for result, then aborts if processing fails",()=>{const m=setup();m.session.start();[...m.timers.values()][0]();assert.equal(m.instance.stops,1);[...m.timers.values()][0]();assert.equal(m.instance.aborts,1);assert.match(m.notes.at(-1),/timed out/);assert.equal(m.done,1);});
