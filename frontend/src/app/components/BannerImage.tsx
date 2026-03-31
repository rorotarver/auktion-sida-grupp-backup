import styles from "../styles/BannerImage.module.css"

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
                <h1>Välkommen till Top Car</h1>
                <h2>Vi har moderna bilar för ditt behov</h2>
                <button>Bilar</button>
                <button>Kontakta oss</button>
            </div>
        </div>
    )
}