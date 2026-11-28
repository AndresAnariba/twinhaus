# Accepted

* [0001 Backend is Home Assistant OS on a Raspberry Pi 3 Model B+](/decisions/0001-backend-home-assistant-os.md) - Home Assistant OS (64-bit) on a Raspberry Pi 3 Model B+ is the smart-home backend to start with, with a possible later move to Home Assistant Green.
* [0002 Remote access with Tailscale](/decisions/0002-remote-access-tailscale.md) - The app reaches Home Assistant from outside the home network through the free Tailscale add-on, without opening ports.
* [0003 App talks to Home Assistant over REST and WebSocket with a long-lived token](/decisions/0003-app-home-assistant-api.md) - The app uses Home Assistant's REST and WebSocket APIs with a long-lived access token kept in the platform keystore, and a configurable base URL.
* [0004 3D pipeline from references to house.json to headless Blender to artifacts](/decisions/0004-3d-pipeline.md) - The dollhouse is generated from a single house.json by headless Blender scripts, with baked lighting for the static house and separate device models positioned at runtime.
* [0005 3D display layer in the app](/decisions/0005-3d-display-layer.md) - The dollhouse is rendered with three.js in a WebView under a native Compose UI. Native engines per platform were weighed and set aside.
* [0006 Public repo, private house, layered secret protection](/decisions/0006-security-and-privacy.md) - The repository is public while all house data stays local, enforced by several independent layers that share one check script.
* [0007 Wiki format is the LLM-wiki pattern combined with OKF v0.2](/decisions/0007-wiki-format.md) - The knowledge base follows Karpathy's LLM-wiki pattern for workflow and the Open Knowledge Format v0.2 for page structure, with documented deviations.
* [0008 The app is built through a harness of agents](/decisions/0008-app-delivery-harness.md) - The app in TwinhausCmp is specified, designed, planned and built by a harness of Claude Code agents in four phases, with Clean Architecture enforced by tests, adapted to twinhaus.
* [0009 Design taste references and a design reviewer for the app](/decisions/0009-app-design-taste-and-references.md) - The app's designer reads pinned taste references, a design-reviewer agent audits every set of boards for the generic AI look, and Google's official Android skills serve as API references.

# Proposed

None at the moment.

# Superseded

None yet.
