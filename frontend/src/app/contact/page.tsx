import Link from "next/link";
import Footer from "../common/Footer";
import NavBar from "../common/NavBar";
 
 
 
 export default function ContactPage() {
	return (
		<div
			className="landing-page"
		>
            <NavBar />
            <h2 className="text-center mb-3 mt-10">Har du frågor? Kontakta oss!</h2>
            <div className="flex flex-col items-center justify-center py-2 h-[350px]">
                <label className="mb-2" htmlFor="email">E-post</label>
				<input className="border border-gray-300 rounded-md p-2 w-[400px]" type="email" id="email" name="email" required />

                <label className="mb-2 mt-5" htmlFor="message">Meddelande</label>
				<textarea className="border border-gray-300 rounded-md p-2 w-[500px]" id="message" name="message" rows={5} required />

				<button type="submit" className="landing-btn-submit mt-3 border border-gray-300 rounded-md p-2">Skicka</button>
            </div>

			<Footer />
		</div>
	);
}

