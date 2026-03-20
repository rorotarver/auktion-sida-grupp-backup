import { pool }from '../data/mysql';
import { RowDataPacket, OkPacket } from 'mysql2';

export type PlaceBidResult =
  | {
      ok: true;
      data: {
        bid_id: number;
        auction_id: number;
        customer_id: number;
        customer_name: string;
        amount: number;
        created_at: string;
      };
    }
  | {
      ok: false;
      status: number;
      error: string;
      minAcceptableBid?: number;
    };

export async function placeBid(
  auctionId: number,
  customerId: number,
  amount: number
): Promise<PlaceBidResult> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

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
      return { ok: false, status: 404, error: 'Auktion hittades inte' };
    }

    const auction = auctionCheckRows[0];
    if (auction.status !== 'active') {
      await conn.rollback();
      return { ok: false, status: 400, error: 'Auktionen är inte aktiv' };
    }

    if (new Date(auction.end_time).getTime() <= Date.now()) {
      await conn.rollback();
      return { ok: false, status: 400, error: 'Auktionen har avslutats' };
    }

    const [customerRows] = await conn.query<RowDataPacket[] & { id: number; first_name: string; last_name: string }[]>(
      'SELECT id, first_name, last_name FROM customers WHERE id = ?',
      [customerId]
    );
    if (customerRows.length === 0) {
      await conn.rollback();
      return { ok: false, status: 404, error: 'Kunden hittades inte' };
    }

    const [maxBidRows] = await conn.query<RowDataPacket[] & { max_bid: number | null }[]>(
      'SELECT MAX(amount) AS max_bid FROM bids WHERE auction_id = ?',
      [auctionId]
    );
    const maxBid = Number(maxBidRows[0]?.max_bid ?? 0);
    const minAcceptableBid = maxBid > 0 ? maxBid : Number(auction.starting_price);

    if (amount <= minAcceptableBid) {
      await conn.rollback();
      return {
        ok: false,
        status: 400,
        error: 'Budet måste vara högre än nuvarande pris',
        minAcceptableBid,
      };
    }
    if (amount > minAcceptableBid * 10) {
      await conn.rollback();
      return { ok: false, status: 400, error: 'Budet är orimligt högt', minAcceptableBid };
    }

    const [insertBidResult] = await conn.query<OkPacket>(
      'INSERT INTO bids (auction_id, customer_id, amount) VALUES (?, ?, ?)',
      [auctionId, customerId, amount]
    );
    const bidId = insertBidResult.insertId;

    await conn.query(
      'INSERT INTO transactions (auction_id, bid_id, amount, transaction_type, status) VALUES (?, ?, ?, ?, ?)',
      [auctionId, bidId, amount, 'bid_placed', 'completed']
    );

    await conn.commit();

    const now = new Date().toISOString();

    return {
      ok: true,
      data: {
        bid_id: bidId,
        auction_id: auctionId,
        customer_id: customerId,
        customer_name: `${customerRows[0].first_name} ${customerRows[0].last_name}`,
        amount,
        created_at: now,
      },
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}