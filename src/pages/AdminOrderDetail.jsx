import { Link, useParams } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { adminOrdersData } from "../data/adminOrders";
import { AdminSidebar } from "./AdminDashboard.jsx";

function AdminOrderDetail() {
    const { orderId } = useParams();
    const order = adminOrdersData.find((item) => item.id === orderId);

    if (!order) {
        return (
            <div className="admin-dash">
                <AdminSidebar activeSection="orders" />
                <main className="admin-dash-main">
                    <Link to="/admin/orders" className="admin-order-back">← Quay lại danh sách đơn hàng</Link>
                    <section className="admin-dash-panel admin-order-not-found">
                        <h1>Không tìm thấy đơn hàng</h1>
                        <p>Mã đơn hàng này không có trong dữ liệu hiện tại.</p>
                        <Link to="/admin" className="admin-order-primary-link">Về trang tổng quan</Link>
                    </section>
                </main>
            </div>
        );
    }

    const items = order.items.map((item) => ({
        ...item,
        product: productsData.find((product) => product.id === item.productId),
    }));
    const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
    const isPending = order.tone === "pending";
    const isProcessing = order.tone === "processing";
    const isComplete = order.tone === "complete";
    const timeline = [
        { title: "Đơn hàng được tạo", detail: order.date, state: "done" },
        {
            title: "Xác nhận đơn hàng",
            detail: isPending ? "Đang chờ cửa hàng xác nhận" : "Đơn hàng đã được xác nhận",
            state: isPending ? "current" : "done",
        },
        {
            title: "Đang xử lý đơn hàng",
            detail: isProcessing ? "Sản phẩm đang được chuẩn bị" : isComplete ? "Đã hoàn tất xử lý" : "Chờ xác nhận đơn hàng",
            state: isProcessing ? "current" : isComplete ? "done" : "upcoming",
        },
        {
            title: "Giao hàng thành công",
            detail: isComplete ? "Đơn hàng đã được giao" : "Chưa hoàn tất",
            state: isComplete ? "done" : "upcoming",
        },
    ];

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="orders" />
            <main className="admin-dash-main admin-order-main">
                <Link to="/admin/orders" className="admin-order-back">← Quay lại danh sách đơn hàng</Link>
                <header className="admin-dash-topbar admin-order-topbar">
                    <div>
                        <span className="admin-dash-date">Quản lý đơn hàng / #{order.id}</span>
                        <h1>Chi tiết đơn hàng</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Dữ liệu minh họa</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-order-summary admin-dash-panel">
                    <div>
                        <span className="admin-order-label">Mã đơn hàng</span>
                        <strong className="admin-order-code">#{order.id}</strong>
                        <span className="admin-order-date">Đặt ngày {order.date}</span>
                    </div>
                    <span className={`admin-dash-status ${order.tone}`}>{order.status}</span>
                </section>

                <div className="admin-order-grid">
                    <div className="admin-order-main-column">
                        <section className="admin-dash-panel admin-order-card">
                            <div className="admin-order-card-heading">
                                <div>
                                    <h2>Sản phẩm trong đơn</h2>
                                    <p>{items.length} sản phẩm</p>
                                </div>
                            </div>
                            <div className="admin-order-items">
                                {items.map((item) => (
                                    <article className="admin-order-item" key={item.product.id}>
                                        <img src={item.product.image} alt={item.product.name} />
                                        <div className="admin-order-item-info">
                                            <strong>{item.product.name}</strong>
                                            <small>{item.product.category} · SL: {item.quantity}</small>
                                        </div>
                                        <div className="admin-order-item-price">
                                            <strong>{(item.product.price * item.quantity).toLocaleString("vi-VN")}đ</strong>
                                            <small>{item.product.priceFormatted} / sản phẩm</small>
                                        </div>
                                    </article>
                                ))}
                            </div>
                            <div className="admin-order-totals">
                                <div><span>Tạm tính</span><strong>{subtotal.toLocaleString("vi-VN")}đ</strong></div>
                                <div><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
                                <div><span>Khuyến mãi</span><strong>0đ</strong></div>
                                <div className="admin-order-grand-total">
                                    <span>Tổng thanh toán</span>
                                    <strong>{subtotal.toLocaleString("vi-VN")}đ</strong>
                                </div>
                            </div>
                        </section>

                        <section className="admin-dash-panel admin-order-card">
                            <div className="admin-order-card-heading">
                                <div>
                                    <h2>Lịch sử đơn hàng</h2>
                                    <p>Cập nhật trạng thái xử lý</p>
                                </div>
                            </div>
                            <ol className="admin-order-timeline">
                                {timeline.map((step) => (
                                    <li className={`admin-order-timeline-step ${step.state}`} key={step.title}>
                                        <span className="admin-order-timeline-marker" aria-hidden="true" />
                                        <span><strong>{step.title}</strong><small>{step.detail}</small></span>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    </div>

                    <aside className="admin-order-side-column">
                        <section className="admin-dash-panel admin-order-card">
                            <div className="admin-order-card-heading">
                                <h2>Thông tin khách hàng</h2>
                            </div>
                            <dl className="admin-order-info-list">
                                <div><dt>Người nhận</dt><dd>{order.customer.name}</dd></div>
                                <div><dt>Số điện thoại</dt><dd><a href={`tel:${order.customer.phone.replace(/\s/g, "")}`}>{order.customer.phone}</a></dd></div>
                                <div><dt>Email</dt><dd><a href={`mailto:${order.customer.email}`}>{order.customer.email}</a></dd></div>
                                <div><dt>Địa chỉ giao hàng</dt><dd>{order.customer.address}</dd></div>
                            </dl>
                        </section>

                        <section className="admin-dash-panel admin-order-card">
                            <div className="admin-order-card-heading">
                                <h2>Thanh toán</h2>
                            </div>
                            <dl className="admin-order-info-list">
                                <div><dt>Phương thức</dt><dd>{order.paymentMethod}</dd></div>
                                <div><dt>Trạng thái</dt><dd><span className={`admin-dash-status ${order.tone}`}>{order.status}</span></dd></div>
                                <div><dt>Tổng tiền</dt><dd className="admin-order-payment-total">{subtotal.toLocaleString("vi-VN")}đ</dd></div>
                            </dl>
                        </section>
                    </aside>
                </div>
            </main>
        </div>
    );
}

export default AdminOrderDetail;
