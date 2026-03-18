import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import { RowDataPacket } from 'mysql2';
import cors from 'cors';
import { dbQuery, testDataBaseConnection } from './data/mysql';

const app = express();
app.use(cors())
const server = http.createServer(app);
const io = new Server(server,{
  cors:{
    origin: "*"
  }
});

// Serve static files (frontend)
app.use(express.static('public'));

// Socket.IO connection
io.on('connection', (socket: Socket) => {
  console.log('A user connected:', socket.id);

// // SMARTASTE ROOMHANTERINGEN
//   var query = socket.handshake.query;
//   var roomName = query.roomName as string;
//   socket.join(roomName);

  // Lägg till socketio message placeBid (namn, belopp)

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.id);
  });
});


app.get('/api/auctions', async (req, res) => {
  try {
    type AuctionRow = RowDataPacket & {
      id: number;
      title: string;
      description: string;
      starting_price: number;
      reserve_price: number;
      start_time: string;
      end_time: string;
      status: string;
      winner_customer_id: number | null;
      created_at: string;
    };

    const rows = await dbQuery<AuctionRow>('SELECT id, title, description, starting_price, reserve_price, start_time, end_time, status, winner_customer_id, created_at FROM auctions');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kunde inte hämta auktioner' });
  }
});

app.get('/api/auctions/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Ogiltigt ID' });
    return;
  }
  try {
    type AuctionRow = RowDataPacket & {
      id: number;
      title: string;
      starting_price: number;
      status: string;
      end_time: Date;
    };

    const rows = await dbQuery<AuctionRow>('SELECT id, title, starting_price, status, end_time FROM auctions WHERE id = ?', [id]);
    if (rows.length === 0) {
      res.status(404).json({ error: 'Auktion hittades inte' });
      return;
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kunde inte hämta auktion' });
  }


});

app.get('/api/auctions/:id/bids', async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Ogiltigt ID' });
    return;
  }
  try {
    type BidRow = RowDataPacket & {
      id: number;
      auction_id: number;
      customer_id: number;
      amount: number;
      created_at: string;
    };

    const rows = await dbQuery<BidRow>('SELECT id, auction_id, customer_id, amount, created_at FROM bids WHERE auction_id = ?', [id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kunde inte hämta bud' });
  }
});


app.get("/api/health/db", async (req, res) => {
const ok = await testDataBaseConnection();
res.status(ok ? 200 : 500).json({ ok });
});

const PORT = 3000;

testDataBaseConnection().then((isConnected) => {
if (isConnected) {
server.listen(PORT, () => {
console.log(`Server is running on http://localhost:${PORT}`);
});
} else {
console.error('Failed to connect to database. Server not started.');
}
});

