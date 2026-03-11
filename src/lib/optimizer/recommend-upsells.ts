import { BookingRequest, DemandContext, TableCandidate } from './types';

export interface UpsellSuggestion {
    id: string;
    name: string;
    priceJpy: number;
    reasoning: string;
}

/**
 * Recommends upsells/packages intelligently based on the context of the booking.
 */
export function recommendUpsells(
    request: BookingRequest,
    table: TableCandidate,
    demand: DemandContext
): UpsellSuggestion[] {

    const suggestions: UpsellSuggestion[] = [];

    // Birthday / Celebration logic
    if (request.celebrationType?.toLowerCase() === 'birthday') {
        suggestions.push({
            id: 'pkg_bday_sparkler',
            name: "Signature Birthday Sparkler Presentation",
            priceJpy: 15000,
            reasoning: "Perfect for elevating a birthday celebration."
        });
    } else if (request.celebrationType?.toLowerCase() === 'anniversary') {
        suggestions.push({
            id: 'pkg_champagne_rose',
            name: "Rose & Vintage Champagne Welcome",
            priceJpy: 25000,
            reasoning: "An elegant touch for anniversary evenings."
        });
    }

    // VIP Logic
    if (table.isVip) {
        if (demand.isEventNight) {
            suggestions.push({
                id: 'pkg_dom_parade',
                name: "Dom Pérignon Luminous Parade",
                priceJpy: 120000,
                reasoning: "The ultimate statement for a high-energy event night."
            });
        } else {
            suggestions.push({
                id: 'pkg_reserve_tasting',
                name: "Reserve Spirits Tasting Board",
                priceJpy: 30000,
                reasoning: "A curated exploration of rare spirits for your private table."
            });
        }
    }

    // Standard Logic
    if (!table.isVip) {
        if (request.partySize >= 4) {
            suggestions.push({
                id: 'pkg_bottle_service_intro',
                name: "Standard Bottle Service",
                priceJpy: 35000,
                reasoning: "A seamless way to enjoy service without waiting at the bar for a group of 4+."
            });
        }
    }

    return suggestions;
}
