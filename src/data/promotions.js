import { productsData } from "./bikesData";

export const promotionStorageKey = "bikeTrendPromotions";

export const defaultPromotionData = {
    programs: [
        {
            id: 1,
            name: "Ưu đãi BikeTrend",
            description: "Ưu đãi đặc biệt cho một số mẫu xe BikeTrend.",
            startDate: "",
            endDate: "",
            active: true,
        },
    ],
    productPromotions: [
        { productId: 1, programId: 1, discountPercent: 10 },
        { productId: 2, programId: 1, discountPercent: 15 },
        { productId: 10, programId: 1, discountPercent: 12 },
    ],
    vouchers: [],
};

function isValidRecord(record, fields) {
    return record && fields.every(([field, validate]) => validate(record[field]));
}

export function loadPromotionData() {
    const savedData = localStorage.getItem(promotionStorageKey);
    if (!savedData) {
        return defaultPromotionData;
    }

    const parsedData = JSON.parse(savedData);
    const validData = parsedData
        && Array.isArray(parsedData.programs)
        && Array.isArray(parsedData.productPromotions)
        && Array.isArray(parsedData.vouchers)
        && parsedData.programs.every((program) => isValidRecord(program, [
            ["id", Number.isSafeInteger],
            ["name", (value) => typeof value === "string"],
            ["description", (value) => typeof value === "string"],
            ["startDate", (value) => typeof value === "string"],
            ["endDate", (value) => typeof value === "string"],
            ["active", (value) => typeof value === "boolean"],
        ]))
        && parsedData.productPromotions.every((item) => isValidRecord(item, [
            ["productId", Number.isSafeInteger],
            ["programId", Number.isSafeInteger],
            ["discountPercent", (value) => Number.isFinite(value) && value > 0 && value < 100],
        ]))
        && parsedData.vouchers.every((voucher) => isValidRecord(voucher, [
            ["id", Number.isSafeInteger],
            ["code", (value) => typeof value === "string"],
            ["type", (value) => value === "percent" || value === "fixed"],
            ["value", (value) => Number.isFinite(value) && value > 0],
            ["minOrder", (value) => Number.isFinite(value) && value >= 0],
            ["startDate", (value) => typeof value === "string"],
            ["endDate", (value) => typeof value === "string"],
            ["active", (value) => typeof value === "boolean"],
        ]));
    if (!validData) {
        throw new Error("Dữ liệu khuyến mãi trong trình duyệt không hợp lệ.");
    }
    return parsedData;
}

function getToday() {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

function isWithinDateRange(record) {
    const today = getToday();
    return (!record.startDate || record.startDate <= today)
        && (!record.endDate || record.endDate >= today);
}

export function getPromotionProducts() {
    const promotionData = loadPromotionData();
    const activePrograms = getActivePromotionPrograms(promotionData);
    const activeProgramIds = new Set(activePrograms
        .map((program) => program.id));
    const productIds = new Set(promotionData.productPromotions
        .filter((item) => activeProgramIds.has(item.programId))
        .map((item) => item.productId));
    return productsData.filter((product) => productIds.has(product.id));
}

export function getActivePromotionPrograms(promotionData = loadPromotionData()) {
    return promotionData.programs.filter((program) =>
        program.active && isWithinDateRange(program)
    );
}

export function getProductPricing(product) {
    const promotionData = loadPromotionData();
    const programById = new Map(promotionData.programs.map((program) => [program.id, program]));
    const productPromotion = promotionData.productPromotions.find((item) => {
        const program = programById.get(item.programId);
        return item.productId === product.id && program?.active && isWithinDateRange(program);
    });
    const discountPercent = productPromotion?.discountPercent ?? 0;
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

export function findActiveVoucher(code) {
    const normalizedCode = code.trim().toLocaleUpperCase("vi");
    if (!normalizedCode) {
        return null;
    }
    return loadPromotionData().vouchers.find((voucher) =>
        voucher.code.toLocaleUpperCase("vi") === normalizedCode
        && voucher.active
        && isWithinDateRange(voucher)
    ) ?? null;
}

export function findVoucher(code) {
    const normalizedCode = code.trim().toLocaleUpperCase("vi");
    if (!normalizedCode) {
        return null;
    }
    return loadPromotionData().vouchers.find((voucher) =>
        voucher.code.toLocaleUpperCase("vi") === normalizedCode
    ) ?? null;
}

export function calculateVoucherDiscount(voucher, subtotal) {
    if (!voucher || subtotal < voucher.minOrder) {
        return 0;
    }
    const discount = voucher.type === "percent"
        ? Math.round(subtotal * voucher.value / 100)
        : voucher.value;
    return Math.min(subtotal, discount);
}
