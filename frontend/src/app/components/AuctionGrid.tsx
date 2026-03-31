import styles from "../styles/AuctionGrid.module.css";
import AuctionCard from "./AuctionCard";
import { Auction } from "../models/Auction";
import Link from "next/link";

interface AuctionGridProps {
    auctions: Auction[];
}

export default function AuctionGrid({ auctions }: AuctionGridProps) {
    return (
        <div className={styles.section}>
            <div className={styles.header}>
                <h2 className={styles.title}>Aktuella auktioner</h2>
                <Link href="/auctions" className={styles.button}>
                    Se alla bilar</Link>
            </div>
            <div className={styles.grid}>
                {auctions.map((auction) => (
                    <AuctionCard key={auction.id} auction={auction} />
                ))}
            </div>
        </div>
    )
}

