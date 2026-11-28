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

function AdminOrders() {
    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="orders" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Quản lý cửa hàng</span>
                        <h1>Đơn hàng gần đây</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Dữ liệu minh họa</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-orders-summary">
                    <div>
                        <strong>{adminOrdersData.length}</strong>
                        <span>đơn hàng gần đây</span>
                    </div>
                    <Link to="/admin" className="admin-orders-back">← Quay lại tổng quan</Link>
                </section>

                <section className="admin-dash-panel admin-orders-table-panel">
                    <div className="admin-dash-panel-heading">
                        <div>
                            <h2>Danh sách đơn hàng</h2>
                            <p>Chọn mã đơn hoặc nút chi tiết để xem thông tin đầy đủ.</p>
                        </div>
                    </div>
                    <div className="admin-dash-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Mã đơn</th>
                                    <th>Khách hàng</th>
                                    <th>Sản phẩm</th>
                                    <th>Ngày đặt</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {adminOrdersData.map((order) => {
                                    const productNames = order.items.map((item) =>
                                        productsData.find((product) => product.id === item.productId).name
                                    );

                                    return (
                                        <tr key={order.id}>
                                            <td>
                                                <Link className="admin-order-code-link" to={`/admin/orders/${order.id}`}>
                                                    <strong>#{order.id}</strong>
                                                </Link>
                                            </td>
                                            <td>{order.customer.name}</td>
                                            <td>{productNames.join(", ")}</td>
                                            <td>{order.date}</td>
                                            <td>{getOrderTotal(order).toLocaleString("vi-VN")}đ</td>
                                            <td><span className={`admin-dash-status ${order.tone}`}>{order.status}</span></td>
                                            <td>
                                                <Link className="admin-orders-detail-link" to={`/admin/orders/${order.id}`}>
                                                    Chi tiết <span aria-hidden="true">→</span>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default AdminOrders;
