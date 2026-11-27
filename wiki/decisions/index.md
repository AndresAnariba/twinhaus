# Accepted

* [0001 Backend is Home Assistant OS on a Raspberry Pi 3 Model B+](/decisions/0001-backend-home-assistant-os.md) - Home Assistant OS (64-bit) on a Raspberry Pi 3 Model B+ is the smart-home backend to start with, with a possible later move to Home Assistant Green.
* [0002 Remote access with Tailscale](/decisions/0002-remote-access-tailscale.md) - The app reaches Home Assistant from outside the home network through the free Tailscale add-on, without opening ports.
* [0003 App talks to Home Assistant over REST and WebSocket with a long-lived token](/decisions/0003-app-home-assistant-api.md) - The app uses Home Assistant's REST and WebSocket APIs with a long-lived access token kept in the platform keystore, and a configurable base URL.
* [0004 3D pipeline from references to house.json to headless Blender to artifacts](/decisions/0004-3d-pipeline.md) - The dollhouse is generated from a single house.json by headless Blender scripts, with baked lighting for the static house and separate device models positioned at runtime.
* [0006 Public repo, private house, layered secret protection](/decisions/0006-security-and-privacy.md) - The repository is public while all house data stays local, enforced by several independent layers that share one check script.
* [0007 Wiki format is the LLM-wiki pattern combined with OKF v0.2](/decisions/0007-wiki-format.md) - The knowledge base follows Karpathy's LLM-wiki pattern for workflow and the Open Knowledge Format v0.2 for page structure, with documented deviations.

# Proposed

* [0005 3D display layer in the app (proposed)](/decisions/0005-3d-display-layer.md) - Proposal to render the dollhouse with three.js in a WebView under a native Compose UI, compared with native engines per platform. Not decided.

# Superseded

None yet.
