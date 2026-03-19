"use client";

import { useContext } from "react";
import { AuctionContext } from "../contexts/AuctionContext";

export default function ShowAuctions() {
  const { auctions } = useContext(AuctionContext);

  /* const [auctions, setAuctions] = useState<Auction[]>([]);

  useEffect(() => {
    const loadAuctions = async () => {
      const auctions = await fetchAuctions();
      setAuctions(auctions);
      console.log(auctions);
    };
    loadAuctions();
  }, []); */

  // Hämta auktioner här
  // Rendera i return med map
  return (
    <ul>
      {auctions.map((a) => (
        <li key={a.id}>
          <span>{a.name}</span>
          <span className="text-right">{a.minprice} kr</span>
        </li>
      ))}
    </ul>
  );
}

// Glöm inte placera komponenten i page.tsx return
