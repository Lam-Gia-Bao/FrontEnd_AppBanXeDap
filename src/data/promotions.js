import { productsData } from "./bikesData";

const promotionalDiscounts = {
    1: 10,
    2: 15,
    10: 12,
};

export const promotionProducts = productsData.filter((product) =>
    Object.hasOwn(promotionalDiscounts, product.id)
);

export function getProductPricing(product) {
    const discountPercent = promotionalDiscounts[product.id] ?? 0;
    const price = discountPercent
        ? Math.round(product.price * (100 - discountPercent) / 100)
        : product.price;

    return {
        price,
        priceFormatted: `${price.toLocaleString("vi-VN")}đ`,
        originalPrice: product.price,
        originalPriceFormatted: product.priceFormatted,
        discountPercent,
    };
}
