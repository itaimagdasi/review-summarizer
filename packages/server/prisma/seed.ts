import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // Clear existing data so the seed is idempotent
    await prisma.summary.deleteMany();
    await prisma.review.deleteMany();
    await prisma.product.deleteMany();

    const products = await prisma.product.createMany({
        data: [
            {
                name: 'Sony WH-1000XM5 Headphones',
                description: 'Industry-leading noise canceling headphones with 30-hour battery life and crystal clear hands-free calling.',
                price: 349.99,
            },
            {
                name: 'Logitech MX Master 3S Mouse',
                description: 'Advanced wireless mouse for power users. Ultra-fast scrolling, ergonomic design, and works on any surface.',
                price: 99.99,
            },
            {
                name: 'Apple AirPods Pro (2nd Gen)',
                description: 'Active noise cancellation, adaptive transparency, and personalized spatial audio with dynamic head tracking.',
                price: 249.99,
            },
        ],
    });

    console.log(`Created ${products.count} products`);

    const [sony, logitech, airpods] = await prisma.product.findMany({ orderBy: { id: 'asc' } });

    await prisma.review.createMany({
        data: [
            // Sony WH-1000XM5
            { productId: sony.id, author: 'Marcus T.', rating: 5, content: 'Absolutely the best headphones I have ever owned. The noise cancellation is unreal — I wear these on flights and it feels like the plane engine just disappears. Sound quality is warm and rich. Battery easily lasts 2 full workdays.' },
            { productId: sony.id, author: 'Priya S.', rating: 4, content: 'Great headphones overall. The ANC is top-notch and the comfort is excellent for long sessions. My only complaint is they feel a bit plasticky for the price. That said, sound is phenomenal and the call quality is impressive.' },
            { productId: sony.id, author: 'James L.', rating: 5, content: 'I use these 8+ hours a day for remote work and they are a game changer. Zero ear fatigue, the multipoint connection switching between my laptop and phone is seamless. Worth every penny.' },
            { productId: sony.id, author: 'Rachel M.', rating: 3, content: 'The noise cancellation is excellent but I find the companion app a bit clunky. Also had some Bluetooth connectivity drops with my older laptop. Sound is very good but bass-heavy for my taste. Good product but not perfect.' },
            { productId: sony.id, author: 'Daniel K.', rating: 5, content: 'Switched from Bose QC45 and will not go back. Sony wins on sound quality and ANC depth. The touch controls took a day to get used to but now feel natural. Highly recommend for anyone working in a noisy environment.' },

            // Logitech MX Master 3S
            { productId: logitech.id, author: 'Sofia R.', rating: 5, content: 'This mouse changed how I work. The MagSpeed scroll wheel is addictive — scrolling through long documents is so satisfying. Ergonomics are perfect for my large hand. The customizable buttons save me hours every week.' },
            { productId: logitech.id, author: 'Ben A.', rating: 4, content: 'Fantastic productivity mouse. The horizontal scroll wheel is incredibly useful for wide spreadsheets. Build quality feels premium. Slightly pricey but worth it if you spend many hours at a computer. Battery life is outstanding.' },
            { productId: logitech.id, author: 'Nina W.', rating: 5, content: 'I am a graphic designer and this is my daily driver. Precise tracking, silent clicks (the S in MX Master 3S stands for silent), and the gesture button is brilliant. Works flawlessly on my glass desk too.' },
            { productId: logitech.id, author: 'Tom H.', rating: 3, content: 'Good mouse but overpriced in my opinion. The software (Logi Options+) is sometimes buggy and resets my custom settings. The scroll wheel is indeed great but I am not sure it justifies $100. Works fine once set up though.' },
            { productId: logitech.id, author: 'Chloe B.', rating: 4, content: 'Very comfortable for all-day use and the multi-device switching is seamless. I switch between my MacBook and PC with one button press. Wish the scroll wheel click was more tactile. Overall a great purchase for professionals.' },

            // AirPods Pro
            { productId: airpods.id, author: 'Kevin J.', rating: 5, content: 'The H2 chip is a massive upgrade. Adaptive transparency sounds so natural I sometimes forget I have them in. ANC cuts out subway noise almost completely. Spatial audio for movies is genuinely impressive. Best earbuds I have used.' },
            { productId: airpods.id, author: 'Aisha M.', rating: 4, content: 'Excellent for iPhone users — the integration is seamless and the audio quality is great. ANC is very strong for in-ear buds. My only gripe is they do not fit my ears perfectly and I had to use the medium tips. Sound occasionally leaks at high volume.' },
            { productId: airpods.id, author: 'Chris P.', rating: 5, content: 'I was skeptical about paying this much for earbuds but I am converted. The conversation awareness feature is incredibly useful — it automatically lowers volume when someone talks to you. Call quality is the best of any earbuds I have tested.' },
            { productId: airpods.id, author: 'Laura D.', rating: 2, content: 'Disappointed for the price. One earbud started having lower volume than the other after 3 months. Apple support was helpful but it is still frustrating. The ANC is good but I expected more longevity from a $250 product.' },
            { productId: airpods.id, author: 'Ryan O.', rating: 4, content: 'If you are in the Apple ecosystem these are the obvious choice. Instant pairing, great ANC, and the battery case is very convenient. Audio quality is excellent for earbuds. Slightly expensive but the seamless Apple integration makes it worthwhile.' },
        ],
    });

    console.log('Created reviews for all products');
    console.log('Seed complete ✓');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
