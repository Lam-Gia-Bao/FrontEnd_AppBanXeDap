import { useState } from "react";
import { Link } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { adminOrdersData } from "../data/adminOrders";
import { AdminSidebar } from "./AdminDashboard.jsx";

function getOrderTotal(order) {
    return order.items.reduce((total, item) => {
        const product = productsData.find((entry) => entry.id === item.productId);
        return total + product.price * item.quantity;
    }, 0);
}

function getOrderProductNames(order) {
    return order.items.map((item) =>
        productsData.find((product) => product.id === item.productId)?.name ?? ""
    ).join(", ");
}

function getNameSortValue(name) {
    return name.trim().split(/\s+/).reverse().join(" ");
}

function getOrderProductSortValue(order) {
    return order.items.map((item) => {
        const productName = productsData.find((product) => product.id === item.productId)?.name ?? "";
        return getNameSortValue(productName);
    }).join(", ");
}

function getDateSortValue(date) {
    const [day, month, year] = date.split("/").map(Number);
    return new Date(year, month - 1, day).getTime();
}

function normalizeSearchText(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .toLocaleLowerCase("vi");
}

function AdminOrders() {
    const [sortConfig, setSortConfig] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const sortableColumns = [
        { key: "id", label: "Mã đơn", getValue: (order) => order.id },
        { key: "customer", label: "Khách hàng", getValue: (order) => getNameSortValue(order.customer.name) },
        { key: "product", label: "Sản phẩm", getValue: getOrderProductSortValue },
        { key: "date", label: "Ngày đặt", getValue: (order) => getDateSortValue(order.date) },
        { key: "total", label: "Tổng tiền", getValue: getOrderTotal },
        { key: "status", label: "Trạng thái", getValue: (order) => order.status },
    ];
    const normalizedSearchTerm = normalizeSearchText(searchTerm.trim());
    const filteredOrders = normalizedSearchTerm
        ? adminOrdersData.filter((order) => {
            const searchableValues = [
                order.id,
                `#${order.id}`,
                order.customer.name,
                getOrderProductNames(order),
                order.date,
            ];
            return searchableValues.some((value) =>
                normalizeSearchText(value).includes(normalizedSearchTerm)
            );
        })
        : adminOrdersData;
    const displayedOrders = sortConfig
        ? [...filteredOrders].sort((firstOrder, secondOrder) => {
            const column = sortableColumns.find((entry) => entry.key === sortConfig.key);
            const firstValue = column.getValue(firstOrder);
            const secondValue = column.getValue(secondOrder);
            const comparison = typeof firstValue === "string"
                ? firstValue.localeCompare(secondValue, "vi", { numeric: true, sensitivity: "base" })
                : firstValue - secondValue;

            return sortConfig.direction === "asc" ? comparison : -comparison;
        })
        : adminOrdersData;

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

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="orders" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Quản lý cửa hàng</span>
                        <h1>Quản lý đơn hàng</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Dữ liệu minh họa</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-orders-summary">
                    <div>
                        <strong>{filteredOrders.length}</strong>
                        <span>{normalizedSearchTerm ? "đơn hàng phù hợp" : "đơn hàng gần đây"}</span>
                    </div>
                    <Link to="/admin" className="admin-orders-back">← Quay lại tổng quan</Link>
                </section>

                <section className="admin-dash-panel admin-orders-table-panel">
                    <div className="admin-dash-panel-heading">
                        <div>
                            <h2>Danh sách đơn hàng</h2>
                            <p>Nhấn tiêu đề cột để sắp xếp tăng dần, giảm dần hoặc trở về thứ tự mặc định.</p>
                        </div>
                    </div>
                    <div className="admin-catalog-filters admin-orders-filters">
                        <label className="admin-catalog-search">
                            <span className="sr-only">Tìm kiếm đơn hàng</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Tìm theo mã đơn, khách hàng, sản phẩm, ngày đặt..."
                            />
                        </label>
                    </div>
                    <div className="admin-dash-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    {sortableColumns.map((column) => (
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
                                    ))}
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayedOrders.length > 0 ? displayedOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <Link className="admin-order-code-link" to={`/admin/orders/${order.id}`}>
                                                <strong>#{order.id}</strong>
                                            </Link>
                                        </td>
                                        <td>{order.customer.name}</td>
                                        <td>{getOrderProductNames(order)}</td>
                                        <td>{order.date}</td>
                                        <td>{getOrderTotal(order).toLocaleString("vi-VN")}đ</td>
                                        <td><span className={`admin-dash-status ${order.tone}`}>{order.status}</span></td>
                                        <td>
                                            <Link className="admin-orders-detail-link" to={`/admin/orders/${order.id}`}>
                                                Chi tiết <span aria-hidden="true">→</span>
                                            </Link>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={7} className="admin-orders-empty">Không tìm thấy đơn hàng phù hợp.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default AdminOrders;
