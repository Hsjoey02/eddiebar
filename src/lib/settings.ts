import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/config/site';

/**
 * Fetches the business settings from the database.
 * If no settings exist in the DB, it falls back to the static siteConfig.ts
 */
export async function getSiteSettings() {
    try {
        const [dbSettings, homeSettings, serviceWindows] = await Promise.all([
            prisma.businessSettings.findFirst({
                include: { karaokeSettings: true }
            }),
            prisma.homepageSettings.findFirst(),
            prisma.serviceWindow.findMany({
                orderBy: { dayOfWeek: 'asc' }
            })
        ]);

        if (dbSettings) {
            return {
                // Merge DB settings over statics where available
                name: dbSettings.siteName || siteConfig.name,
                tagline: dbSettings.tagline || siteConfig.tagline,
                description: dbSettings.description || siteConfig.description,
                contact: {
                    phone: dbSettings.phone || siteConfig.contact.phone,
                    email: dbSettings.email || siteConfig.contact.email,
                    instagram: dbSettings.instagramUrl || siteConfig.contact.instagram,
                },
                address: {
                    ...siteConfig.address,
                    line1: dbSettings.address || siteConfig.address.line1,
                    line2: dbSettings.address ? "" : siteConfig.address.line2, // Clear line2 if dynamic address is provided
                },
                policies: {
                    dressCode: dbSettings.dressCode || siteConfig.policies.dress,
                    reservations: dbSettings.reservationPolicy || siteConfig.policies.reservations,
                    age: dbSettings.agePolicy || siteConfig.policies.age,
                    isDressCodeVisible: dbSettings.isDressCodeVisible,
                    isReservationsVisible: dbSettings.isReservationsVisible,
                    isAgePolicyVisible: dbSettings.isAgePolicyVisible,
                },
                liveOperations: {
                    active: dbSettings.liveStatusActive,
                    text: dbSettings.liveStatusText,
                },
                amenities: {
                    hasShisha: dbSettings.hasShisha,
                    shishaPricing: dbSettings.shishaPublicPricing || "Inquire for details",
                    karaoke: dbSettings.karaokeSettings ? {
                        enabled: dbSettings.karaokeSettings.karaokeEnabled,
                        introHeadline: dbSettings.karaokeSettings.introHeadline,
                        introBody: dbSettings.karaokeSettings.introBody,
                        pricingVisible: dbSettings.karaokeSettings.pricingVisible,
                        songPriceWeekday: dbSettings.karaokeSettings.songPriceWeekday,
                        songPriceWeekend: dbSettings.karaokeSettings.songPriceWeekend,
                        songPack5Weekday: dbSettings.karaokeSettings.songPack5Weekday,
                        songPack5Weekend: dbSettings.karaokeSettings.songPack5Weekend,
                        accessPriceWeekday: dbSettings.karaokeSettings.accessPriceWeekday,
                        accessPriceWeekend: dbSettings.karaokeSettings.accessPriceWeekend,
                        package2hWeekday: dbSettings.karaokeSettings.package2hWeekday,
                        package2hWeekend: dbSettings.karaokeSettings.package2hWeekend,
                        packageIncludesDrinksCount: dbSettings.karaokeSettings.packageIncludesDrinksCount,
                        groupOfferEnabled: dbSettings.karaokeSettings.groupOfferEnabled,
                        groupOfferText: dbSettings.karaokeSettings.groupOfferText,
                        publicPricingSummary: dbSettings.karaokeSettings.publicPricingSummary,
                        notesPublic: dbSettings.karaokeSettings.notesPublic
                    } : null
                },
                homepageData: homeSettings ? {
                    heroHeadline: homeSettings.heroHeadline,
                    heroSubheadline: homeSettings.heroSubheadline,
                    heroMediaPath: homeSettings.heroMediaPath,
                    sectionElevatedHeadline: homeSettings.sectionElevatedHeadline,
                    sectionElevatedBody: homeSettings.sectionElevatedBody,
                    vipTeaserHeadline: homeSettings.vipTeaserHeadline,
                    vipTeaserBody: homeSettings.vipTeaserBody,
                    menuTeaserHeadline: homeSettings.menuTeaserHeadline,
                    menuTeaserBody: homeSettings.menuTeaserBody,
                    showHeroMedia: homeSettings.showHeroMedia,
                    showTonightAtEddie: homeSettings.showTonightAtEddie,
                    showKaraokeShishaBlock: homeSettings.showKaraokeShishaBlock,
                    showEventsBlock: homeSettings.showEventsBlock,
                } : null,
                // Keep complex nested structures falling back to config for now
                images: {
                    ...siteConfig.images,
                    hero: homeSettings?.imageHeroUrl || siteConfig.images.hero,
                    interior: homeSettings?.imageInteriorUrl || siteConfig.images.interior,
                    vip: homeSettings?.imageVipUrl || siteConfig.images.vip,
                    event1: homeSettings?.imageEvent1Url || siteConfig.images.event1,
                    event2: homeSettings?.imageEvent2Url || siteConfig.images.event2,
                    private: homeSettings?.imagePrivateUrl || siteConfig.images.private,
                },
                hours: serviceWindows.length > 0 ? formatServiceWindows(serviceWindows) : siteConfig.hours,
            };
        }
    } catch (e) {
        console.log('DB settings fetch failed, falling back to static config.', e);
    }
    return {
        ...siteConfig,
        policies: {
            dressCode: siteConfig.policies.dress,
            reservations: siteConfig.policies.reservations,
            age: siteConfig.policies.age,
            isDressCodeVisible: true,
            isReservationsVisible: true,
            isAgePolicyVisible: true,
        },
        homepageData: null,
    };
}

function formatServiceWindows(windows: any[]) {
    const daysMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const formatted = [];
    let currentGroup: any = null;
    
    for (let i = 0; i < windows.length; i++) {
        const w = windows[i];
        const timeStr = w.isActive ? `${w.openTime} - ${w.closeTime}` : 'Closed';
        
        if (!currentGroup) {
            currentGroup = { startDay: w.dayOfWeek, endDay: w.dayOfWeek, time: timeStr };
        } else if (currentGroup.time === timeStr && w.dayOfWeek === currentGroup.endDay + 1) {
            currentGroup.endDay = w.dayOfWeek;
        } else {
            formatted.push({ 
                days: currentGroup.startDay === currentGroup.endDay ? daysMap[currentGroup.startDay] : `${daysMap[currentGroup.startDay]} - ${daysMap[currentGroup.endDay]}`,
                time: currentGroup.time,
                italic: currentGroup.time === 'Closed'
            });
            currentGroup = { startDay: w.dayOfWeek, endDay: w.dayOfWeek, time: timeStr };
        }
    }
    
    if (currentGroup) {
        formatted.push({ 
            days: currentGroup.startDay === currentGroup.endDay ? daysMap[currentGroup.startDay] : `${daysMap[currentGroup.startDay]} - ${daysMap[currentGroup.endDay]}`,
            time: currentGroup.time,
            italic: currentGroup.time === 'Closed'
        });
    }
    
    return formatted;
}
