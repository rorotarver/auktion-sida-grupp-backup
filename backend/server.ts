import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import { RowDataPacket } from 'mysql2';
import cors from 'cors';
import { pool, dbExecute, dbQuery, testDataBaseConnection } from './data/mysql';
import { OkPacket } from 'mysql2';

interface BidRequestBody {
  customerId: number;
  amount: number;
}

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
      customer_name: string;
      amount: number;
      created_at: string;
    };

    const rows = await dbQuery<BidRow>(`
      SELECT 
       b.id,
       b.auction_id, 
       b.customer_id, 
       CONCAT(c.first_name, " ", c.last_name) AS customer_name,
       b.amount, 
       b.created_at 
      FROM bids b 
      INNER JOIN customers c ON c.id = b.customer_id 
      WHERE b.auction_id = ?
      ORDER BY b.amount DESC, b.created_at DESC
      `,
      [id]
    );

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

app.post('/api/auctions/:id/bids', express.json(), async (req, res) => {
    const auctionId = Number(req.params.id);
    const customerId = Number((req.body as BidRequestBody).customerId);
    const amount = Number((req.body as BidRequestBody).amount);

    if (Number.isNaN(auctionId) || Number.isNaN(customerId) || Number.isNaN(amount)) {
      res.status(400).json({ error: 'Ogiltigt ID eller belopp' });
      return;
    }


  const conn = await pool.getConnection(); // Ta en anslutning för transaktion
  try {
    await conn.beginTransaction(); // Starta transaktion

    // Lås raden för auktionen så ingen annan kan lägga bud samtidigt
    const [auctionCheckRows] = await conn.query<RowDataPacket[] & {
      id: number;
      starting_price: number;
      status: string;
      end_time: Date;
    }[]>(
      'SELECT id, starting_price, status, end_time FROM auctions WHERE id = ? FOR UPDATE',
      [auctionId]
    );

    if (auctionCheckRows.length === 0) {
      await conn.rollback();
      res.status(404).json({ error: 'Auktion hittades inte' });
      return;
    }

    const auction = auctionCheckRows[0];
    if (auction.status !== 'active') {
      await conn.rollback();
      res.status(400).json({ error: 'Auktionen är inte aktiv' });
      return;
    }

    if (new Date(auction.end_time).getTime() <= Date.now()) {
      await conn.rollback();
      res.status(400).json({ error: 'Auktionen har avslutats' });
      return;
    }

    // Kontrollera att kunden finns
    const [customerRows] = await conn.query<RowDataPacket[] & { id: number }[]>(
      'SELECT id FROM customers WHERE id = ?',
      [customerId]
    );
    if (customerRows.length === 0) {
      await conn.rollback();
      res.status(404).json({ error: 'Kunden hittades inte' });
      return;
    }

    // Hämta högsta budet och beräkna minsta acceptabla bud
    const [maxBidRows] = await conn.query<RowDataPacket[] & { max_bid: number | null }[]>(
      'SELECT MAX(amount) AS max_bid FROM bids WHERE auction_id = ?',
      [auctionId]
    );
    const maxBid = Number(maxBidRows[0]?.max_bid ?? 0);
    const minAcceptableBid = maxBid > 0 ? maxBid : Number(auction.starting_price);

    if (amount <= minAcceptableBid) {
      await conn.rollback();
      res.status(400).json({ error: 'Budet måste vara högre än nuvarande pris', minAcceptableBid });
      return;
    }
    if (amount > minAcceptableBid * 10) {
      await conn.rollback();
      res.status(400).json({ error: 'Budet är orimligt högt', minAcceptableBid });
      return;
    }

    // Placera bud
    const [insertBidResult] = await conn.query<OkPacket>(
      'INSERT INTO bids (auction_id, customer_id, amount) VALUES (?, ?, ?)',
      [auctionId, customerId, amount]
    );
    const bidId = insertBidResult.insertId;

    // Lägg till transaktion
    await conn.query(
      'INSERT INTO transactions (auction_id, bid_id, amount, transaction_type, status) VALUES (?, ?, ?, ?, ?)',
      [auctionId, bidId, amount, 'bid_placed', 'completed']
    );

    // Commit transaktion – allt lyckades
    await conn.commit();

    // Skicka event via socket
    io.to(String(auctionId)).emit('bidUpdated', { auction_id: auctionId, customer_id: customerId, bid_id: bidId, amount });

    res.status(201).json({ message: 'Bud placerat', bid_id: bidId, auction_id: auctionId, customer_id: customerId, amount });

  } catch (err) {
    console.error(err);
    await conn.rollback(); // Återställ allt vid fel
    res.status(500).json({ error: 'Kunde inte placera bud' });
  } finally {
    conn.release(); // Viktigt: släpp alltid anslutningen tillbaka till poolen
  }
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
