# RemoteLink | Railway backend

This folder is a standalone deployment of the RemoteLink API, session service and Socket.IO signaling. It works with the previously supplied mobile source. Keep one API replica because invitations, presence, current sessions and throttles live in that process. Redeploys interrupt live sessions. Frontend, Metro and APK files stay on your computer.

## Pehla deploy

1. [Workspace Plans](https://railway.com/workspace/plans) par correct workspace ka Free plan check karein. Agar trial expire ho gaya hai toh Free ($0) select karein, agar available ho. Hobby paid hai. Free plan usage limit ke baad services ruk sakti hain. [Plan details](https://docs.railway.com/pricing/free-plan)
2. Railway par New Project → Empty Project choose karein. Project mein **+ New → Database → MongoDB** select karein. Service ka naam **MongoDB** rakhein. Database private rakhein. Persistent volume verify karein. Empty Project na dikhe toh Database → MongoDB se project start kar sakte hain.
3. [Private GitHub repo](https://github.com/new) banayein. ZIP extract karein. Extracted folder ki files aur folders GitHub par Upload files se upload karke commit karein. Repo root par Dockerfile, railway.toml, package.json, package-lock.json, apps aur packages hone chahiye. Parent folder ya ZIP ko upload mat karein. Secret values aur .env GitHub par mat daalein.
4. Usi Railway project mein **+ New → GitHub Repository** se private repo select karein. App permissions isi repo tak rakhein. Root directory aur start command default chhodein. Railway Dockerfile use karega aur PORT set karega. Agar pehla deploy variables set karne se pehle fail ho toh next step ke baad redeploy karein.
5. Computer par **SETUP.html** file double-click karke browser mein kholein. **Copy setup variables** dabayein. Backend service mein Variables → Raw Editor mein paste karein, save karein aur Deploy karein. MongoDB service mein paste mat karein. Clipboard clear karein. Keys rotate karne se old sessions invalid ho jayenge. Alternative command with Node 22.14+ in PowerShell is `node .\generate-variables.mjs | Set-Clipboard`. Choose one method.
6. Backend Settings → Networking → Generate Domain. Generated HTTPS domain SETUP.html mein dalein. Browser mein health URL kholein. Expected response is `{"ok":true,"data":{"status":"up","storage":"mongo"}}`. Ye API aur DB ka test hai. Video ka test alag se karein.
7. SETUP.html mein dikh rahe teen public variables original project ke apps/mobile/.env mein update karein. Existing API URL mein /api hona chahiye aur Socket.IO URL mein sirf HTTPS origin. Installation ke baad monorepo root se `npm run mobile` restart karein. Development APK ko Metro chahiye. Standalone APK ke liye mobile app rebuild karein.
8. Same Wi-Fi par do physical phones se login karein. Host ka naya code viewer par enter karein. Host pehle reject karke absence of capture verify kare. Naye code par accept kare aur Android permission approve kare. Viewer par changing screen, host stop, lock aur disconnect verify karein.

## Deployment choices

The offline helper uses Railway private MongoDB for the shortest setup. The API and MongoDB share the workspace allowance. Idle database connections can keep the services awake. Check Usage regularly, especially before leaving a deployment running. Back up persistent records before migrations. Keep test data non-sensitive. You can instead set MONGODB_URI to a protected MongoDB Atlas connection string using a dedicated minimally privileged user and a restricted network policy. Confirm connectivity first. Never open the database to all internet addresses for convenience.

The six initial variables are NODE_ENV=production, TRUST_PROXY=1, ICE_MODE=direct, two distinct cryptographically random JWT_SECRET and JWT_REFRESH_SECRET values, and MONGODB_URI=${{MongoDB.MONGO_URL}}. The reference depends on exact service name. Use Railway variable references if the service has another name. The deployment expects one trusted HTTPS reverse proxy. Expose only the API via its Railway HTTPS domain. Keep database and API keys out of EXPO_PUBLIC variables. Defaults are 180 seconds for CONNECTION_CODE_EXPIRY and 3600 seconds for SESSION_EXPIRY.

## Video and relay

- **direct** uses public Cloudflare STUN at stun.cloudflare.com:3478. It assists discovery of network addresses. Only direct media paths are available. Some carrier and Wi-Fi networks will fail. Keep EXPO_PUBLIC_RELAY_ONLY=false. Direct WebRTC can expose the participants' IP addresses to one another. Inform participants before testing.
- **coturn** connects to your existing external Coturn server. Set ICE_MODE=coturn, TURN_SERVER_URL in turn:hostname:3478 format, and TURN_SHARED_SECRET to the same independent URL-safe secret of at least 40 characters configured on Coturn. Keep relay UDP ports reachable at the external host. Railway runs the API only.
- **metered** is optional. Set ICE_MODE=metered, METERED_APP to the app subdomain only, and METERED_SECRET_KEY to the secret from the provider. Keep these server-side. Set SESSION_EXPIRY=900 for short tests if desired. The relay sees network metadata and encrypted traffic. Check provider limits and treat dashboard and outbound HTTP tracing as sensitive. [Pricing](https://www.metered.ca/stun-turn) and [credential API](https://www.metered.ca/docs/turn-rest-api/post-create-credential/).
- The Metered option pre-generates an expiring credential at startup and rotates on demand. Allow two minutes after startup or a long idle period for propagation. During warmup or provider failure clients receive only direct candidates. Recreate the invite after warmup. Only approved participants receive the temporary credential, which can be shared between calls during rotation and lasts for SESSION_EXPIRY plus 900 seconds. Ending the session closes the peer connection and stops future access to the ICE endpoint. Issued relay credentials can outlive the session. Monitor quota and revoke at the provider if necessary. Never put the management secret on either phone.
- To test relay fallback explicitly, set EXPO_PUBLIC_RELAY_ONLY=true on both test phones, rebuild or restart Metro with the changed environment, connect over two networks, and watch for changing video. Restore false for normal use. Relay-only will fail without functioning TURN.

## Troubleshooting

- Trial expired or disabled project creation — check the correct workspace and the Free option on the Plans page. No paid upgrade is necessary for the code.
- Startup failed — inspect service names and required variables, confirm MongoDB is running and ensure secret values are distinct. Do not paste secrets or unredacted logs into chats.
- First request timed out — open /api/health, wait for a response, and retry the app. Sleeping services can take time to restart.
- API is healthy but video is missing — try the same Wi-Fi first, check permission and device lock status, then test TURN on separate networks.
- The full project's privacy and consent disclosures still apply. Disclose the selected hosting and STUN/TURN providers before external use.

## Verification in this workspace

Run `npm ci`, `npm run typecheck`, `npm run lint` and `npm test`. For a second run set TEST_MONGODB_URI to a dedicated, empty, disposable database. Never point tests at a production database.

17 tests passed with memory and 17 passed again with a local MongoDB 7 instance. Type checking and lint passed. A production-only npm install and local production-mode process with proxy headers passed the health check, two authenticated sockets, invitation, host approval, direct ICE response and disconnect. Metered tests used controlled provider responses to exercise rotation and failure handling. The helper's JavaScript logic was checked separately. The live Railway build, live Metered service, browser clipboard permissions and physical Android video still require verification.
