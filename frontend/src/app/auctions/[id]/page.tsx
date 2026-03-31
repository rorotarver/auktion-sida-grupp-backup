"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getAuctionById, getBidsByAuction } from "../../services/apiService";
import { Auction } from "../../models/Auction";
import { Bid } from "../../models/Bid";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import styles from "./auctionDetail.module.css"
import Footer from "@/app/common/Footer";
import NavBar from "@/app/common/NavBar";

let socket: Socket;

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AuctionDetail() {
  const params = useParams();
  const id = Number(params.id);

  const [auction, setAuction] = useState<Auction | null>(null);
  const [highestBid, setHighestBid] = useState<Bid | null>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (isNaN(id)) return;

    // Initiera socket
    socket = io("http://localhost:5000", { query: { roomName: id } });

    socket.on("connect", () => console.log("Socket connected:", socket.id));

    // När ett nytt bud kommer
    socket.on("bidUpdated", (bid: Bid) => {
      setHighestBid((prev) =>
        !prev || Number(bid.amount) > Number(prev.amount) ? bid : prev,
      );
    });

    socket.on("bidRefused", (err: { error: string }) => {
      console.error("Bud nekades:", err);
      alert(err.error);
    });

    // Hämta initial data
    const loadData = async () => {
      const auctionData = await getAuctionById(id);
      console.log("image_url:", auctionData?.image_url);
      console.log(auctionData);
      setAuction(auctionData);

      const bidsData = await getBidsByAuction(id);
      if (bidsData.length > 0) {
        // Hitta högsta budet initialt
        const maxBid = bidsData.reduce(
          (max, b) => (Number(b.amount) > Number(max.amount) ? b : max),
          bidsData[0],
        );
        setHighestBid(maxBid);
      }
    };

    loadData();

    return () => {
      socket.disconnect();
      console.log("Socket disconnected");
    };
  }, [id]);

  const handleBid = () => {
    if (!socket) return;

    socket.emit("placeBid", {
      auctionId: id,
      amount: Number(amount),
    });

    setAmount("");
  };

  if (!auction) return <p>Laddar auktion...</p>;

  return (


    <div>
      <NavBar />
      <div className={styles.container}>
        <img
          src={auction.image_url || "/images/placeholder.jpg"}
          alt={auction.title}
          className={styles.image}
        />
        <div className={styles.info}>
          <h1 className={styles.title}>{auction.title}</h1>
          <p className={styles.description}>{auction.description}</p>
          <p className={styles.price}>Utropspris: {formatPrice(auction.starting_price)}</p>
          <p className={styles.status}>Status: {auction.status}</p>
          <p className={styles.time}>Start: {auction.start_time}</p>
          <p className={styles.time}>Slut: {auction.end_time}</p>
        </div>

        <div className={styles.bidSection}>
          <h2>Högsta bud</h2>
          {highestBid ? (
            <p>{Number(highestBid.amount).toLocaleString("sv-SE")} kr</p>
          ) : (
            <p>Inga bud än</p>
          )}

          {highestBid && <p>{highestBid.customer_name} har det högsta budet!</p>}

          <input type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Ditt bud" className={styles.input}
          />
          <button onClick={handleBid} className={styles.button}>Lägg ditt bud</button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
