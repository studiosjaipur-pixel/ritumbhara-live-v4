# Ritumbhara Open Agentic Web bundle

Browser running booking assistant for the Cognizant Open Agentic Web Challenge.
Network URL once live: https://www.ritumbhara.com/open-agent/ritumbhara_booking
Chat page: https://www.ritumbhara.com/open-agent/

The assistant lists stays, checks live availability and totals through the
public read only Ritumbhara APIs, and returns a secure checkout link. No
action creates a reservation, takes payment, or accepts personal data.
booking_handoff is marked irreversible so the browser asks the visitor first.

Other agent sites calling this network get the shared reads list_stays and
search_availability through bridge/bridge-actions.js. Both return only public
catalogue and live availability data. The checkout handoff is not shared.

Visitor messages and stay data the assistant reads go to the LLM provider the
visitor chooses in AI model settings. The visitor pays for model calls with
their own key. After trying a key locally, delete the saved setup and close
the tab.

Build and check, from the repository root:

    node <agentic-web>/skills/agentify-website/scripts/build_network.mjs public/open-agent/ritumbhara_booking.hocon --manifest public/open-agent/agent-manifest.json --check
    node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs public/open-agent --port 8080
    node <agentic-web>/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site

Generated files, do not edit by hand: ritumbhara_booking.network.json,
agent-mcp.json, .well-known/nsdeploy.json, .well-known/nsdeploy-agent.json,
bridge/action-bridge.html, bridge/agent-manifest.json. Runtime is copied
unchanged from the specification skill.
