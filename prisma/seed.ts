import { prisma } from '../src/lib/prisma';

async function main() {
    console.log('Seeding Business Settings & Pricing Reality...');

    // 1. Ensure Business and Karaoke settings explicitly separate Shisha and Karaoke costs
    let bs = await prisma.businessSettings.findFirst();
    if (!bs) {
        bs = await prisma.businessSettings.create({
            data: {
                siteName: "Eddie Bar",
                tagline: "Roppongi's Intimate Late-Night Lounge",
                hasShisha: true,
                shishaPublicPricing: "Standard Shisha starting at ¥3,000. Premium Flavors ¥4,000.",
                description: "Eddie Bar is a cozy, premium lounge offering a curated selection of spirits, private sofa seating, and a state-of-the-art karaoke system.",
                address: "Roppongi, Minato-ku, Tokyo"
            }
        });
    } else {
        await prisma.businessSettings.update({
            where: { id: bs.id },
            data: {
                hasShisha: true,
                shishaPublicPricing: "Standard Shisha starting at ¥3,000. Premium Flavors ¥4,000.",
                tagline: "Roppongi's Intimate Late-Night Lounge",
            }
        });
    }

    let ks = await prisma.karaokeSettings.findFirst();

    let hs = await prisma.homepageSettings.findFirst();
    if (!hs) {
        await prisma.homepageSettings.create({
            data: {
                heroHeadline: "An Exclusive Haven",
                heroSubheadline: "Bespoke Cocktails • Premium Shisha • Karaoke",
            }
        });
    } else {
        await prisma.homepageSettings.update({
            where: { id: hs.id },
            data: {
                heroHeadline: "An Exclusive Haven",
                heroSubheadline: "Bespoke Cocktails • Premium Shisha • Karaoke",
            }
        });
    }
    if (!ks) {
        await prisma.karaokeSettings.create({
            data: {
                businessSettingsId: bs.id,
                karaokeEnabled: true,
                pricingVisible: true,
                introHeadline: "Premium Karaoke & Entertainment",
                introBody: "State-of-the-art sound systems available across our lounges.",
                songPriceWeekday: 1000,
                songPriceWeekend: 1500,
                accessPriceWeekday: 2000,
                accessPriceWeekend: 3000,
                groupOfferEnabled: true,
                groupOfferText: "Free Singing Access with any Premium Bottle Purchase.",
                internalMonthlyCost: 150000, // Explicitly back-office only
                internalNotes: "DAM system lease runs through 2027.",
                targetGuestsPerMonth: 50,
                breakEvenPerGuest: 3000,
            }
        });
    }

    console.log('Skipping legacy table seeding (VIP tables removed)...');

    console.log('Seeding Actual Menu Categories...');
    await prisma.menuItem.deleteMany();
    await prisma.menuCategory.deleteMany();

    const categories = [
        'Champagne', 'Whisky', 'Red Wine', 'White Wine', 'Shooters',
        'All Beers', 'Soft Drinks', 'Shochu', 'Gin Base Cocktails',
        'Vodka Base Cocktails', 'Tequila Base Cocktails', 'Brandy Base Cocktails',
        'Whisky Base Cocktails', 'Rum Base Cocktails', 'Liqueur Base Cocktails',
        'Rum & Gin', 'Cognac & Brandy', 'Vodka', 'Tequila'
    ];

    const categoryMap: Record<string, string> = {};

    for (let i = 0; i < categories.length; i++) {
        const catName = categories[i];
        const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const cat = await prisma.menuCategory.create({
            data: { name: catName, slug, sortOrder: i + 1, isActive: true }
        });
        categoryMap[catName] = cat.id;
    }

    console.log('Seeding Menu Items (with flag for manual confirmation)...');

    await prisma.menuItem.createMany({
        data: [
            // Champagne
            { categoryId: categoryMap['Champagne'], name: 'Moet & Chandon brut imperial', price: 30000, sortOrder: 1 },
            { categoryId: categoryMap['Champagne'], name: 'Moet & Chandon Rose imperial', price: 45000, sortOrder: 2 },
            { categoryId: categoryMap['Champagne'], name: 'Veuve Clicquot yellow Label', price: 30000, sortOrder: 3 },
            { categoryId: categoryMap['Champagne'], name: 'Veuve Clicquot Rose Label', price: 45000, sortOrder: 4 },
            { categoryId: categoryMap['Champagne'], name: 'Krug grande cuvee', price: 50000, sortOrder: 5 },
            { categoryId: categoryMap['Champagne'], name: 'Krug grande cuvee Rose', price: 90000, sortOrder: 6 },
            { categoryId: categoryMap['Champagne'], name: 'Dom Perignon', price: 60000, sortOrder: 7 },
            { categoryId: categoryMap['Champagne'], name: 'Dom Perignon Rose', price: 80000, sortOrder: 8 },
            { categoryId: categoryMap['Champagne'], name: 'Cristal', price: 100000, sortOrder: 9 },

            // Red Wine
            { categoryId: categoryMap['Red Wine'], name: 'Opus One', price: 100000, sortOrder: 1 },
            { categoryId: categoryMap['Red Wine'], name: 'Carlo Rossi america', price: 20000, sortOrder: 2 },
            { categoryId: categoryMap['Red Wine'], name: 'Santa Carolina chilie', price: 20000, sortOrder: 3 },
            { categoryId: categoryMap['Red Wine'], name: 'Cabernet sauvignon', price: 0, needsConfirmation: true, isAvailable: false, sortOrder: 4 },
            { categoryId: categoryMap['Red Wine'], name: 'Chateaux SerrieMejean france', price: 20000, sortOrder: 5 },
            { categoryId: categoryMap['Red Wine'], name: 'Leonardo italy', price: 20000, sortOrder: 6 },
            { categoryId: categoryMap['Red Wine'], name: 'Wine Rose chilie', price: 20000, sortOrder: 7 },
            { categoryId: categoryMap['Red Wine'], name: 'Maipo chilie', price: 0, needsConfirmation: true, isAvailable: false, sortOrder: 8 },

            // White Wine
            { categoryId: categoryMap['White Wine'], name: 'Cloudy bay new zealand', price: 80000, sortOrder: 1 },
            { categoryId: categoryMap['White Wine'], name: 'B % G france', price: 20000, sortOrder: 2 },
            { categoryId: categoryMap['White Wine'], name: 'Bolla italy', price: 20000, sortOrder: 3 },

            // Whisky (Bottles)
            { categoryId: categoryMap['Whisky'], name: 'Ezula Blucks Wisky', price: 30000, sortOrder: 1 },
            { categoryId: categoryMap['Whisky'], name: 'Rough Loig 10years', price: 30000, sortOrder: 2 },
            { categoryId: categoryMap['Whisky'], name: 'Branton', price: 30000, sortOrder: 3 },
            { categoryId: categoryMap['Whisky'], name: 'Hibiki 17years', price: 25000, sortOrder: 4 },
            { categoryId: categoryMap['Whisky'], name: 'Yamazaki Wisky 12 Years', price: 25000, sortOrder: 5 },
            { categoryId: categoryMap['Whisky'], name: 'Makkaran 12Years', price: 20000, sortOrder: 6 },
            { categoryId: categoryMap['Whisky'], name: 'Four Roses Black', price: 20000, sortOrder: 7 },
            { categoryId: categoryMap['Whisky'], name: 'Wild Turkey 8 Years', price: 25000, sortOrder: 8 },
            { categoryId: categoryMap['Whisky'], name: 'Marker&s Mark', price: 25000, sortOrder: 9 },
            { categoryId: categoryMap['Whisky'], name: 'Gren Morenge 12Years', price: 15000, sortOrder: 10 },
            { categoryId: categoryMap['Whisky'], name: 'Gren Libetto 12Years', price: 15000, sortOrder: 11 },
            { categoryId: categoryMap['Whisky'], name: 'Shiervus 12years', price: 15000, sortOrder: 12 },
            { categoryId: categoryMap['Whisky'], name: 'Jameson Irish Wiskey', price: 0, needsConfirmation: true, isAvailable: false, sortOrder: 13 },
            { categoryId: categoryMap['Whisky'], name: 'Canadian Club', price: 25000, sortOrder: 14 },
            { categoryId: categoryMap['Whisky'], name: 'Scotch Whisky', price: 25000, sortOrder: 15 },
            { categoryId: categoryMap['Whisky'], name: 'johnnie walker black label', price: 30000, sortOrder: 16 },
            { categoryId: categoryMap['Whisky'], name: 'Chivas regal 12years', price: 10000, sortOrder: 17 },
            { categoryId: categoryMap['Whisky'], name: 'Old parr 12 years', price: 25000, sortOrder: 18 },
            { categoryId: categoryMap['Whisky'], name: 'Ballantine s', price: 35000, sortOrder: 19 },
            { categoryId: categoryMap['Whisky'], name: 'I.W.Harper 12 years', price: 15000, sortOrder: 20 },
            { categoryId: categoryMap['Whisky'], name: 'johnnie walker blue label', price: 15000, sortOrder: 21 },
            { categoryId: categoryMap['Whisky'], name: 'Ray Jack Wiskey', price: 15000, sortOrder: 22 },
            { categoryId: categoryMap['Whisky'], name: 'Bourbon & Canadian Whisky', price: 15000, sortOrder: 23 },
            { categoryId: categoryMap['Whisky'], name: 'I.W.Harper Gold Medal', price: 15000, sortOrder: 24 },
            { categoryId: categoryMap['Whisky'], name: 'Crown Royal', price: 20000, sortOrder: 25 },
            { categoryId: categoryMap['Whisky'], name: 'Jack Daniel s', price: 30000, sortOrder: 26 },
            { categoryId: categoryMap['Whisky'], name: 'Old Grand', price: 0, needsConfirmation: true, isAvailable: false, sortOrder: 27 },
            { categoryId: categoryMap['Whisky'], name: 'Maker s Mark', price: 0, needsConfirmation: true, isAvailable: false, sortOrder: 28 },

            // Rum & Gin
            { categoryId: categoryMap['Rum & Gin'], name: 'Bacardi', price: 15000, sortOrder: 1 },
            { categoryId: categoryMap['Rum & Gin'], name: 'Tanqueray', price: 15000, sortOrder: 2 },
            { categoryId: categoryMap['Rum & Gin'], name: 'Bombay Sapphire', price: 15000, sortOrder: 3 },

            // Cognac & Brandy
            { categoryId: categoryMap['Cognac & Brandy'], name: 'Hennessy V.S.O.P', price: 20000, sortOrder: 1 },
            { categoryId: categoryMap['Cognac & Brandy'], name: 'Camus V.S.O.P', price: 25000, sortOrder: 2 },
            { categoryId: categoryMap['Cognac & Brandy'], name: 'Hennessy X.O', price: 30000, sortOrder: 3 },
            { categoryId: categoryMap['Cognac & Brandy'], name: 'Martell Cordon Blue', price: 35000, sortOrder: 4 },

            // Vodka
            { categoryId: categoryMap['Vodka'], name: 'Smirnoff', price: 15000, sortOrder: 1 },
            { categoryId: categoryMap['Vodka'], name: 'Absolut', price: 15000, sortOrder: 2 },
            { categoryId: categoryMap['Vodka'], name: 'Belvedere', price: 20000, sortOrder: 3 },
            { categoryId: categoryMap['Vodka'], name: 'Grey Goose', price: 35000, sortOrder: 4 },

            // Tequila
            { categoryId: categoryMap['Tequila'], name: 'patron', price: 50000, sortOrder: 1 },
            { categoryId: categoryMap['Tequila'], name: 'cuervo gold', price: 20000, sortOrder: 2 },
            { categoryId: categoryMap['Tequila'], name: 'Jägermeister', price: 20000, needsConfirmation: true, sortOrder: 3 },

            // All Beers
            { categoryId: categoryMap['All Beers'], name: 'Skys blue', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['All Beers'], name: 'Zima', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['All Beers'], name: 'Corona', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['All Beers'], name: 'Budweiser', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['All Beers'], name: 'Negra Modelo', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['All Beers'], name: 'Kronenbourg', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['All Beers'], name: 'Guinness', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['All Beers'], name: 'Carlsberg', price: 1000, sortOrder: 8 },
            { categoryId: categoryMap['All Beers'], name: 'Asahi', price: 1000, sortOrder: 9 },

            // Shooters
            { categoryId: categoryMap['Shooters'], name: 'Racing Bull', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Shooters'], name: 'B-52', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Shooters'], name: 'Lemon Drop', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Shooters'], name: 'Blow Job', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Shooters'], name: 'Slippery Nipple', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Shooters'], name: 'Kamikaze', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Shooters'], name: 'Jägermeister', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['Shooters'], name: 'Sambuca', price: 1000, sortOrder: 8 },
            { categoryId: categoryMap['Shooters'], name: 'Tequila Sauza', price: 1000, sortOrder: 9 },
            { categoryId: categoryMap['Shooters'], name: 'Tequila Cuervo Gold', price: 1000, sortOrder: 10 },
            { categoryId: categoryMap['Shooters'], name: 'Jäger Bomb', price: 1000, sortOrder: 11 },
            { categoryId: categoryMap['Shooters'], name: 'Vodka Red Bull', price: 1000, sortOrder: 12 },

            // Shochu
            { categoryId: categoryMap['Shochu'], name: 'Acerola sour', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Shochu'], name: 'Grapefruit sour', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Shochu'], name: 'Lemon sour', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Shochu'], name: 'Peach sour', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Shochu'], name: 'Grape sour', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Shochu'], name: 'Okinawa Shekwasha sour', price: 1000, sortOrder: 6 },

            // Soft Drinks
            { categoryId: categoryMap['Soft Drinks'], name: 'Grapefruit Juice', price: 500, sortOrder: 1 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Pineapple Juice', price: 500, sortOrder: 2 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Orange Juice', price: 500, sortOrder: 3 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Cranberry Juice', price: 500, sortOrder: 4 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Tomato Juice', price: 500, sortOrder: 5 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Club Soda', price: 500, sortOrder: 6 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Ginger Ale', price: 500, sortOrder: 7 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Tonic Water', price: 500, sortOrder: 8 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Coca-Cola', price: 500, sortOrder: 9 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Mineral Water', price: 500, sortOrder: 10 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Perrier', price: 800, sortOrder: 11 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Red Bull', price: 800, sortOrder: 12 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Chinderella -Non Alchool', price: 800, sortOrder: 13 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Sharry Temple -Non Alchool', price: 800, sortOrder: 14 },
            { categoryId: categoryMap['Soft Drinks'], name: 'TEA', price: 0, needsConfirmation: true, isAvailable: false, sortOrder: 15 },
            { categoryId: categoryMap['Soft Drinks'], name: 'Jason Winters Tea', price: 800, sortOrder: 16 },

            // Gin Base Cocktails
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Gin Tonic', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Gin Lime', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Gin Tonic Swer', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Slow Gin Fiz', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Bifita Mint Gin Tonic', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Bifita Citrus Gin Tonic', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Gin Buck', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Gimlet', price: 1000, sortOrder: 8 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Martini', price: 1000, sortOrder: 9 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'White Lady', price: 1000, sortOrder: 10 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Orange Blossom', price: 1000, sortOrder: 11 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Bellini', price: 1000, sortOrder: 12 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'God Father', price: 1000, sortOrder: 13 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Jack Rose', price: 1000, sortOrder: 14 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Side Car', price: 1000, sortOrder: 15 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Singapore Sling', price: 1000, sortOrder: 16 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Kahlua Milk', price: 1000, sortOrder: 17 },
            { categoryId: categoryMap['Gin Base Cocktails'], name: 'Black Russian', price: 1000, sortOrder: 18 },

            // Vodka Base Cocktails
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Moscow Mule', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Vodka Tonic', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Screwdriver', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Bull Dog', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Salty Dog', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Brady Mery', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'Sex On The Beach', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['Vodka Base Cocktails'], name: 'KAMIKAZE', price: 1000, sortOrder: 8 },

            // Tequila Base Cocktails
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Margarita', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Blue Margarita', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Tequila sunrise', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Matador', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'MexiCola', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Techonic', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Shot Gun', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Red Eye', price: 1000, sortOrder: 8 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Kir', price: 1000, sortOrder: 9 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Kir Royal', price: 1000, sortOrder: 10 },
            { categoryId: categoryMap['Tequila Base Cocktails'], name: 'Mimoza', price: 1000, sortOrder: 11 },

            // Whisky Base Cocktails
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'High Ball', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'Rusty Nail', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'Whisky Redbull', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'Jim Beam', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'Shandy Gaff', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'Tequila Ricky', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Whisky Base Cocktails'], name: 'Tequila Grapefurit', price: 1000, sortOrder: 7 },

            // Brandy Base Cocktails
            { categoryId: categoryMap['Brandy Base Cocktails'], name: 'Hennessy Soda', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Brandy Base Cocktails'], name: 'Hennessy Ginger', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Brandy Base Cocktails'], name: 'Hennessy Cola', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Brandy Base Cocktails'], name: 'Hennessy Berry', price: 1000, sortOrder: 4 },

            // Rum Base Cocktails
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Caipiroska', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Caipirinha', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Long Island Ice Tea', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Cuba Libre', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Daiquiri', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Blue Hawaii', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Mai Tai', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Mojito', price: 1000, sortOrder: 8 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Jack Ta', price: 1000, sortOrder: 9 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Cuba Bariba', price: 1000, sortOrder: 10 },
            { categoryId: categoryMap['Rum Base Cocktails'], name: 'Silk Burn', price: 1000, sortOrder: 11 },

            // Liqueur Base Cocktails
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Campari Soda', price: 1000, sortOrder: 1 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Campari Orange', price: 1000, sortOrder: 2 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Campari Grapefruit', price: 1000, sortOrder: 3 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Campari Spumoni', price: 1000, sortOrder: 4 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Rouge de Cassis Orange', price: 1000, sortOrder: 5 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Rouge de Cassis Oolong Tea', price: 1000, sortOrder: 6 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Rouge de Cassis Grapefruit', price: 1000, sortOrder: 7 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Rouge de Cassis Milk', price: 1000, sortOrder: 8 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Fuggy Nable', price: 1000, sortOrder: 9 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'China Blue', price: 1000, sortOrder: 10 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Guavana Grepefruit', price: 1000, sortOrder: 11 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Guavana Soda', price: 1000, sortOrder: 12 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Guavana Orange', price: 1000, sortOrder: 13 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Guavana Painapelle', price: 1000, sortOrder: 14 },
            { categoryId: categoryMap['Liqueur Base Cocktails'], name: 'Paraiso Laith', price: 1000, sortOrder: 15 },
        ]
    });

    console.log('Seeding Add-ons / Upsell offers...');
    await prisma.upsellOffer.deleteMany();

    await prisma.upsellOffer.createMany({
        data: [
            {
                name: 'Karaoke Song Package',
                description: 'Open song queue access for the evening.',
                type: 'KARAOKE',
                priceJpy: 2000,
                isPublic: true,
                isActive: true,
                sortOrder: 1
            },
            {
                name: 'Shisha Standard',
                description: 'Classic Al Fakher flavors.',
                type: 'SHISHA',
                priceJpy: 3000,
                isPublic: true,
                isActive: true,
                sortOrder: 2
            },
            {
                name: 'Birthday Decoration',
                description: 'Table balloons and personalized LED sign.',
                type: 'DECORATION',
                priceJpy: 5000,
                isPublic: true,
                isActive: true,
                sortOrder: 3
            },
            {
                name: 'Celebration Add-on',
                description: 'Staff song & sparkler presentation.',
                type: 'EXTRA',
                priceJpy: 0,
                isPublic: true,
                isActive: true,
                sortOrder: 4
            }
        ]
    });

    console.log('Seeding FAQs (moving from hardcoded to DB)...');
    await prisma.faqItem.deleteMany();
    await prisma.faqItem.createMany({
        data: [
            { question: "What is the dress code?", answer: "Smart casual. Please no sportswear or sandals.", sortOrder: 1, isActive: true },
            { question: "Is there an age limit?", answer: "Yes. Guests must be 20 years or older. A physical photo ID is required.", sortOrder: 2, isActive: true },
            { question: "Do you accept walk-ins?", answer: "Yes. However, we recommend reservations for Friday and Saturday nights to guarantee seating.", sortOrder: 3, isActive: true },
            { question: "Are there entry fees?", answer: "A standard cover charge may apply on weekends and event nights.", sortOrder: 4, isActive: true },
            { question: "What payment methods do you accept?", answer: "We accept all major credit cards, cash, and PayPay.", sortOrder: 5, isActive: true },
        ]
    });

    console.log('Seeding Complete.');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
