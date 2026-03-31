"use client";

import { useEffect, useState } from "react";
import BannerImage from "../components/BannerImage";
import SectionInformation from "../components/SectionInfo";
import AuctionGrid from "../components/AuctionGrid";
import { Auction } from "../models/Auction";
import Footer from "../common/Footer";

export default function HomePage() {
  const [auctions, setAuctions] = useState<Auction[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auctions?limit=3`) // Alexander använder port 5000
      .then((res) => res.json())
      .then((data) => {
        setAuctions(Array.isArray(data) ? data : data.auctions ?? []);
      })
  }, []);



  return (
    <div style={{ minHeight: "100vh" }}>
      <BannerImage />

      <SectionInformation />

      <AuctionGrid auctions={auctions} />

      <Footer />
    </div>
  );
}
