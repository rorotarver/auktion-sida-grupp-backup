"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getAuctionById,
  getBidsByAuction,
  placeBid,
} from "../../services/apiService";
import { Auction } from "../../models/Auction";
import { Bid } from "../../models/Bid";

export default function AuctionDetail() {
  const params = useParams();
  const id = Number(params.id);

  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [amount, setAmount] = useState("");

  // Hämta auktion + bud
  useEffect(() => {
    const loadData = async () => {
      const auctionData = await getAuctionById(id);
      setAuction(auctionData);

      const bidsData = await getBidsByAuction(id);
      setBids(bidsData);
    };

    if (!isNaN(id)) {
      loadData();
    }
  }, [id]);

  // Lägg bud
  const handleBid = async () => {
    try {
      await placeBid(id, {
        customerId: 1,
        amount: Number(amount),
      });

      const updated = await getBidsByAuction(id);
      setBids(updated);

      setAmount("");
    } catch (err) {
      alert("Budet misslyckades");
    }
  };

  // Vi kan lägga till en global loader sen
  if (!auction) return <p>Laddar auktion...</p>;

  return (
    <div>
      <h1>{auction.title}</h1>

      {/* Visa högsta bud istället för alla bud */}
      <h2>Högsta bud:</h2>
      {bids.length > 0 ? (
        <p>
          {Number(
            bids.sort((a, b) => Number(b.amount) - Number(a.amount))[0].amount,
          ).toLocaleString("sv-SE")}{" "}
          kr
        </p>
      ) : (
        <p>Inga bud än</p>
      )}

      {/* Lägg bud */}
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Ditt bud"
      />
      <button onClick={handleBid}>Lägg bud</button>
    </div>
  );
}
