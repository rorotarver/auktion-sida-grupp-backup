import styles from "../styles/BannerImage.module.css";
import Link from "next/link";

export default function BannerImage() {
    return (
        <div style={{
            backgroundImage: "url('/images/CarView.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            width: "100%",
            height: "450px",
            position: "relative"
        }}>

            <div className={styles.content}>
                <h1>Välkommen till Tonys bilar</h1>
                <h2>Vi har moderna bilar för ditt behov</h2>
                <Link href="/auctions" className={styles.button}>Bilar</Link>
                <Link href="/contact" className={styles.button}>Kontakta oss</Link>
            </div>
        </div>
    );
}