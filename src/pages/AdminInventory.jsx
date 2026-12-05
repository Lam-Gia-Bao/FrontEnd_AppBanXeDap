import { useState } from "react";
import { loadAdminCatalogProducts } from "../data/adminCatalog";
import { categoriesData } from "../data/bikesData";
import { AdminSidebar } from "./AdminDashboard.jsx";

const inventoryStorageKey = "bikeTrendAdminInventory";

function loadInventory(products) {
    const savedInventory = localStorage.getItem(inventoryStorageKey);
    const parsedInventory = savedInventory ? JSON.parse(savedInventory) : {};
    if (!parsedInventory || typeof parsedInventory !== "object" || Array.isArray(parsedInventory)) {
        throw new Error("Dữ liệu tồn kho trong trình duyệt không hợp lệ.");
    }

    return Object.fromEntries(products.map((product) => {
        const quantity = parsedInventory[product.id];
        if (quantity === undefined) {
            return [product.id, 0];
        }
        if (!Number.isSafeInteger(quantity) || quantity < 0) {
            throw new Error(`Số lượng tồn kho của sản phẩm "${product.name}" không hợp lệ.`);
        }
        return [product.id, quantity];
    }));
}

function AdminInventory() {
    const [products] = useState(loadAdminCatalogProducts);
    const [inventory, setInventory] = useState(() => loadInventory(products));
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Tất cả");
    const [stockDrafts, setStockDrafts] = useState(() => Object.fromEntries(
        products.map((product) => [product.id, String(inventory[product.id])])
    ));
    const [sortConfig, setSortConfig] = useState(null);
    const [notice, setNotice] = useState("");
    const sortableColumns = [
        { key: "id", label: "Mã SP", getValue: (product) => product.id },
        { key: "quantity", label: "Số lượng tồn", getValue: (product) => inventory[product.id] },
    ];
    const keyword = searchTerm.trim().toLowerCase();
    const filteredProducts = products.filter((product) => {
        const matchesKeyword = !keyword || [product.name, product.category, product.desc]
            .some((value) => value.toLowerCase().includes(keyword));
        const matchesCategory = selectedCategory === "Tất cả" || product.category === selectedCategory;
        return matchesKeyword && matchesCategory;
    });
    const displayedProducts = sortConfig
        ? [...filteredProducts].sort((firstProduct, secondProduct) => {
            const column = sortableColumns.find((entry) => entry.key === sortConfig.key);
            return (column.getValue(firstProduct) - column.getValue(secondProduct))
                * (sortConfig.direction === "asc" ? 1 : -1);
        })
        : filteredProducts;
    const totalStock = Object.values(inventory).reduce((total, quantity) => total + quantity, 0);

    function handleSort(columnKey) {
        setSortConfig((currentSort) => {
            if (!currentSort || currentSort.key !== columnKey) {
                return { key: columnKey, direction: "asc" };
            }
            if (currentSort.direction === "asc") {
                return { key: columnKey, direction: "desc" };
            }
            return null;
        });
    }

    function renderSortHeader(column) {
        return (
            <th
                key={column.key}
                aria-sort={sortConfig?.key === column.key
                    ? sortConfig.direction === "asc" ? "ascending" : "descending"
                    : "none"}
            >
                <button
                    type="button"
                    className="admin-orders-sort-button"
                    onClick={() => handleSort(column.key)}
                >
                    {column.label}
                    <span aria-hidden="true">
                        {sortConfig?.key === column.key
                            ? sortConfig.direction === "asc" ? "↑" : "↓"
                            : "↕"}
                    </span>
                </button>
            </th>
        );
    }

    function handleStockSave(product) {
        const value = stockDrafts[product.id].trim();
        const quantity = Number(value);
        if (!value || !Number.isSafeInteger(quantity) || quantity < 0) {
            setNotice("Vui lòng nhập số lượng tồn là số nguyên không âm.");
            return;
        }

        const updatedInventory = { ...inventory, [product.id]: quantity };
        try {
            localStorage.setItem(inventoryStorageKey, JSON.stringify(updatedInventory));
        } catch {
            setNotice("Không thể lưu tồn kho. Vui lòng kiểm tra dung lượng trình duyệt.");
            return;
        }

        setInventory(updatedInventory);
        setStockDrafts((currentDrafts) => ({ ...currentDrafts, [product.id]: String(quantity) }));
        setNotice(`Đã cập nhật tồn kho cho "${product.name}".`);
    }

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="inventory" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Quản lý cửa hàng</span>
                        <h1>Quản lý kho</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Lưu trên trình duyệt</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-panel admin-catalog-panel admin-inventory-panel">
                    <div className="admin-catalog-toolbar">
                        <div>
                            <h2>Tồn kho sản phẩm</h2>
                            <p>{filteredProducts.length} / {products.length} sản phẩm · {totalStock.toLocaleString("vi-VN")} sản phẩm trong kho</p>
                        </div>
                    </div>

                    <div className="admin-catalog-filters admin-inventory-filters">
                        <label className="admin-catalog-search">
                            <span className="sr-only">Tìm sản phẩm trong kho</span>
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
                            <select
                                value={selectedCategory}
                                onChange={(event) => setSelectedCategory(event.target.value)}
                            >
                                {categoriesData.map((category) => (
                                    <option key={category.id} value={category.name}>{category.name}</option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    {filteredProducts.length > 0 ? (
                        <div className="admin-dash-table-wrap admin-catalog-table-wrap admin-inventory-table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Sản phẩm</th>
                                        {renderSortHeader(sortableColumns[0])}
                                        <th>Danh mục</th>
                                        {renderSortHeader(sortableColumns[1])}
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedProducts.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="admin-catalog-product">
                                                    <img src={product.image} alt="" />
                                                    <span>
                                                        <strong>{product.name}</strong>
                                                        <small>{product.desc}</small>
                                                    </span>
                                                </div>
                                            </td>
                                            <td>SP-{String(product.id).padStart(3, "0")}</td>
                                            <td>{product.category}</td>
                                            <td>
                                                <label className="admin-inventory-quantity">
                                                    <span className="sr-only">Số lượng tồn của {product.name}</span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        value={stockDrafts[product.id]}
                                                        onChange={(event) => setStockDrafts((currentDrafts) => ({
                                                            ...currentDrafts,
                                                            [product.id]: event.target.value,
                                                        }))}
                                                    />
                                                    <span>sản phẩm</span>
                                                </label>
                                            </td>
                                            <td>
                                                <button
                                                    className="admin-catalog-add-button admin-inventory-save"
                                                    type="button"
                                                    onClick={() => handleStockSave(product)}
                                                >
                                                    Cập nhật
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="admin-catalog-empty">
                            <h3>Không tìm thấy sản phẩm</h3>
                            <p>Thử đổi từ khóa tìm kiếm.</p>
                        </div>
                    )}
                </section>

                <p className="admin-catalog-disclaimer">
                    Số lượng ban đầu là 0. Dữ liệu tồn kho chỉ lưu trên trình duyệt này, chưa đồng bộ với máy chủ.
                </p>
            </main>
        </div>
    );
}

export default AdminInventory;
