import styles from "./AuctionGrid.module.css";
import AuctionCard from "./AuctionCard";
import { Auction } from "../models/Auction";

interface Props {
    auctions: Auction[];
    limit?: number;
}

export default function AuctionGrid({ auctions, limit }: Props) {
    const displayed = limit ? auctions.slice(0, limit) : auctions;

    return (
        <div className={styles.section}>
            <h2 className={styles.title}>Aktuella auktioner</h2>
            <div className={styles.grid}>

            </div>
        </div>
    )
}