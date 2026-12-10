import { Link } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { adminOrdersData } from "../data/adminOrders";
import { adminProductsData } from "../data/adminProducts";

const weeklyRevenue = [
    { day: "T2", value: 38, revenue: "5,7 triệu" },
    { day: "T3", value: 52, revenue: "7,8 triệu" },
    { day: "T4", value: 43, revenue: "6,5 triệu" },
    { day: "T5", value: 68, revenue: "10,2 triệu" },
    { day: "T6", value: 56, revenue: "8,4 triệu" },
    { day: "T7", value: 83, revenue: "12,5 triệu" },
    { day: "CN", value: 72, revenue: "10,8 triệu" },
];

const metrics = [
    { label: "Tổng doanh thu", value: "128.450.000đ", change: "+12,8%", icon: "revenue" },
    { label: "Đơn hàng", value: "86", change: "+8,2%", icon: "orders" },
    { label: "Khách hàng", value: "54", change: "+6,4%", icon: "customers" },
    { label: "Sản phẩm", value: String(productsData.length), change: "Đang kinh doanh", icon: "products" },
];

function AdminDashboard() {
    const formattedDate = new Intl.DateTimeFormat("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(new Date());

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="overview" />

            <main className="admin-dash-main" id="overview">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">{formattedDate}</span>
                        <h1>Tổng quan</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Dữ liệu minh họa</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-metrics" aria-label="Chỉ số cửa hàng">
                    {metrics.map((metric) => (
                        <article className="admin-dash-metric" key={metric.label}>
                            <div className="admin-dash-metric-top">
                                <span>{metric.label}</span>
                                <span className="admin-dash-metric-icon"><AdminIcon name={metric.icon} /></span>
                            </div>
                            <strong className="admin-dash-metric-value">{metric.value}</strong>
                            <small className={metric.change.startsWith("+") ? "positive" : ""}>
                                {metric.change.startsWith("+") && <span aria-hidden="true">↗ </span>}
                                {metric.change}
                                {metric.change.startsWith("+") && <span> so với tháng trước</span>}
                            </small>
                        </article>
                    ))}
                </section>

                <section className="admin-dash-panel admin-dash-revenue" id="analytics">
                    <div className="admin-dash-panel-heading">
                        <div>
                            <h2>Doanh thu</h2>
                            <p>Thống kê doanh thu trong 7 ngày gần nhất</p>
                        </div>
                        <div className="admin-dash-panel-actions">
                            <span className="admin-dash-period">7 ngày gần nhất</span>
                            <Link to="/admin/reports" className="admin-dash-view-all">Xem báo cáo →</Link>
                        </div>
                    </div>
                    <div className="admin-dash-chart">
                        <div className="admin-dash-chart-scale" aria-hidden="true">
                            <span>15tr</span><span>10tr</span><span>5tr</span><span>0</span>
                        </div>
                        <div className="admin-dash-bars" role="img" aria-label="Biểu đồ doanh thu 7 ngày gần nhất">
                            {weeklyRevenue.map((item) => (
                                <div className="admin-dash-bar-column" key={item.day}>
                                    <div className="admin-dash-bar-track">
                                        <span className="admin-dash-bar" style={{ height: `${item.value}%` }} title={`${item.day}: ${item.revenue}`} />
                                    </div>
                                    <small>{item.day}</small>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <div className="admin-dash-lower-grid">
                    <section className="admin-dash-panel admin-dash-orders" id="orders">
                        <div className="admin-dash-panel-heading">
                            <div>
                                <h2>Đơn hàng gần đây</h2>
                                <p>Các đơn hàng mới nhất của cửa hàng</p>
                            </div>
                            <Link to="/admin/orders" className="admin-dash-view-all">Xem tất cả ({adminOrdersData.length}) →</Link>
                        </div>
                        <div className="admin-dash-table-wrap">
                            <table>
                                <thead>
                                    <tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái</th></tr>
                                </thead>
                                <tbody>
                                    {adminOrdersData.map((order) => (
                                        <tr key={order.id}>
                                            <td><Link className="admin-order-code-link" to={`/admin/orders/${order.id}`}><strong>#{order.id}</strong></Link><small>{order.date}</small></td>
                                            <td>{order.customer.name}</td>
                                            <td>{order.items.reduce((total, item) => {
                                                const product = productsData.find((entry) => entry.id === item.productId);
                                                return total + product.price * item.quantity;
                                            }, 0).toLocaleString("vi-VN")}đ</td>
                                            <td><span className={`admin-dash-status ${order.tone}`}>{order.status}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="admin-dash-panel admin-dash-products" id="products">
                        <div className="admin-dash-panel-heading">
                            <div>
                                <h2>Sản phẩm nổi bật</h2>
                                <p>Bán chạy trong tháng này</p>
                            </div>
                        </div>
                        <div className="admin-dash-product-list">
                            {adminProductsData.map((item) => {
                                const product = productsData.find((entry) => entry.id === item.productId);
                                return (
                                    <article className="admin-dash-product" key={item.productId}>
                                        <img src={product.image} alt="" />
                                        <span><strong>{product.name}</strong><small>{product.category}</small></span>
                                        <b>{item.sold}<small>đã bán</small></b>
                                    </article>
                                );
                            })}
                        </div>
                        <Link to="/admin/products" className="admin-dash-products-link">Xem bảng xếp hạng <span aria-hidden="true">→</span></Link>
                    </section>
                </div>
            </main>
        </div>
    );
}

export function AdminSidebar({ activeSection }) {
    return (
        <aside className="admin-dash-sidebar">
            <Link to="/" className="admin-dash-brand">
                <span className="admin-dash-brand-mark" aria-hidden="true">⚙</span>
                <span>BikeTrend<small>ADMIN</small></span>
            </Link>

            <div className="admin-dash-nav-label">MENU</div>
            <nav className="admin-dash-nav" aria-label="Điều hướng admin">
                <Link className={activeSection === "overview" ? "active" : ""} to="/admin">
                    <AdminIcon name="overview" />
                    Tổng quan
                </Link>
                <Link className={activeSection === "orders" ? "active" : ""} to="/admin/orders">
                    <AdminIcon name="orders" />
                    Quản lý đơn hàng
                </Link>
                <Link className={activeSection === "users" ? "active" : ""} to="/admin/users">
                    <AdminIcon name="customers" />
                    Quản lý người dùng
                </Link>
                <Link className={activeSection === "catalog" ? "active" : ""} to="/admin/products/manage">
                    <AdminIcon name="products" />
                    Quản lý sản phẩm
                </Link>
                <Link className={activeSection === "categories" ? "active" : ""} to="/admin/categories">
                    <AdminIcon name="products" />
                    Quản lý danh mục
                </Link>
                <Link className={activeSection === "promotions" ? "active" : ""} to="/admin/promotions">
                    <AdminIcon name="promotions" />
                    Quản lý khuyến mãi
                </Link>
                <Link className={activeSection === "inventory" ? "active" : ""} to="/admin/inventory">
                    <AdminIcon name="inventory" />
                    Quản lý kho
                </Link>
                <Link className={activeSection === "journal" ? "active" : ""} to="/admin/journal">
                    <AdminIcon name="journal" />
                    Quản lý bài viết
                </Link>
                <Link className={activeSection === "products" ? "active" : ""} to="/admin/products">
                    <AdminIcon name="products" />
                    Sản phẩm nổi bật
                </Link>
                <Link className={activeSection === "reports" ? "active" : ""} to="/admin/reports">
                    <AdminIcon name="reports" />
                    Báo cáo thống kê
                </Link>
            </nav>

            <div className="admin-dash-sidebar-bottom">
                <div className="admin-dash-user">
                    <span className="admin-dash-user-avatar">A</span>
                    <span><strong>Quản trị viên</strong><small>Quản lý cửa hàng</small></span>
                </div>
                <Link to="/" className="admin-dash-store-link">
                    <AdminIcon name="store" />
                    Về cửa hàng
                    <span aria-hidden="true">↗</span>
                </Link>
            </div>
        </aside>
    );
}

function AdminIcon({ name }) {
    const paths = {
        overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
        orders: <><path d="M6 3.5h8l4 4V21H6z" /><path d="M14 3.5V8h4M9 12h6M9 16h6" /></>,
        products: <><path d="m3 7 9-4 9 4-9 4z" /><path d="M3 7v10l9 4 9-4V7M12 11v10" /></>,
        promotions: <><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="9" /></>,
        inventory: <><path d="M4 5h16v14H4z" /><path d="M8 9h8M8 13h8M8 17h4" /></>,
        journal: <><path d="M5 4h14v16H5z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
        revenue: <><path d="M3 17 9 11l4 4 8-9" /><path d="M15 6h6v6" /></>,
        customers: <><circle cx="9" cy="8" r="3" /><path d="M3 20c.5-3 2.5-5 6-5s5.5 2 6 5M16 5.5a3 3 0 0 1 0 5.8M18 15c1.8.8 2.8 2.4 3 5" /></>,
        store: <><path d="M3 10h18l-1.5-6h-15z" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
        reports: <><path d="M4 19V5M4 19h17" /><path d="M8 15v-4M13 15V7M18 15V9" /></>,
    };

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            {paths[name] || paths.overview}
        </svg>
    );
}

export default AdminDashboard;
