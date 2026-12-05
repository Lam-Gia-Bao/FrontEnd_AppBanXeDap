import { useState } from "react";
import { loadAdminCatalogProducts } from "../data/adminCatalog";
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
    const [stockDrafts, setStockDrafts] = useState(() => Object.fromEntries(
        products.map((product) => [product.id, String(inventory[product.id])])
    ));
    const [notice, setNotice] = useState("");
    const totalStock = Object.values(inventory).reduce((total, quantity) => total + quantity, 0);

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
                            <p>{products.length} sản phẩm · {totalStock.toLocaleString("vi-VN")} sản phẩm trong kho</p>
                        </div>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    <div className="admin-dash-table-wrap admin-catalog-table-wrap admin-inventory-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Sản phẩm</th>
                                    <th>Mã</th>
                                    <th>Danh mục</th>
                                    <th>Số lượng tồn</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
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
                </section>

                <p className="admin-catalog-disclaimer">
                    Số lượng ban đầu là 0. Dữ liệu tồn kho chỉ lưu trên trình duyệt này, chưa đồng bộ với máy chủ.
                </p>
            </main>
        </div>
    );
}

export default AdminInventory;
