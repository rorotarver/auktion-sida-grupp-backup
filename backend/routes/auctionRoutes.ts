import { RowDataPacket } from 'mysql2';
import { dbQuery } from '../data/mysql';
import { placeBid } from '../services/bidService';
import { app } from '../server';
import { io } from '../server';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth';

interface BidRequestBody {
  amount: number;
}

app.get('/api/auctions', async (req, res) => {
  try {
    type AuctionRow = RowDataPacket & {
      id: number;
      car_id: number;
      title: string;
      starting_price: number;
      status: string;
      end_time: string;       // ny rad 
      image_url: string | null;
    };

    const limit = req.query.limit ? Number(req.query.limit) : null; // Ny rad för ge 3 st cards på startsidan
    /* La till ny rad a.end_time i rows, så end_time inte syns. */
    const rows = await dbQuery<AuctionRow>
      (`
      Select
      a.id, a.car_id,
      a.title, a.starting_price,
      a.status, a.end_time, 
      c.image_url
      FROM auctions a
      JOIN cars c ON c.id = a.car_id
      ${limit ? `LIMIT ${limit}` : ''}
      `);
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
      description: string;
      starting_price: number;
      reserve_price: number;
      current_price: number;
      status: string;
      end_time: Date;
    };

    const rows = await dbQuery<AuctionRow>(`
      SELECT 
        a.id,
        a.title,
        a.description,
        a.starting_price,
        a.reserve_price,
        a.status,
        a.end_time,
        COALESCE(MAX(b.amount), a.starting_price) AS current_price
      FROM auctions a
      LEFT JOIN bids b ON b.auction_id = a.id
      WHERE a.id = ?
      GROUP BY a.id, a.title, a.description, a.starting_price, a.reserve_price, a.status, a.end_time
      `, [id]);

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

app.get('/api/customers', async (req, res) => {
  try {
    type CustomerRow = RowDataPacket & {
      id: number;
      first_name: string;
      last_name: string;
      email: string;
    };

    const rows = await dbQuery<CustomerRow>('SELECT id, first_name, last_name, email FROM customers ORDER BY first_name ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kunde inte hämta kunder' });
  }
});

app.post('/api/auctions/:id/bids', requireAuth, async (req: AuthenticatedRequest, res) => {
  const auctionId = Number(req.params.id);
  const customerId = req.user?.id;
  const amount = Number((req.body as BidRequestBody).amount);

  if (Number.isNaN(auctionId) || Number.isNaN(customerId) || Number.isNaN(amount)) {
    res.status(400).json({ error: 'Ogiltigt ID eller belopp' });
    return;
  }


  try {
    if (!customerId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const result = await placeBid(auctionId, customerId, amount);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error, minAcceptableBid: result.minAcceptableBid });
      return;
    }

    io.to(String(auctionId)).emit('bidUpdated', result.data);
    res.status(201).json({ message: 'Bud placerat', ...result.data });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kunde inte placera bud' });
  }
});