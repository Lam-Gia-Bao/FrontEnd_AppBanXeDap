import { useState } from "react";
import { loadAdminCatalogProducts } from "../data/adminCatalog";
import { loadAdminCategories } from "../data/adminCategories";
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

function normalizeProductSearch(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function AdminInventory() {
    const [products] = useState(loadAdminCatalogProducts);
    const [categories] = useState(loadAdminCategories);
    const [inventory, setInventory] = useState(() => loadInventory(products));
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Tất cả");
    const [stockDrafts, setStockDrafts] = useState(() => Object.fromEntries(
        products.map((product) => [product.id, String(inventory[product.id])])
    ));
    const [sortConfig, setSortConfig] = useState(null);
    const [notice, setNotice] = useState("");
    const [isRestockOpen, setIsRestockOpen] = useState(false);
    const [restockSearch, setRestockSearch] = useState("");
    const [selectedRestockProduct, setSelectedRestockProduct] = useState(null);
    const [restockQuantity, setRestockQuantity] = useState("");
    const [restockItems, setRestockItems] = useState([]);
    const [restockNotice, setRestockNotice] = useState("");
    const [isRestockConfirmOpen, setIsRestockConfirmOpen] = useState(false);
    const [restockResult, setRestockResult] = useState(null);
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
    const normalizedRestockSearch = normalizeProductSearch(restockSearch.trim());
    const restockSuggestions = normalizedRestockSearch && !selectedRestockProduct
        ? products.filter((product) => {
            const productId = String(product.id);
            const stockId = `sp-${String(product.id).padStart(3, "0")}`;
            return normalizeProductSearch(product.name).includes(normalizedRestockSearch)
                || normalizeProductSearch(productId).includes(normalizedRestockSearch)
                || normalizeProductSearch(stockId).includes(normalizedRestockSearch);
        })
        : [];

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

    function openRestockDialog() {
        setRestockSearch("");
        setSelectedRestockProduct(null);
        setRestockQuantity("");
        setRestockItems([]);
        setRestockNotice("");
        setIsRestockConfirmOpen(false);
        setRestockResult(null);
        setIsRestockOpen(true);
    }

    function handleAddRestockItem(event) {
        event.preventDefault();
        const quantity = Number(restockQuantity);
        if (!selectedRestockProduct) {
            setRestockNotice("Vui lòng chọn sản phẩm từ danh sách.");
            return;
        }
        if (!restockQuantity.trim() || !Number.isSafeInteger(quantity) || quantity <= 0) {
            setRestockNotice("Số lượng nhập phải là số nguyên lớn hơn 0.");
            return;
        }

        const existingItem = restockItems.find((item) => item.productId === selectedRestockProduct.id);
        const combinedQuantity = (existingItem?.quantity ?? 0) + quantity;
        if (!Number.isSafeInteger(combinedQuantity)) {
            setRestockNotice("Tổng số lượng nhập cho sản phẩm này vượt quá giới hạn cho phép.");
            return;
        }
        setRestockItems((currentItems) => existingItem
            ? currentItems.map((item) => item.productId === selectedRestockProduct.id
                ? { ...item, quantity: combinedQuantity }
                : item)
            : [...currentItems, { productId: selectedRestockProduct.id, quantity }]);
        setRestockSearch("");
        setSelectedRestockProduct(null);
        setRestockQuantity("");
        setRestockNotice("");
    }

    function handleRestockConfirm() {
        if (restockItems.length === 0) {
            setRestockNotice("Hãy thêm ít nhất một sản phẩm vào danh sách nhập.");
            return;
        }

        setIsRestockConfirmOpen(true);
    }

    function commitRestock() {
        setIsRestockConfirmOpen(false);
        const updatedInventory = { ...inventory };
        for (const item of restockItems) {
            const nextQuantity = updatedInventory[item.productId] + item.quantity;
            if (!Number.isSafeInteger(nextQuantity)) {
                setRestockResult({
                    status: "error",
                    message: "Số lượng nhập vượt quá giới hạn cho phép. Tồn kho chưa được thay đổi.",
                });
                return;
            }
            updatedInventory[item.productId] = nextQuantity;
        }

        try {
            localStorage.setItem(inventoryStorageKey, JSON.stringify(updatedInventory));
        } catch {
            setRestockResult({
                status: "error",
                message: "Không thể lưu tồn kho. Vui lòng kiểm tra dung lượng trình duyệt. Tồn kho chưa được cập nhật.",
            });
            return;
        }

        setInventory(updatedInventory);
        setStockDrafts((currentDrafts) => {
            const updatedDrafts = { ...currentDrafts };
            for (const item of restockItems) {
                updatedDrafts[item.productId] = String(updatedInventory[item.productId]);
            }
            return updatedDrafts;
        });
        setIsRestockOpen(false);
        setNotice("Đã nhập hàng và cập nhật số lượng tồn kho.");
        setRestockResult({
            status: "success",
            message: `Đã nhập thành công ${restockItems.length} loại sản phẩm và cập nhật tồn kho.`,
        });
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
                        <button className="admin-catalog-add-button" type="button" onClick={openRestockDialog}>
                            <span aria-hidden="true">+</span> Nhập hàng
                        </button>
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
                                {categories.map((category) => (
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

            {isRestockOpen && (
                <div
                    className="admin-product-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsRestockOpen(false);
                        }
                    }}
                >
                    <section className="admin-product-modal admin-restock-modal" role="dialog" aria-modal="true" aria-labelledby="admin-restock-title">
                        <div className="admin-product-modal-heading">
                            <div>
                                <span className="admin-dash-date">Quản lý kho</span>
                                <h2 id="admin-restock-title">Nhập hàng</h2>
                            </div>
                            <button type="button" aria-label="Đóng" onClick={() => setIsRestockOpen(false)}>×</button>
                        </div>

                        <form className="admin-product-form" onSubmit={handleAddRestockItem}>
                            <label className="admin-restock-product-search">
                                Mã hoặc tên sản phẩm
                                <input
                                    type="search"
                                    value={restockSearch}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        const normalizedValue = value.trim().toLowerCase();
                                        const productById = products.find((product) =>
                                            String(product.id) === normalizedValue
                                            || `sp-${String(product.id).padStart(3, "0")}` === normalizedValue
                                        );
                                        setRestockSearch(value);
                                        setSelectedRestockProduct(productById ?? null);
                                    }}
                                    placeholder="Nhập mã SP hoặc tên sản phẩm..."
                                    autoComplete="off"
                                />
                            </label>

                            {restockSuggestions.length > 0 && (
                                <div className="admin-restock-suggestions" role="listbox" aria-label="Sản phẩm phù hợp">
                                    {restockSuggestions.map((product) => (
                                        <button
                                            key={product.id}
                                            type="button"
                                            role="option"
                                            aria-selected="false"
                                            onClick={() => {
                                                setSelectedRestockProduct(product);
                                                setRestockSearch(`SP-${String(product.id).padStart(3, "0")} · ${product.name}`);
                                            }}
                                        >
                                            <img src={product.image} alt="" />
                                            <span>
                                                <strong>{product.name}</strong>
                                                <small>SP-{String(product.id).padStart(3, "0")} · {product.category}</small>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {normalizedRestockSearch && !selectedRestockProduct && restockSuggestions.length === 0 && (
                                <p className="admin-restock-hint">Không tìm thấy sản phẩm phù hợp.</p>
                            )}

                            {selectedRestockProduct && (
                                <>
                                    <p className="admin-restock-selected">
                                        Đã chọn: <strong>{selectedRestockProduct.name}</strong>
                                    </p>
                                    <label>
                                        Số lượng nhập
                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={restockQuantity}
                                            onChange={(event) => setRestockQuantity(event.target.value)}
                                            placeholder="Nhập số lượng"
                                        />
                                    </label>
                                    <div className="admin-product-form-actions">
                                        <button className="primary" type="submit">Thêm vào danh sách</button>
                                    </div>
                                </>
                            )}
                        </form>

                        {restockNotice && <p className="admin-catalog-notice admin-restock-notice" role="status">{restockNotice}</p>}

                        {restockItems.length > 0 && (
                            <div className="admin-restock-list">
                                <h3>Sản phẩm nhập hàng</h3>
                                {restockItems.map((item) => {
                                    const product = products.find((entry) => entry.id === item.productId);
                                    return (
                                        <div className="admin-restock-item" key={item.productId}>
                                            <span><strong>{product.name}</strong><small>SP-{String(product.id).padStart(3, "0")}</small></span>
                                            <b>{item.quantity.toLocaleString("vi-VN")} sản phẩm</b>
                                            <button
                                                type="button"
                                                aria-label={`Xóa ${product.name} khỏi danh sách nhập`}
                                                onClick={() => setRestockItems((currentItems) =>
                                                    currentItems.filter((entry) => entry.productId !== item.productId)
                                                )}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    );
                                })}
                                <div className="admin-product-form-actions">
                                    <button type="button" className="secondary" onClick={() => setIsRestockOpen(false)}>Hủy</button>
                                    <button type="button" className="primary" onClick={handleRestockConfirm}>Nhập hàng</button>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            )}

            {isRestockConfirmOpen && (
                <div className="admin-product-modal-backdrop admin-restock-feedback-backdrop">
                    <section className="admin-restock-feedback" role="dialog" aria-modal="true" aria-labelledby="admin-restock-confirm-title">
                        <span className="admin-restock-feedback-icon" aria-hidden="true">?</span>
                        <h2 id="admin-restock-confirm-title">Xác nhận nhập hàng</h2>
                        <p>
                            Bạn sắp nhập {restockItems.length} loại sản phẩm
                            {" "}({restockItems.reduce((total, item) => total + item.quantity, 0).toLocaleString("vi-VN")} sản phẩm).
                            Số lượng sẽ được cộng vào tồn kho hiện tại.
                        </p>
                        <div className="admin-product-form-actions">
                            <button type="button" className="secondary" onClick={() => setIsRestockConfirmOpen(false)}>Quay lại</button>
                            <button type="button" className="primary" onClick={commitRestock}>Xác nhận nhập</button>
                        </div>
                    </section>
                </div>
            )}

            {restockResult && (
                <div className="admin-product-modal-backdrop admin-restock-feedback-backdrop">
                    <section
                        className={`admin-restock-feedback ${restockResult.status}`}
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="admin-restock-result-title"
                    >
                        <span className="admin-restock-feedback-icon" aria-hidden="true">
                            {restockResult.status === "success" ? "✓" : "!"}
                        </span>
                        <h2 id="admin-restock-result-title">
                            {restockResult.status === "success" ? "Nhập hàng thành công" : "Nhập hàng thất bại"}
                        </h2>
                        <p>{restockResult.message}</p>
                        <div className="admin-product-form-actions">
                            <button
                                type="button"
                                className="primary"
                                onClick={() => setRestockResult(null)}
                            >
                                Đóng
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default AdminInventory;
