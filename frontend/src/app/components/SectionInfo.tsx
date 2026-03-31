import styles from "../styles/SectionInfo.module.css"


export default function SectionInformation() {
    return (
        <>
            <div className={styles.container}>
                <div className={styles.title}>Våra varumärken</div>

                <div className={styles.brandRow}>
                    <div className={styles.brand}>
                        <img src="/images/VolvoBlack.png" alt="Volvo" />
                    </div>
                    <div className={styles.brand}>
                        <img src="/images/AudiBlack.png" alt="Audi" />
                    </div>
                    <div className={styles.brand}>
                        <img src="/images/TeslaBlack.png" alt="Tesla" />
                    </div>
                    <div className={styles.brand}>
                        <img src="/images/NissanBlack.png" alt="Nissan" />
                    </div>
                </div>
            </div>

            <div className={styles.infoWrapper}>
                <h2 className={styles.infoTitle}>Information om ditt köp</h2>
                <div className={styles.infoRow}>

                    <div className={styles.infoCard}>
                        <div className={styles.infoCardImage}>
                            <img src="/images/informationD3.png" alt="Leverans av bilar" />
                        </div>
                        <div className={styles.infoCardContent}>
                            <h3>Leverans</h3>
                            <p>Hur levererar vi bilar</p>
                        </div>
                    </div>
                    <div className={styles.infoCard}>
                        <div className={styles.infoCardImage}>
                            <img src="/images/informationD2.png" alt="Val av bil" />
                        </div>
                        <div className={styles.infoCardContent}>
                            <h3>Hitta rätt bil</h3>
                            <p>Pröva vår bil guide</p>
                        </div>
                    </div>

                    <div className={styles.infoCard}>
                        <div className={styles.infoCardImage}>
                            <img src="/images/informationD.png" alt="Vad är din bil värd" />
                        </div>
                        <div className={styles.infoCardContent}>
                            <h3>Vad är din bil värd?</h3>
                            <p>Gör en värdering online</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
