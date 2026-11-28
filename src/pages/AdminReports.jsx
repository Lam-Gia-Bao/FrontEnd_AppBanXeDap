import { useState } from "react";
import { Link } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { adminProductsData } from "../data/adminProducts";
import { AdminSidebar } from "./AdminDashboard.jsx";

const reportPeriods = {
    week: {
        label: "7 ngày",
        revenue: 61900000,
        orders: 42,
        customers: 28,
        change: "+9,4%",
        chart: [
            { label: "T2", amount: 5700000 },
            { label: "T3", amount: 7800000 },
            { label: "T4", amount: 6500000 },
            { label: "T5", amount: 10200000 },
            { label: "T6", amount: 8400000 },
            { label: "T7", amount: 12500000 },
            { label: "CN", amount: 10800000 },
        ],
        statuses: [
            { label: "Đã giao", count: 26, tone: "complete" },
            { label: "Đang xử lý", count: 11, tone: "processing" },
            { label: "Chờ xác nhận", count: 5, tone: "pending" },
        ],
    },
    month: {
        label: "30 ngày",
        revenue: 128450000,
        orders: 86,
        customers: 54,
        change: "+12,8%",
        chart: [
            { label: "Tuần 1", amount: 18400000 },
            { label: "Tuần 2", amount: 25600000 },
            { label: "Tuần 3", amount: 32100000 },
            { label: "Tuần 4", amount: 24900000 },
            { label: "Tuần 5", amount: 27450000 },
        ],
        statuses: [
            { label: "Đã giao", count: 56, tone: "complete" },
            { label: "Đang xử lý", count: 21, tone: "processing" },
            { label: "Chờ xác nhận", count: 9, tone: "pending" },
        ],
    },
    year: {
        label: "12 tháng",
        revenue: 1284500000,
        orders: 860,
        customers: 421,
        change: "+18,6%",
        chart: [
            { label: "T1", amount: 76000000 },
            { label: "T2", amount: 82000000 },
            { label: "T3", amount: 91000000 },
            { label: "T4", amount: 88000000 },
            { label: "T5", amount: 103000000 },
            { label: "T6", amount: 97000000 },
            { label: "T7", amount: 110000000 },
            { label: "T8", amount: 105000000 },
            { label: "T9", amount: 117000000 },
            { label: "T10", amount: 129000000 },
            { label: "T11", amount: 160000000 },
            { label: "T12", amount: 126500000 },
        ],
        statuses: [
            { label: "Đã giao", count: 540, tone: "complete" },
            { label: "Đang xử lý", count: 230, tone: "processing" },
            { label: "Chờ xác nhận", count: 90, tone: "pending" },
        ],
    },
};

const categoryShare = [
    { name: "Xe địa hình", percent: 42, tone: "mountain" },
    { name: "Xe đua", percent: 27, tone: "road" },
    { name: "Xe thành phố", percent: 19, tone: "city" },
    { name: "Phụ kiện", percent: 12, tone: "accessory" },
];

const pieColors = {
    complete: "var(--green)",
    processing: "#b6cc43",
    pending: "#d7a64b",
    mountain: "var(--green)",
    road: "#91aa34",
    city: "#bed05e",
    accessory: "#d5df9b",
};

function formatCurrency(amount) {
    return `${amount.toLocaleString("vi-VN")}đ`;
}

function formatCompactCurrency(amount) {
    return `${(amount / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}tr`;
}

function getPieGradient(items, total, getValue, getColor) {
    let offset = 0;
    const segments = items.map((item) => {
        const start = offset;
        offset += (getValue(item) / total) * 100;
        return `${getColor(item)} ${start}% ${offset}%`;
    });
    return `conic-gradient(${segments.join(", ")})`;
}

function AdminReports() {
    const [selectedPeriod, setSelectedPeriod] = useState("month");
    const report = reportPeriods[selectedPeriod];
    const averageOrderValue = Math.round(report.revenue / report.orders);
    const maxRevenue = Math.max(...report.chart.map((item) => item.amount));

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="reports" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Phân tích hiệu quả kinh doanh</span>
                        <h1>Báo cáo thống kê</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Dữ liệu minh họa</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <div className="admin-report-toolbar">
                    <p>Đang xem: <strong>{report.label} gần nhất</strong></p>
                    <div className="admin-report-periods" aria-label="Khoảng thời gian báo cáo">
                        {Object.entries(reportPeriods).map(([period, data]) => (
                            <button
                                type="button"
                                className={selectedPeriod === period ? "active" : ""}
                                aria-pressed={selectedPeriod === period}
                                key={period}
                                onClick={() => setSelectedPeriod(period)}
                            >
                                {data.label}
                            </button>
                        ))}
                    </div>
                </div>

                <section className="admin-dash-metrics admin-report-metrics" aria-label="Chỉ số báo cáo">
                    <article className="admin-dash-metric">
                        <div className="admin-dash-metric-top"><span>Doanh thu</span></div>
                        <strong className="admin-dash-metric-value">{formatCurrency(report.revenue)}</strong>
                        <small className="positive">↗ {report.change} so với kỳ trước</small>
                    </article>
                    <article className="admin-dash-metric">
                        <div className="admin-dash-metric-top"><span>Đơn hàng</span></div>
                        <strong className="admin-dash-metric-value">{report.orders.toLocaleString("vi-VN")}</strong>
                        <small>{report.customers} khách hàng</small>
                    </article>
                    <article className="admin-dash-metric">
                        <div className="admin-dash-metric-top"><span>Giá trị trung bình / đơn</span></div>
                        <strong className="admin-dash-metric-value">{formatCurrency(averageOrderValue)}</strong>
                        <small>Tính theo doanh thu và số đơn</small>
                    </article>
                </section>

                <div className="admin-report-grid">
                    <section className="admin-dash-panel admin-report-revenue">
                        <div className="admin-dash-panel-heading">
                            <div>
                                <h2>Doanh thu theo thời gian</h2>
                                <p>Tổng doanh thu: {formatCurrency(report.revenue)}</p>
                            </div>
                        </div>
                        <div className="admin-report-chart-scroll">
                            <div className="admin-report-chart" role="img" aria-label={`Biểu đồ doanh thu ${report.label} gần nhất`}>
                                {report.chart.map((item) => (
                                    <div className="admin-report-bar-column" key={item.label}>
                                        <span className="admin-report-bar-value">{formatCompactCurrency(item.amount)}</span>
                                        <div className="admin-report-bar-track">
                                            <span
                                                className="admin-report-bar"
                                                style={{ height: `${Math.max(8, (item.amount / maxRevenue) * 100)}%` }}
                                                title={`${item.label}: ${formatCurrency(item.amount)}`}
                                            />
                                        </div>
                                        <small>{item.label}</small>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="admin-dash-panel admin-report-status">
                        <div className="admin-dash-panel-heading">
                            <div>
                                <h2>Trạng thái đơn hàng</h2>
                                <p>{report.orders} đơn trong kỳ</p>
                            </div>
                        </div>
                        <div className="admin-report-pie-layout">
                            <div
                                className="admin-report-pie"
                                role="img"
                                aria-label={`Tỷ lệ trạng thái của ${report.orders} đơn hàng`}
                                style={{
                                    background: getPieGradient(
                                        report.statuses,
                                        report.orders,
                                        (item) => item.count,
                                        (item) => pieColors[item.tone]
                                    ),
                                }}
                            >
                                <span className="admin-report-pie-center"><strong>{report.orders}</strong><small>đơn hàng</small></span>
                            </div>
                            <ul className="admin-report-pie-legend">
                                {report.statuses.map((item) => (
                                    <li key={item.tone}>
                                        <span className="admin-report-pie-swatch" style={{ background: pieColors[item.tone] }} />
                                        <span>{item.label}</span>
                                        <strong>{item.count}</strong>
                                        <small>{Math.round((item.count / report.orders) * 100)}%</small>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </div>

                <div className="admin-report-grid admin-report-bottom-grid">
                    <section className="admin-dash-panel admin-report-categories">
                        <div className="admin-dash-panel-heading">
                            <div>
                                <h2>Doanh thu theo danh mục</h2>
                                <p>Tỷ trọng doanh thu theo nhóm sản phẩm</p>
                            </div>
                        </div>
                        <div className="admin-report-category-list">
                            {categoryShare.map((category) => (
                                <div className="admin-report-category" key={category.name}>
                                    <div>
                                        <span>{category.name}</span>
                                        <strong>{category.percent}%</strong>
                                    </div>
                                    <div className="admin-report-category-track">
                                        <span className={category.tone} style={{ width: `${category.percent}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="admin-dash-panel admin-report-products">
                        <div className="admin-dash-panel-heading">
                            <div>
                                <h2>Sản phẩm bán chạy</h2>
                                <p>Top sản phẩm trong tháng</p>
                            </div>
                            <Link to="/admin/products" className="admin-dash-view-all">Xem tất cả →</Link>
                        </div>
                        <div className="admin-report-product-list">
                            {adminProductsData.map((item, index) => {
                                const product = productsData.find((entry) => entry.id === item.productId);
                                return (
                                    <Link className="admin-report-product" to={`/product/${product.id}`} key={product.id}>
                                        <span className="admin-report-product-rank">{index + 1}</span>
                                        <img src={product.image} alt="" />
                                        <span className="admin-report-product-name"><strong>{product.name}</strong><small>{product.category}</small></span>
                                        <b>{item.sold}<small>đã bán</small></b>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default AdminReports;
