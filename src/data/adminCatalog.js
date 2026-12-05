import { productsData } from "./bikesData";

export const adminCatalogStorageKey = "bikeTrendAdminCatalog";

export function loadAdminCatalogProducts() {
    const savedProducts = localStorage.getItem(adminCatalogStorageKey);
    if (!savedProducts) {
        return productsData;
    }

    const parsedProducts = JSON.parse(savedProducts);
    if (!Array.isArray(parsedProducts)) {
        throw new Error("Dữ liệu sản phẩm trong trình duyệt không hợp lệ.");
    }
    return parsedProducts;
}
