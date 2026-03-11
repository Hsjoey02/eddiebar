export default function TermsPage() {
    return (
        <div className="bg-zinc-950 min-h-screen pt-32 pb-24 px-6 w-full">
            <div className="max-w-3xl mx-auto space-y-8">
                <h1 className="text-4xl font-serif text-primary pb-8 border-b border-white/10">Terms & Conditions</h1>
                <div className="space-y-6 text-zinc-400 font-light leading-relaxed text-sm">
                    <p>Last Updated: {new Date().toLocaleDateString()}</p>
                    <h3 className="text-lg text-zinc-200 mt-8 mb-4">1. Reservations</h3>
                    <p>Reservations are subject to availability and management approval. A deposit may be required to secure VIP tables. Minimum spends apply to all VIP and private bookings.</p>
                    <h3 className="text-lg text-zinc-200 mt-8 mb-4">2. Cancellations</h3>
                    <p>Cancellations must be made at least 24 hours in advance. Late cancellations or no-shows will incur a fee equivalent to 50% of the minimum spend.</p>
                    <h3 className="text-lg text-zinc-200 mt-8 mb-4">3. Right of Admission</h3>
                    <p>Eddie Bar reserves the right to refuse admission to any person violating our dress code, age policy, or behavioral standards.</p>
                </div>
            </div>
        </div>
    );
}
