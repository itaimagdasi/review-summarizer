import { Prisma, PrismaClient } from "@prisma/client"

const prisma = new PrismaClient();

export const productRepository = {
    getProduct(productId: number) {
        return prisma.product.findUnique({
            where: { id: productId }
        });
    },

    getProducts() {
        return prisma.product.findMany({
            include: { reviews: { select: { rating: true } } }
        });
    }
}