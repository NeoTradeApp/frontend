
import { store, setSockeStatus, setLatency } from "@redux";
import { WEB_SOCKET } from "@constants";

const URL = process.env.REACT_APP_BACKEND_SOCKET_URL;

const RECONNECT_INTERVAL = 5000;

// Latency configuration
const PING_INTERVAL = 5000;
const PING_TIMEOUT = 3000;

function SocketService() {
  this.socket = null;
  this.subscribers = {};

  this.shouldReconnect = false;

  // Latency monitoring
  this.pingInterval = null;
  this.pingTimeout = null;
  this.pendingPing = null;
  this.pingSequence = 0;

  this.connect = () => {
    if (this.isOpen()) return;

    this.shouldReconnect = true;

    if (!this.socket) {
      this.socket = new WebSocket(URL);

      this.socket.onopen = () => {
        console.log("WebSocket connected");

        this.setStatus(WEB_SOCKET.STATUS.ONLINE);

        // Start latency monitoring
        this.startLatencyMonitoring();
      };

      this.socket.onmessage = (event) => {
        try {
          const { type, data } = JSON.parse(event.data);

          // Handle latency pong
          if (type === "latency:pong") {
            this.handleLatencyPong(data);
          }

          notifySubscribers(type, data);
        } catch (error) {
          console.error(error);
        }
      };

      this.socket.onclose = () => {
        console.log("WebSocket disconnected");

        this.stopLatencyMonitoring();

        this.socket = null;
        this.setStatus(WEB_SOCKET.STATUS.OFFLINE);

        if (this.shouldReconnect) {
          setTimeout(() => this.reconnect(), RECONNECT_INTERVAL);
        }
      };

      this.socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        this.socket?.close();
      };
    }
  };

  this.isOpen = () =>
    this.socket && this.socket.readyState === WebSocket.OPEN;

  this.disconnect = () => {
    this.shouldReconnect = false;

    this.stopLatencyMonitoring();

    if (this.socket) {
      const socket = this.socket;
      this.socket = null;
      socket.close();
    }
  };

  // -----------------------------
  // Latency Monitoring
  // -----------------------------

  this.startLatencyMonitoring = () => {
    this.stopLatencyMonitoring();

    // Send first ping immediately
    this.sendPing();

    this.pingInterval = setInterval(() => {
      this.sendPing();
    }, PING_INTERVAL);
  };

  this.stopLatencyMonitoring = () => {
    clearInterval(this.pingInterval);
    clearTimeout(this.pingTimeout);

    this.pingInterval = null;
    this.pingTimeout = null;
    this.pendingPing = null;

    store.dispatch(setLatency(null));
  };

  this.sendPing = () => {
    if (!this.isOpen() || this.pendingPing) return;

    const pingId = ++this.pingSequence;

    this.pendingPing = {
      id: pingId,
      startTime: performance.now(),
    };

    this.socket.send(
      JSON.stringify({
        type: "latency:ping",
        data: { id: pingId },
      })
    );

    // Wait for pong response
    this.pingTimeout = setTimeout(() => {
      if (this.pendingPing?.id === pingId) {
        this.pendingPing = null;
        this.pingTimeout = null;

        // No response received
        store.dispatch(setLatency(null));
      }
    }, PING_TIMEOUT);
  };

  this.handleLatencyPong = ({ id }) => {
    // Ignore stale or unmatched responses
    if (!this.pendingPing || this.pendingPing.id !== id) return;

    clearTimeout(this.pingTimeout);

    const latency = Math.round(
      performance.now() - this.pendingPing.startTime
    );

    this.pendingPing = null;
    this.pingTimeout = null;

    store.dispatch(setLatency(latency));
  };

  // -----------------------------
  // Existing Socket Methods
  // -----------------------------

  this.subscribe = (type, callback) => {
    this.subscribers[type] ||= [];

    this.subscribers[type].push(callback);

    return () => {
      this.subscribers[type] = this.subscribers[type].filter(
        (cb) => cb !== callback
      );
    };
  };

  const notifySubscribers = (type, data) => {
    Object.entries(this.subscribers).forEach(([regex, callbacks]) => {
      const [firstMatch] = Array.from(
        type.matchAll(new RegExp(regex, "g"))
      );

      if (!firstMatch) return;

      const [patternIsMatching, ...keys] = firstMatch;

      if (patternIsMatching) {
        callbacks?.forEach(
          (callback) => callback && callback(data, ...keys)
        );
      }
    });
  };

  this.sendMessage = (type, data) => {
    if (this.isOpen()) {
      this.socket.send(JSON.stringify({ type, data }));
    } else {
      console.error("WebSocket is not connected");
    }
  };

  this.reconnect = () => {
    if (!this.shouldReconnect) return;

    this.setStatus(WEB_SOCKET.STATUS.CONNECTING);

    setTimeout(() => this.connect(), 2000);
  };

  this.setStatus = (status) => {
    store.dispatch(setSockeStatus(status));
  };

  this.handleVisibilityChange = () => {
    if (
      this.shouldReconnect &&
      document.visibilityState === "visible" &&
      !this.isOpen()
    ) {
      console.log("Browser active. Checking WebSocket...");
      this.connect();
    }
  };

  this.handleOnline = () => {
    if (this.shouldReconnect && !this.isOpen()) {
      this.connect();
    }
  };

  document.addEventListener(
    "visibilitychange",
    this.handleVisibilityChange
  );

  window.addEventListener("online", this.handleOnline);
  window.addEventListener("pageshow", this.handleVisibilityChange);
}

export const socketService = new SocketService();

export default SocketService;
