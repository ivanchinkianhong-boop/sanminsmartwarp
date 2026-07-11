export type WsMessage = {
  id: string;
  from: string;
  to: string;
  text: string;
  time: string;
  read: boolean;
};

export type WsFriendRequest = {
  fromEmail: string;
  fromName: string;
  fromClassGrade: string;
};

export type WsUser = {
  email: string;
  name: string;
  classGrade: string;
};

export type WsEvent =
  | { type: "auth_ok"; pendingRequests: WsFriendRequest[] }
  | { type: "message"; msg: WsMessage }
  | { type: "message_sent"; msg: WsMessage }
  | { type: "history"; with: string; messages: WsMessage[] }
  | { type: "friend_request"; request: WsFriendRequest }
  | { type: "friend_request_sent"; to: string }
  | { type: "friend_accepted"; by: WsUser }
  | { type: "friend_accept_ok"; with: string }
  | { type: "friend_decline_ok"; from: string };

type Handler = (event: WsEvent) => void;

class WsClient {
  private ws: WebSocket | null = null;
  private email: string | null = null;
  private name: string | null = null;
  private classGrade: string | null = null;
  private handlers = new Set<Handler>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = false;
  private _connected = false;

  connect(email: string, name: string, classGrade: string) {
    if (this.email === email && this._connected) return;
    this.email = email;
    this.name = name;
    this.classGrade = classGrade;
    this.shouldReconnect = true;
    this.open();
  }

  private open() {
    if (!this.email || !this.shouldReconnect) return;
    try {
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${proto}//${window.location.host}/api/ws`);
      this.ws = ws;

      ws.onopen = () => {
        this._connected = true;
        ws.send(
          JSON.stringify({
            type: "auth",
            email: this.email,
            name: this.name,
            classGrade: this.classGrade,
          }),
        );
      };

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data as string) as WsEvent;
          this.handlers.forEach((h) => h(data));
        } catch {}
      };

      ws.onclose = () => {
        this._connected = false;
        if (this.shouldReconnect) {
          this.reconnectTimer = setTimeout(() => this.open(), 3500);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {}
  }

  send(data: object) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
      return true;
    }
    return false;
  }

  subscribe(handler: Handler): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  disconnect() {
    this.shouldReconnect = false;
    this._connected = false;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
    this.email = null;
  }

  get connected(): boolean {
    return this._connected;
  }
}

export const wsClient = new WsClient();
