// Reads shared with other agent sites. Both return only public catalogue and
// live availability data, the same data the public Ritumbhara APIs serve with
// open CORS, so any site may call them. The checkout handoff is not shared.
import { actionDefinitions } from "../site-actions.js";

export function registerActions(actions) {
  for (const definition of actionDefinitions()) {
    if (definition.effect !== "read") continue;
    actions.register({
      ...definition,
      availability: "bridge",
      callerOrigins: ["*"],
    });
  }
}
