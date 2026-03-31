import styles from "../styles/AuctionCard.module.css";
import Link from "next/link";
import type { AuctionCardProps } from "../models/auction.types";

function formatPrice(amount: number): string {
    return new Intl.NumberFormat("sv-SE", {
        style: "currency",
        currency: "SEK",
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function AuctionCard({ auction }: AuctionCardProps) {
    return (
        <Link href={`/auctions/${auction.id}`} className={styles.cardLink}>

            <div className={styles.card}>

                <div className={styles.imageWrapper}>
                    <img
                        src={auction.image_url || "/images/CarView.png"}
                        alt={auction.title}
                        className={styles.image}
                    />
                </div>

                <div className={styles.body}>

                    <h2 className={styles.title}>{auction.title}</h2>
                    <p className={styles.price}>{formatPrice(auction.starting_price)}</p>
                </div>
            </div>
        </Link>
    );
};

