"use client";

import { useEffect, useState } from "react";
import { Auction } from "../models/auction.types";
import { fetchAuctions } from "../services/apiService";
import AuctionCardList from "./AuctionCardList";
import styles from "../styles/AuctionGrid.module.css";

export const ShowAuctions = () => {
  const [auctions, setAuctions] = useState<Auction[]>([]);

  useEffect(() => {
    const loadAuctions = async () => {
      const auctions = await fetchAuctions();

      console.log(auctions);
      setAuctions(auctions);
    };
    loadAuctions();
  }, []);


  return (
    <section className={styles.grid}>
      {auctions.map((auction) => (
        <AuctionCardList key={auction.id} auction={auction} />
      ))}
    </section>
  );
};


