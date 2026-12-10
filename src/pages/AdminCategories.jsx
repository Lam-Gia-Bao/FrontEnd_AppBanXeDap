import { useState } from "react";
import { AdminSidebar } from "./AdminDashboard.jsx";
import { loadAdminCatalogProducts } from "../data/adminCatalog";
import { adminCategoriesStorageKey, loadAdminCategories } from "../data/adminCategories";

const emptyCategory = { name: "", image: "" };

function AdminCategories() {
    const [categories, setCategories] = useState(loadAdminCategories);
    const [products] = useState(loadAdminCatalogProducts);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(emptyCategory);
    const [notice, setNotice] = useState("");
    const keyword = searchTerm.trim().toLocaleLowerCase("vi");
    const managedCategories = categories.filter((category) => category.name !== "Tất cả");
    const filteredCategories = managedCategories.filter((category) =>
        !keyword || category.name.toLocaleLowerCase("vi").includes(keyword)
    );

    function productCount(categoryName) {
        return products.filter((product) => product.category === categoryName).length;
    }

    function openCreateDialog() {
        setEditingId(null);
        setDraft({ ...emptyCategory });
        setNotice("");
        setIsDialogOpen(true);
    }

    function openEditDialog(category) {
        setEditingId(category.id);
        setDraft({ name: category.name, image: category.image });
        setNotice("");
        setIsDialogOpen(true);
    }

    function saveCategories(updatedCategories, message) {
        try {
            localStorage.setItem(adminCategoriesStorageKey, JSON.stringify(updatedCategories));
        } catch {
            setNotice("Không thể lưu danh mục. Vui lòng kiểm tra dung lượng trình duyệt.");
            return false;
        }
        setCategories(updatedCategories);
        setNotice(message);
        return true;
    }

    function handleSubmit(event) {
        event.preventDefault();
        const name = draft.name.trim();
        const image = draft.image.trim();
        if (!name || !image) {
            setNotice("Vui lòng nhập tên danh mục và đường dẫn hình ảnh.");
            return;
        }
        if (categories.some((category) =>
            category.name.toLocaleLowerCase("vi") === name.toLocaleLowerCase("vi")
            && category.id !== editingId
        )) {
            setNotice("Tên danh mục này đã tồn tại.");
            return;
        }

        const existingCategory = categories.find((category) => category.id === editingId);
        if (existingCategory && existingCategory.name !== name && productCount(existingCategory.name) > 0) {
            setNotice("Không thể đổi tên danh mục đang được sản phẩm sử dụng.");
            return;
        }

        const category = {
            id: editingId ?? Math.max(0, ...categories.map((item) => item.id)) + 1,
            name,
            image,
        };
        const updatedCategories = editingId === null
            ? [...categories, category]
            : categories.map((item) => item.id === editingId ? category : item);
        if (saveCategories(updatedCategories, editingId === null ? "Đã thêm danh mục." : "Đã cập nhật danh mục.")) {
            setIsDialogOpen(false);
        }
    }

    function handleDelete(category) {
        if (productCount(category.name) > 0) {
            setNotice(`Không thể xóa "${category.name}" vì vẫn có sản phẩm thuộc danh mục này.`);
            return;
        }
        if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) {
            return;
        }
        saveCategories(
            categories.filter((item) => item.id !== category.id),
            "Đã xóa danh mục."
        );
    }

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="categories" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Danh mục cửa hàng</span>
                        <h1>Quản lý danh mục</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Lưu trên trình duyệt</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-panel admin-catalog-panel">
                    <div className="admin-catalog-toolbar">
                        <div>
                            <h2>Danh sách danh mục</h2>
                            <p>{filteredCategories.length} / {managedCategories.length} danh mục</p>
                        </div>
                        <button className="admin-catalog-add-button" type="button" onClick={openCreateDialog}>
                            <span aria-hidden="true">+</span> Thêm danh mục
                        </button>
                    </div>

                    <div className="admin-catalog-filters">
                        <label className="admin-catalog-search">
                            <span className="sr-only">Tìm danh mục</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Tìm tên danh mục..."
                            />
                        </label>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    {filteredCategories.length > 0 ? (
                        <div className="admin-dash-table-wrap admin-catalog-table-wrap admin-category-table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Danh mục</th>
                                        <th>Mã</th>
                                        <th>Sản phẩm</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCategories.map((category) => (
                                        <tr key={category.id}>
                                            <td>
                                                <div className="admin-catalog-product">
                                                    <img src={category.image} alt="" />
                                                    <span><strong>{category.name}</strong><small>{category.image}</small></span>
                                                </div>
                                            </td>
                                            <td>DM-{String(category.id).padStart(3, "0")}</td>
                                            <td>{productCount(category.name)}</td>
                                            <td>
                                                <div className="admin-catalog-actions">
                                                    <button type="button" onClick={() => openEditDialog(category)}>Sửa</button>
                                                    <button type="button" className="delete" onClick={() => handleDelete(category)}>Xóa</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="admin-catalog-empty">
                            <h3>Không tìm thấy danh mục</h3>
                            <p>Thử từ khóa khác hoặc thêm danh mục mới.</p>
                        </div>
                    )}
                </section>

                <p className="admin-catalog-disclaimer">
                    Danh mục đang được sản phẩm sử dụng không thể đổi tên hoặc xóa. Dữ liệu chỉ lưu trên trình duyệt này.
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
                    <section className="admin-product-modal admin-category-modal" role="dialog" aria-modal="true" aria-labelledby="admin-category-form-title">
                        <div className="admin-product-modal-heading">
                            <div>
                                <span className="admin-dash-date">Danh mục cửa hàng</span>
                                <h2 id="admin-category-form-title">{editingId === null ? "Thêm danh mục" : "Chỉnh sửa danh mục"}</h2>
                            </div>
                            <button type="button" aria-label="Đóng" onClick={() => setIsDialogOpen(false)}>×</button>
                        </div>
                        {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}
                        <form className="admin-product-form" onSubmit={handleSubmit}>
                            <label>
                                Tên danh mục *
                                <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
                            </label>
                            <label>
                                Đường dẫn hình ảnh *
                                <input value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="/images/products/..." required />
                            </label>
                            <div className="admin-product-form-actions">
                                <button type="button" className="secondary" onClick={() => setIsDialogOpen(false)}>Hủy</button>
                                <button type="submit" className="primary">{editingId === null ? "Thêm danh mục" : "Lưu thay đổi"}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

export default AdminCategories;
