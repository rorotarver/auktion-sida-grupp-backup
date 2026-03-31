import Link from "next/link"
import styles from "./NavBar.module.css"
import React from "react"

export default function NavBar() {
    return (
        <header className={styles.navbar}>
            <div className={styles.logo}>
                <img src="/images/LoggaTonyBil.png" alt="Logga" draggable={false} />
            </div>

            <nav className={styles.links}>
                <Link href="/" className={styles.link}>Startsida</Link>
                <Link href="/contact" className={styles.link}>Kontakta oss</Link>
            </nav>
        </header>
    );
};


