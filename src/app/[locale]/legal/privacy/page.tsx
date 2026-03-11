export default function PrivacyPage() {
    return (
        <div className="bg-zinc-950 min-h-screen pt-32 pb-24 px-6 w-full">
            <div className="max-w-3xl mx-auto space-y-8">
                <h1 className="text-4xl font-serif text-primary pb-8 border-b border-white/10">Privacy Policy</h1>
                <div className="space-y-6 text-zinc-400 font-light leading-relaxed text-sm">
                    <p>Last Updated: {new Date().toLocaleDateString()}</p>
                    <h3 className="text-lg text-zinc-200 mt-8 mb-4">1. Information We Collect</h3>
                    <p>We collect information you provide directly to us when you make a reservation, including your name, email address, phone number, and special requests.</p>
                    <h3 className="text-lg text-zinc-200 mt-8 mb-4">2. How We Use Information</h3>
                    <p>We use the information to manage your reservations, provide customized hospitality services, and communicate with you regarding your bookings.</p>
                    <h3 className="text-lg text-zinc-200 mt-8 mb-4">3. Data Security</h3>
                    <p>We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access.</p>
                </div>
            </div>
        </div>
    );
}
