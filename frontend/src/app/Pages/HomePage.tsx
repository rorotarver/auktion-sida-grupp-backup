import BannerImage from "../components/BannerImage";
import SectionInformation from "../components/SectionInfo";
import { Auction } from "../models/Auction";
import AuctionGrid from "../components/AuctionGrid";



export default function HomePage() {
    return (
        <div style={{ minHeight: "100vh" }}>
            <BannerImage />

            <SectionInformation />


        </div>
    );
}