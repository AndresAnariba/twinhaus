// Outbound half of the JS bridge: viewer -> host app. See viewer/BRIDGE.md.

export const BRIDGE_VERSION = "1.6";

const HANDLER_NAMES = {
  ready: "onReady",
  deviceTapped: "onDeviceTapped",
  roomTapped: "onRoomTapped",
  backgroundTapped: "onBackgroundTapped",
  cameraChanged: "onCameraChanged",
  error: "onError",
};

/**
 * Send an event to the host. Every transport that is present receives it:
 *  - Android WebView: window.TwinhausNative.postMessage(jsonString)
 *  - iOS WKWebView:   window.webkit.messageHandlers.twinhaus.postMessage(object)
 *  - Browser / tests: window.twinhaus.on<Event>(payload) and a DOM CustomEvent "twinhaus:<event>"
 */
export function emit(event, payload = {}) {
  const message = { event, ...payload };
  try {
    window.TwinhausNative?.postMessage?.(JSON.stringify(message));
  } catch (error) {
    console.warn("twinhaus: Android bridge failed", error);
  }
  try {
    window.webkit?.messageHandlers?.twinhaus?.postMessage(message);
  } catch (error) {
    console.warn("twinhaus: iOS bridge failed", error);
  }
  const handler = window.twinhaus?.[HANDLER_NAMES[event]];
  if (typeof handler === "function") {
    try {
      handler(payload);
    } catch (error) {
      console.warn(`twinhaus: ${HANDLER_NAMES[event]} handler threw`, error);
    }
  }
  window.dispatchEvent(new CustomEvent(`twinhaus:${event}`, { detail: payload }));
}
