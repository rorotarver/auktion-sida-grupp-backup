"use client";
import Footer from "../common/Footer";
import { ShowAuctions } from "../components/ShowAuctions";
import NavBar from "../common/NavBar";

export default function Auctions() {
  // Hämta auktioner här
  return (
    <>
      <NavBar />

      <ShowAuctions />

      <Footer />
    </>
  )
}
