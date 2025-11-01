import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { networkInterfaces } from 'os';

const PORT = process.env.PORT || 3001;

// HTTPサーバーを作成
const server = createServer((req, res) => {
  // CORSヘッダーを追加
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  
  res.writeHead(404);
  res.end();
});

// WebSocketサーバーを作成
const wss = new WebSocketServer({ server });

// 接続されているクライアントを管理
const clients = new Set();

// IPアドレスを取得する関数
function getLocalIP() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;
  console.log(`新しいクライアントが接続しました: ${clientIp}`);
  clients.add(ws);

  // 接続確認メッセージを送信
  ws.send(JSON.stringify({
    type: 'connected',
    message: 'WebSocketサーバーに接続しました'
  }));

  // クライアントからのメッセージを受信
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('受信したメッセージ:', data);

      // すべてのクライアントにメッセージをブロードキャスト
      // （送信元以外のクライアントに送信する場合は、ws !== client の条件を追加可能）
      clients.forEach((client) => {
        if (client.readyState === 1) { // WebSocket.OPEN
          client.send(JSON.stringify(data));
        }
      });
    } catch (error) {
      console.error('メッセージの解析エラー:', error);
    }
  });

  // クライアントが切断されたとき
  ws.on('close', () => {
    console.log(`クライアントが切断しました: ${clientIp}`);
    clients.delete(ws);
  });

  // エラー処理
  ws.on('error', (error) => {
    console.error('WebSocketエラー:', error);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIP();
  const isProduction = process.env.NODE_ENV === 'production';
  const serverUrl = process.env.RENDER_EXTERNAL_URL || process.env.RAILWAY_PUBLIC_DOMAIN || 
                    (isProduction ? `wss://${process.env.RENDER_SERVICE_NAME || 'your-service'}.onrender.com` : null);
  
  console.log(`\n========================================`);
  console.log(`WebSocketサーバーが起動しました`);
  console.log(`========================================`);
  console.log(`ポート: ${PORT}`);
  
  if (isProduction && serverUrl) {
    // 本番環境
    const wsUrl = serverUrl.startsWith('http') ? serverUrl.replace('http', 'ws') : serverUrl;
    console.log(`本番環境URL: ${wsUrl}`);
    console.log(`\nコントローラーで以下のWebSocket URLを使用:`);
    console.log(`${wsUrl}`);
  } else {
    // 開発環境
    console.log(`ローカルアクセス: ws://localhost:${PORT}`);
    console.log(`ネットワークアクセス: ws://${ip}:${PORT}`);
    console.log(`\niPadで以下のURLを開いてください:`);
    console.log(`http://${ip}:3000/controller.html`);
    console.log(`\nコントローラーで以下のWebSocket URLを使用:`);
    console.log(`ws://${ip}:${PORT}`);
  }
  console.log(`========================================\n`);
});

