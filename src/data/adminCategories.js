import { categoriesData } from "./bikesData";

export const adminCategoriesStorageKey = "bikeTrendAdminCategories";

export function loadAdminCategories() {
    const savedCategories = localStorage.getItem(adminCategoriesStorageKey);
    if (!savedCategories) {
        return categoriesData;
    }

    const parsedCategories = JSON.parse(savedCategories);
    if (!Array.isArray(parsedCategories) || parsedCategories.some((category) =>
        !category
        || !Number.isSafeInteger(category.id)
        || typeof category.name !== "string"
        || typeof category.image !== "string"
    )) {
        throw new Error("Dữ liệu danh mục trong trình duyệt không hợp lệ.");
    }
    return parsedCategories;
}
