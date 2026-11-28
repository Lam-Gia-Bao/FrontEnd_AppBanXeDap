import { useState } from "react";
import { Link } from "react-router-dom";
import { categoriesData, productsData } from "../data/bikesData";
import { AdminSidebar } from "./AdminDashboard.jsx";

const storageKey = "bikeTrendAdminCatalog";
const emptyProduct = {
    name: "",
    category: categoriesData[1].name,
    desc: "",
    price: "",
    badge: "",
    image: "",
};

function loadProducts() {
    const savedProducts = localStorage.getItem(storageKey);
    if (!savedProducts) {
        return productsData;
    }

    const parsedProducts = JSON.parse(savedProducts);
    if (!Array.isArray(parsedProducts)) {
        throw new Error("Dữ liệu sản phẩm trong trình duyệt không hợp lệ.");
    }
    return parsedProducts;
}

function AdminProductManagement() {
    const [products, setProducts] = useState(loadProducts);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Tất cả");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(emptyProduct);
    const [notice, setNotice] = useState("");

    const filteredProducts = products.filter((product) => {
        const keyword = searchTerm.trim().toLowerCase();
        const matchesKeyword = !keyword || [product.name, product.category, product.desc]
            .some((value) => value.toLowerCase().includes(keyword));
        const matchesCategory = selectedCategory === "Tất cả" || product.category === selectedCategory;
        return matchesKeyword && matchesCategory;
    });

    const openCreateDialog = () => {
        setEditingId(null);
        setDraft({ ...emptyProduct, image: "/images/products/thanh-pho-1.jpg" });
        setNotice("");
        setIsDialogOpen(true);
    };

    const openEditDialog = (product) => {
        setEditingId(product.id);
        setDraft({
            ...product,
            price: String(product.price),
            badge: product.badge || "",
        });
        setNotice("");
        setIsDialogOpen(true);
    };

    const saveProducts = (updatedProducts, successMessage) => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(updatedProducts));
        } catch {
            setNotice("Không thể lưu dữ liệu. Vui lòng kiểm tra dung lượng trình duyệt.");
            return false;
        }
        setProducts(updatedProducts);
        setNotice(successMessage);
        return true;
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const price = Number(draft.price);
        if (!draft.name.trim() || !draft.image.trim()) {
            setNotice("Vui lòng nhập tên sản phẩm và đường dẫn hình ảnh.");
            return;
        }
        if (!Number.isFinite(price) || price <= 0) {
            setNotice("Vui lòng nhập giá bán hợp lệ.");
            return;
        }

        const product = {
            ...draft,
            id: editingId ?? Math.max(0, ...products.map((item) => Number(item.id) || 0)) + 1,
            name: draft.name.trim(),
            desc: draft.desc.trim(),
            price,
            priceFormatted: `${price.toLocaleString("vi-VN")}đ`,
            badge: draft.badge.trim(),
            image: draft.image.trim(),
        };
        const updatedProducts = editingId === null
            ? [...products, product]
            : products.map((item) => item.id === editingId ? product : item);

        if (saveProducts(updatedProducts, editingId === null ? "Đã thêm sản phẩm." : "Đã cập nhật sản phẩm.")) {
            setIsDialogOpen(false);
        }
    };

    const handleDelete = (product) => {
        if (!window.confirm(`Bạn có chắc muốn xóa "${product.name}" khỏi danh sách quản lý?`)) {
            return;
        }
        saveProducts(
            products.filter((item) => item.id !== product.id),
            "Đã xóa sản phẩm."
        );
    };

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="catalog" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Danh mục cửa hàng</span>
                        <h1>Quản lý sản phẩm</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Lưu trên trình duyệt</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-panel admin-catalog-panel">
                    <div className="admin-catalog-toolbar">
                        <div>
                            <h2>Danh sách sản phẩm</h2>
                            <p>{filteredProducts.length} / {products.length} sản phẩm</p>
                        </div>
                        <button className="admin-catalog-add-button" type="button" onClick={openCreateDialog}>
                            <span aria-hidden="true">+</span> Thêm sản phẩm
                        </button>
                    </div>

                    <div className="admin-catalog-filters">
                        <label className="admin-catalog-search">
                            <span className="sr-only">Tìm sản phẩm</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Tìm theo tên, danh mục..."
                            />
                        </label>
                        <label className="admin-catalog-category">
                            <span className="sr-only">Lọc theo danh mục</span>
                            <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
                                {categoriesData.map((category) => (
                                    <option key={category.id} value={category.name}>{category.name}</option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    {filteredProducts.length > 0 ? (
                        <div className="admin-dash-table-wrap admin-catalog-table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Sản phẩm</th>
                                        <th>Mã</th>
                                        <th>Danh mục</th>
                                        <th>Giá bán</th>
                                        <th>Nhãn</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="admin-catalog-product">
                                                    <img src={product.image} alt="" />
                                                    <span><strong>{product.name}</strong><small>{product.desc}</small></span>
                                                </div>
                                            </td>
                                            <td>SP-{String(product.id).padStart(3, "0")}</td>
                                            <td>{product.category}</td>
                                            <td><strong className="admin-catalog-price">{product.priceFormatted}</strong></td>
                                            <td>{product.badge ? <span className="admin-catalog-badge">{product.badge}</span> : "—"}</td>
                                            <td>
                                                <div className="admin-catalog-actions">
                                                    <button type="button" onClick={() => openEditDialog(product)}>Sửa</button>
                                                    <button type="button" className="delete" onClick={() => handleDelete(product)}>Xóa</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="admin-catalog-empty">
                            <h3>Không tìm thấy sản phẩm</h3>
                            <p>Thử đổi từ khóa hoặc danh mục lọc.</p>
                        </div>
                    )}
                </section>

                <p className="admin-catalog-disclaimer">
                    Dữ liệu chỉnh sửa chỉ lưu trong trình duyệt này, chưa đồng bộ với cửa hàng hoặc máy chủ.
                </p>
                <Link to="/admin/products" className="admin-catalog-featured-link">Xem bảng sản phẩm nổi bật →</Link>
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
                    <section className="admin-product-modal" role="dialog" aria-modal="true" aria-labelledby="admin-product-form-title">
                        <div className="admin-product-modal-heading">
                            <div>
                                <span className="admin-dash-date">Danh mục cửa hàng</span>
                                <h2 id="admin-product-form-title">{editingId === null ? "Thêm sản phẩm" : "Chỉnh sửa sản phẩm"}</h2>
                            </div>
                            <button type="button" aria-label="Đóng" onClick={() => setIsDialogOpen(false)}>×</button>
                        </div>
                        {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}
                        <form className="admin-product-form" onSubmit={handleSubmit}>
                            <label>
                                Tên sản phẩm *
                                <input name="name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
                            </label>
                            <div className="admin-product-form-row">
                                <label>
                                    Danh mục *
                                    <select name="category" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} required>
                                        {categoriesData.filter((category) => category.name !== "Tất cả").map((category) => (
                                            <option key={category.id} value={category.name}>{category.name}</option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Giá bán (đ) *
                                    <input name="price" type="number" min="1" step="1000" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} required />
                                </label>
                            </div>
                            <label>
                                Mô tả
                                <input name="desc" value={draft.desc} onChange={(event) => setDraft({ ...draft, desc: event.target.value })} />
                            </label>
                            <label>
                                Đường dẫn hình ảnh *
                                <input name="image" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="/images/products/..." required />
                            </label>
                            <label>
                                Nhãn hiển thị
                                <input name="badge" value={draft.badge} onChange={(event) => setDraft({ ...draft, badge: event.target.value })} placeholder="Ví dụ: MỚI, BÁN CHẠY" />
                            </label>
                            <div className="admin-product-form-actions">
                                <button type="button" className="secondary" onClick={() => setIsDialogOpen(false)}>Hủy</button>
                                <button type="submit" className="primary">{editingId === null ? "Thêm sản phẩm" : "Lưu thay đổi"}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

export default AdminProductManagement;
