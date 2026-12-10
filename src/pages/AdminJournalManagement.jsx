import { useState } from "react";
import { adminJournalStorageKey, loadJournalArticles } from "../data/adminJournal";
import { AdminSidebar } from "./AdminDashboard.jsx";

const emptyArticle = {
    title: "",
    category: "Mẹo hay",
    date: new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(new Date()).replaceAll("/", "."),
    readTime: "5 phút đọc",
    image: "",
    excerpt: "",
    content: "",
};

function AdminJournalManagement() {
    const [articles, setArticles] = useState(loadJournalArticles);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(emptyArticle);
    const [notice, setNotice] = useState("");
    const keyword = searchTerm.trim().toLocaleLowerCase("vi");
    const filteredArticles = articles.filter((article) =>
        !keyword || [article.title, article.category, article.excerpt]
            .some((value) => value.toLocaleLowerCase("vi").includes(keyword))
    );

    function openCreateDialog() {
        setEditingId(null);
        setDraft({ ...emptyArticle });
        setNotice("");
        setIsDialogOpen(true);
    }

    function openEditDialog(article) {
        setEditingId(article.id);
        setDraft({
            ...article,
            content: article.content.join("\n"),
        });
        setNotice("");
        setIsDialogOpen(true);
    }

    function saveArticles(updatedArticles, successMessage) {
        try {
            localStorage.setItem(adminJournalStorageKey, JSON.stringify(updatedArticles));
        } catch {
            setNotice("Không thể lưu bài viết. Vui lòng kiểm tra dung lượng trình duyệt.");
            return false;
        }
        setArticles(updatedArticles);
        setNotice(successMessage);
        return true;
    }

    function handleSubmit(event) {
        event.preventDefault();
        const article = {
            ...draft,
            id: editingId ?? Math.max(0, ...articles.map((item) => item.id)) + 1,
            title: draft.title.trim(),
            category: draft.category.trim(),
            date: draft.date.trim(),
            readTime: draft.readTime.trim(),
            image: draft.image.trim(),
            excerpt: draft.excerpt.trim(),
            content: draft.content.split("\n").map((paragraph) => paragraph.trim()).filter(Boolean),
        };
        if (!article.title || !article.category || !article.date || !article.image || !article.excerpt || article.content.length === 0) {
            setNotice("Vui lòng nhập đầy đủ thông tin và ít nhất một đoạn nội dung.");
            return;
        }

        const updatedArticles = editingId === null
            ? [...articles, article]
            : articles.map((item) => item.id === editingId ? article : item);
        if (saveArticles(updatedArticles, editingId === null ? "Đã thêm bài viết." : "Đã cập nhật bài viết.")) {
            setIsDialogOpen(false);
        }
    }

    function handleDelete(article) {
        if (!window.confirm(`Bạn có chắc muốn xóa bài viết "${article.title}"?`)) {
            return;
        }
        saveArticles(
            articles.filter((item) => item.id !== article.id),
            "Đã xóa bài viết."
        );
    }

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="journal" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Nội dung cửa hàng</span>
                        <h1>Quản lý bài viết</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Lưu trên trình duyệt</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-panel admin-catalog-panel admin-journal-panel">
                    <div className="admin-catalog-toolbar">
                        <div>
                            <h2>Cẩm nang & Blog</h2>
                            <p>{filteredArticles.length} / {articles.length} bài viết</p>
                        </div>
                        <button className="admin-catalog-add-button" type="button" onClick={openCreateDialog}>
                            <span aria-hidden="true">+</span> Thêm bài viết
                        </button>
                    </div>

                    <div className="admin-catalog-filters">
                        <label className="admin-catalog-search">
                            <span className="sr-only">Tìm bài viết</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Tìm theo tiêu đề, danh mục..."
                            />
                        </label>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    {filteredArticles.length > 0 ? (
                        <div className="admin-dash-table-wrap admin-catalog-table-wrap admin-journal-table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Bài viết</th>
                                        <th>Danh mục</th>
                                        <th>Ngày đăng</th>
                                        <th>Thời gian đọc</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredArticles.map((article) => (
                                        <tr key={article.id}>
                                            <td>
                                                <div className="admin-catalog-product">
                                                    <img src={article.image} alt="" />
                                                    <span>
                                                        <strong>{article.title}</strong>
                                                        <small>{article.excerpt}</small>
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{article.category}</td>
                                            <td>{article.date}</td>
                                            <td>{article.readTime}</td>
                                            <td>
                                                <div className="admin-catalog-actions">
                                                    <button type="button" onClick={() => openEditDialog(article)}>Sửa</button>
                                                    <button type="button" className="delete" onClick={() => handleDelete(article)}>Xóa</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="admin-catalog-empty">
                            <h3>Không tìm thấy bài viết</h3>
                            <p>Thử đổi từ khóa tìm kiếm.</p>
                        </div>
                    )}
                </section>

                <p className="admin-catalog-disclaimer">
                    Bài viết hiển thị trên trang cẩm nang và trang chủ. Dữ liệu chỉ lưu trên trình duyệt này.
                </p>
            </main>

            {isDialogOpen && (
                <div
                    className="admin-product-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsDialogOpen(false);
                        }
                    }}
                >
                    <section className="admin-product-modal admin-journal-modal" role="dialog" aria-modal="true" aria-labelledby="admin-journal-form-title">
                        <div className="admin-product-modal-heading">
                            <div>
                                <span className="admin-dash-date">Nội dung cửa hàng</span>
                                <h2 id="admin-journal-form-title">{editingId === null ? "Thêm bài viết" : "Chỉnh sửa bài viết"}</h2>
                            </div>
                            <button type="button" aria-label="Đóng" onClick={() => setIsDialogOpen(false)}>×</button>
                        </div>
                        {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}
                        <form className="admin-product-form" onSubmit={handleSubmit}>
                            <label>
                                Tiêu đề *
                                <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required />
                            </label>
                            <div className="admin-product-form-row">
                                <label>
                                    Danh mục *
                                    <input value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder="Ví dụ: Mẹo hay" required />
                                </label>
                                <label>
                                    Ngày đăng *
                                    <input value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} placeholder="DD.MM.YYYY" required />
                                </label>
                            </div>
                            <div className="admin-product-form-row">
                                <label>
                                    Thời gian đọc *
                                    <input value={draft.readTime} onChange={(event) => setDraft({ ...draft, readTime: event.target.value })} placeholder="5 phút đọc" required />
                                </label>
                                <label>
                                    Đường dẫn hình ảnh *
                                    <input value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="/images/..." required />
                                </label>
                            </div>
                            <label>
                                Tóm tắt *
                                <textarea rows="3" value={draft.excerpt} onChange={(event) => setDraft({ ...draft, excerpt: event.target.value })} required />
                            </label>
                            <label>
                                Nội dung * (mỗi đoạn trên một dòng)
                                <textarea rows="7" value={draft.content} onChange={(event) => setDraft({ ...draft, content: event.target.value })} required />
                            </label>
                            <div className="admin-product-form-actions">
                                <button type="button" className="secondary" onClick={() => setIsDialogOpen(false)}>Hủy</button>
                                <button type="submit" className="primary">{editingId === null ? "Thêm bài viết" : "Lưu thay đổi"}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

export default AdminJournalManagement;
