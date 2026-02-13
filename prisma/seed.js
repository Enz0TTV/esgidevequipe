const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
    // Clear existing data
    await prisma.loanRequest.deleteMany();
    await prisma.product.deleteMany();
    await prisma.news.deleteMany();
    await prisma.inventoryItem.deleteMany();
    await prisma.user.deleteMany();

    const hash = await bcrypt.hash("admin123", 10);

    // Create admin account only
    await prisma.user.create({
        data: {
            name: "Administrateur",
            email: "admin@esgi.fr",
            password: hash,
            role: "ADMIN",
            avatar: "https://api.dicebear.com/7.x/initials/svg?seed=AD",
        },
    });

    console.log("✅ Base de données initialisée !");
    console.log("");
    console.log("Compte admin :");
    console.log("  Email:    admin@esgi.fr");
    console.log("  Mot de passe: admin123");
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
