import styles from "./Footer.module.css"
import { FaFacebookSquare, FaInstagramSquare, FaLinkedin } from "react-icons/fa"

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.grid}>
                <div className={styles.column}>
                    <h3>Företaget</h3>
                    <ul className={styles.linkList}>
                        <li><a href="#">Köp bil</a></li>
                        <li><a href="#">Sälj bil</a></li>
                        <li><a href="#">Hur vi testar</a></li>
                    </ul>
                </div>
                <div className={styles.column}>
                    <h3>Våra tjänster</h3>
                    <ul className={styles.linkList}>
                        <li><a href="#">Transportera bilen</a></li>
                        <li><a href="#">Hämtning av bil</a></li>
                        <li><a href="#">Bilförsäkring</a></li>
                    </ul>
                </div>
                <div className={styles.column}>
                    <h3>Sociala Medier</h3>
                    <ul className={styles.socialList}>
                        <li><FaFacebookSquare /> </li>
                        <li><FaInstagramSquare /> </li>
                        <li><FaLinkedin /> </li>
                    </ul>
                </div>
            </div>

            <div className={styles.logo}>
                <img src="/images/LoggaTonyBil.png" alt="Logga"
                    draggable={false}
                />
            </div>
        </footer>
    )
}

