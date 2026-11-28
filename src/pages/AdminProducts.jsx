import { Link } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { adminProductsData } from "../data/adminProducts";
import { AdminSidebar } from "./AdminDashboard.jsx";

const featuredProducts = adminProductsData.map((item) => ({
    ...item,
    product: productsData.find((product) => product.id === item.productId),
}));

const totalUnitsSold = featuredProducts.reduce((total, item) => total + item.sold, 0);

function formatCurrency(amount) {
    return `${amount.toLocaleString("vi-VN")}đ`;
}

function AdminProducts() {
    const bestSeller = featuredProducts[0];

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="products" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Hiệu quả kinh doanh</span>
                        <h1>Sản phẩm nổi bật</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Dữ liệu minh họa</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-metrics admin-featured-metrics" aria-label="Tổng quan sản phẩm nổi bật">
                    <article className="admin-dash-metric">
                        <div className="admin-dash-metric-top"><span>Sản phẩm trong bảng</span></div>
                        <strong className="admin-dash-metric-value">{featuredProducts.length}</strong>
                        <small>Đang được xếp hạng</small>
                    </article>
                    <article className="admin-dash-metric">
                        <div className="admin-dash-metric-top"><span>Lượt bán trong kỳ</span></div>
                        <strong className="admin-dash-metric-value">{totalUnitsSold}</strong>
                        <small>Tổng của các sản phẩm nổi bật</small>
                    </article>
                    <article className="admin-dash-metric admin-featured-best-seller">
                        <div className="admin-dash-metric-top"><span>Bán chạy nhất</span></div>
                        <strong className="admin-dash-metric-value">{bestSeller.product.name}</strong>
                        <small>{bestSeller.sold} sản phẩm đã bán</small>
                    </article>
                </section>

                <section className="admin-dash-panel admin-featured-table-panel">
                    <div className="admin-dash-panel-heading">
                        <div>
                            <h2>Bảng xếp hạng bán chạy</h2>
                            <p>Các sản phẩm được quan tâm nhiều trong tháng này</p>
                        </div>
                        <Link to="/admin" className="admin-orders-back">← Tổng quan</Link>
                    </div>
                    <div className="admin-dash-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Hạng</th>
                                    <th>Sản phẩm</th>
                                    <th>Danh mục</th>
                                    <th>Giá bán</th>
                                    <th>Đã bán</th>
                                    <th>Doanh thu ước tính</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {featuredProducts.map(({ product, sold }, index) => (
                                    <tr key={product.id}>
                                        <td><span className={`admin-featured-rank rank-${index + 1}`}>{index + 1}</span></td>
                                        <td>
                                            <div className="admin-featured-product-name">
                                                <img src={product.image} alt="" />
                                                <span><strong>{product.name}</strong><small>{product.desc}</small></span>
                                            </div>
                                        </td>
                                        <td>{product.category}</td>
                                        <td>{product.priceFormatted}</td>
                                        <td><strong className="admin-featured-sold">{sold}</strong></td>
                                        <td>{formatCurrency(product.price * sold)}</td>
                                        <td><Link className="admin-orders-detail-link" to={`/product/${product.id}`}>Xem sản phẩm <span aria-hidden="true">→</span></Link></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default AdminProducts;
