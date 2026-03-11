import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Starting Business Truth Table Correction...');

    // Fetch all tables
    const tables = await prisma.table.findMany();

    for (const table of tables) {
        let newName = table.name;
        if (table.name.includes("Main Sofa Section") || table.name.includes("Diamond Suite") || table.name.toLowerCase().includes("vip")) {
            newName = "Sofa Table";
        } else if (table.name.includes("Premium Corner") || table.name.includes("Gold Table") || table.name.includes("Round")) {
            newName = "Round Table";
        } else if (table.name.includes("Bar")) {
            newName = "Counter Seat";
        } else {
            // Default check to ensure no fictional tables remain
            newName = "Sofa Table";
        }

        if (newName !== table.name) {
            console.log(`Renaming: "${table.name}" -> "${newName}"`);
            await prisma.table.update({
                where: { id: table.id },
                data: { name: newName }
            });
        }
    }

    console.log('Table correction complete.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
