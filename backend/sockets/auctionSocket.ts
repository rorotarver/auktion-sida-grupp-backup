/*
  SOCKET CONTRACT — läs detta innan du jobbar i room.ts
  
  ANSLUTNING:
    const socket = io('http://localhost:3000', { query: { roomName: auctionId } });
    Klienten joinar automatiskt rätt rum vid connect.

  CLIENT → SERVER:
    socket.emit('placeBid', { customerId: number, amount: number })
    (auctionId hämtas automatiskt från roomName i query)

  SERVER → CLIENT (bara till dig):
    socket.on('bidRefused', { error: string, minAcceptableBid?: number })

  SERVER → ALLA I RUMMET:
    socket.on('bidUpdated', {
      bid_id: number,
      auction_id: number,
      customer_id: number,
      customer_name: string,
      amount: number,
      created_at: string
    })
*/


import { Socket } from 'socket.io';
import { io } from '../server';
import { placeBid } from '../services/bidService';


interface PlaceBidPayload {
  auctionId?: number;
  customerId: number;
  amount: number;
}

function getAuctionIdFromSocket(socket: Socket): number | null {
  const rawRoomName = socket.handshake.query.roomName;
  const roomName = Array.isArray(rawRoomName) ? rawRoomName[0] : rawRoomName;
  if (typeof roomName !== 'string') {
    return null;
  }

  const auctionId = Number(roomName);
  return Number.isFinite(auctionId) ? auctionId : null;
}


io.on('connection', (socket: Socket) => {
  console.log('A user connected:', socket.id);

  const auctionId = getAuctionIdFromSocket(socket);
  if (auctionId !== null) {
    socket.join(String(auctionId));
  }

  socket.on('placeBid', async (payload: PlaceBidPayload) => {
    const roomAuctionId = getAuctionIdFromSocket(socket);
    const requestAuctionId = Number(payload.auctionId ?? roomAuctionId);
    const customerId = Number(payload.customerId);
    const amount = Number(payload.amount);

    if (!Number.isFinite(requestAuctionId) || !Number.isFinite(customerId) || !Number.isFinite(amount)) {
      socket.emit('bidRefused', { error: 'Ogiltigt ID eller belopp' });
      return;
    }

    if (roomAuctionId !== null && roomAuctionId !== requestAuctionId) {
      socket.emit('bidRefused', { error: 'Socket är ansluten till fel room för denna auktion' });
      return;
    }

    try {
      const result = await placeBid(requestAuctionId, customerId, amount);
      if (!result.ok) {
        socket.emit('bidRefused', {
          error: result.error,
          minAcceptableBid: result.minAcceptableBid,
        });
        return;
      }

      io.to(String(requestAuctionId)).emit('bidUpdated', result.data);
    } catch (err) {
      console.error(err);
      socket.emit('bidRefused', { error: 'Kunde inte placera bud' });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.id);
  });
});