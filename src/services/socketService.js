import { store, setSockeStatus, setLatency } from "@redux";
import { WEB_SOCKET } from "@constants";

const URL = process.env.REACT_APP_BACKEND_SOCKET_URL;

const RECONNECT_INTERVAL = 2_000;
const HEALTHCHECK_INTERVAL = 15_000;

function SocketService() {
  this.socket = null;
  this.subscribers = {};

  this.shouldReconnect = false;

  this.connect = () => {
    // if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
    if (this.isOpen()) {
      this.setStatus(WEB_SOCKET.STATUS.ONLINE);
      return;
    }

    this.shouldReconnect = true;

    if (!this.socket) {
      this.socket = new WebSocket(URL);

      this.socket.onopen = () => {
        console.log("WebSocket connected");
        this.socket.isAlive = true;
        this.setStatus(WEB_SOCKET.STATUS.ONLINE);
      };

      this.socket.onmessage = (event) => {
        try {
          const { type, data } = JSON.parse(event.data);
          if (type === "pong") return this.handlePong(data);

          notifySubscribers(type, data);
        } catch (error) {
          console.error(error);
        }
      };

      this.socket.onclose = () => {
        console.log("WebSocket disconnected");
        this.socket = null;
        this.setStatus(WEB_SOCKET.STATUS.OFFLINE);

        this.reconnect();
      };

      this.socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        this.socket?.close();
      };
    }
  };

  this.isOpen = () => this.socket && this.socket.readyState === WebSocket.OPEN;

  this.disconnect = () => {
    if (this.isOpen()) {
      this.socket.close();
      this.socket = null;
      this.shouldReconnect = false;
      this.healthCheck && clearInterval(this.healthCheck);
    }
  };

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
      const [firstMatch] = Array.from(type.matchAll(new RegExp(regex, "g")));
      if (!firstMatch) return;

      const [patternIsMatching, ...keys] = firstMatch;
      if (patternIsMatching) {
        callbacks?.forEach((callback) => callback && callback(data, ...keys));
      }
    });
    // this.subscribers[type]?.forEach((callback) => callback(data));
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

    this.socket?.close();
    setTimeout(() => {
      this.setStatus(WEB_SOCKET.STATUS.CONNECTING);
      setTimeout(() => this.connect(), RECONNECT_INTERVAL);
    }, RECONNECT_INTERVAL);
  };

  this.setStatus = (status) => {
    store.dispatch(setSockeStatus(status));
  }

  this.handleVisibilityChange = () => {
    if (
      this.shouldReconnect &&
      document.visibilityState === "visible" &&
      !this.isOpen()
    ) {
      console.log("Browser active. Checking WebSocket...");
      this.reconnect();
    }
  };

  this.handleOnline = () => {
    if (this.shouldReconnect && !this.isOpen()) {
      this.reconnect();
    }
  };

  this.ping = () => this.sendMessage("ping", { pingTime: performance.now() });
  this.handlePong = (data) => {
    if (this.socket) this.socket.isAlive = true;

    const latency = data?.pingTime && Number(performance.now() - data?.pingTime);
    store.dispatch(setLatency(latency));
  };

  this.healthCheck = setInterval(() => {
    if (!this.socket?.isAlive) {
      console.warn("WebSocket health check failed");

      this.reconnect();
      store.dispatch(setLatency(null));
      store.dispatch(setSockeStatus(WEB_SOCKET.STATUS.OFFLINE));
    }

    if (this.socket) this.socket.isAlive = false;
    this.ping();
  }, HEALTHCHECK_INTERVAL);

  document.addEventListener("visibilitychange", this.handleVisibilityChange);
  window.addEventListener("online", this.handleOnline);
  window.addEventListener("pageshow", this.handleVisibilityChange);
}

export const socketService = new SocketService();

export default SocketService;
