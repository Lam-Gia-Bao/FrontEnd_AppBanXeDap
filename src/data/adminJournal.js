import { journalData } from "./bikesData";

export const adminJournalStorageKey = "bikeTrendAdminJournal";

export function loadJournalArticles() {
    const savedArticles = localStorage.getItem(adminJournalStorageKey);
    if (!savedArticles) {
        return journalData;
    }

    const parsedArticles = JSON.parse(savedArticles);
    if (!Array.isArray(parsedArticles) || parsedArticles.some((article) =>
        !article
        || !Number.isSafeInteger(article.id)
        || typeof article.title !== "string"
        || typeof article.category !== "string"
        || typeof article.date !== "string"
        || typeof article.readTime !== "string"
        || typeof article.image !== "string"
        || typeof article.excerpt !== "string"
        || !Array.isArray(article.content)
        || article.content.some((paragraph) => typeof paragraph !== "string")
    )) {
        throw new Error("Dữ liệu bài viết trong trình duyệt không hợp lệ.");
    }
    return parsedArticles;
}
