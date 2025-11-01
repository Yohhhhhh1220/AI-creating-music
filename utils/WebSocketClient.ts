/**
 * WebSocketクライアントクラス
 * iPadからのコントローラー操作を受信するために使用
 */
export class WebSocketClient extends EventTarget {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 3000; // 3秒
  private shouldReconnect = true;

  constructor(private serverUrl: string = 'ws://localhost:3001') {
    super();
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      this.ws = new WebSocket(this.serverUrl);
      this.shouldReconnect = true;

      this.ws.onopen = () => {
        console.log('WebSocketサーバーに接続しました');
        this.reconnectAttempts = 0;
        this.dispatchEvent(new CustomEvent('connected'));
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('メッセージの解析エラー:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocketエラー:', error);
        this.dispatchEvent(new CustomEvent('error', { detail: error }));
      };

      this.ws.onclose = () => {
        console.log('WebSocket接続が閉じられました');
        this.dispatchEvent(new CustomEvent('disconnected'));
        
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          const delay = this.reconnectDelay * this.reconnectAttempts;
          console.log(`${delay}ms後に再接続を試みます (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          setTimeout(() => this.connect(), delay);
        }
      };
    } catch (error) {
      console.error('WebSocket接続エラー:', error);
    }
  }

  private handleMessage(data: any) {
    // メッセージタイプに応じて処理
    switch (data.type) {
      case 'connected':
        console.log(data.message);
        break;
      case 'setEmotionClickCounts':
        this.dispatchEvent(new CustomEvent('setEmotionClickCounts', { detail: data.payload }));
        break;
      case 'setWeights':
        this.dispatchEvent(new CustomEvent('setWeights', { detail: data.payload }));
        break;
      default:
        // その他のメッセージをそのまま転送
        this.dispatchEvent(new CustomEvent('message', { detail: data }));
    }
  }

  send(data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('WebSocketが接続されていません');
    }
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

