import { useEffect, useState } from "react";
import { productsData, countProducts } from "../data/bikesData";
import { loadJournalArticles } from "../data/adminJournal";
import ProductRating from "../components/ProductRating.jsx";
import ProductPrice from "../components/ProductPrice.jsx";
import { getActivePromotionPrograms, getProductPricing, getPromotionProducts } from "../data/promotions";
import { loadAdminCategories } from "../data/adminCategories";
import { Link } from "react-router-dom";
import banner1 from "../assets/banners/banner-1.png";
import banner2 from "../assets/banners/banner-2.png";
import banner3 from "../assets/banners/banner-3.png";
import banner4 from "../assets/banners/banner-4.png";
import banner5 from "../assets/banners/banner-5.png";
import banner6 from "../assets/banners/banner-6.png";

const bannerImages = [
    banner1,
    banner2,
    banner3,
    banner4,
    banner5,
    banner6,
];

function Home() {
    const [activeBanner, setActiveBanner] = useState(0);
    const [journalArticles] = useState(loadJournalArticles);
    const [categories] = useState(loadAdminCategories);
    const activePromotionProgram = getActivePromotionPrograms()[0];
    const promotionProducts = getPromotionProducts();
    const homeCategories = categories.filter(cat => cat.name !== "Tất cả").slice(0, 4);
    const featuredProducts = productsData.slice(0, 6);
    const homeArticles = journalArticles.slice(0, 3);

    const [wishlistIds, setWishlistIds] = useState(() => {
        const saved = localStorage.getItem("wishlistBikes");
        return saved ? JSON.parse(saved) : [];
    });

    const [recentIds, setRecentIds] = useState(() => JSON.parse(localStorage.getItem("recentBikes") || "[]"));
    const recentProducts = [];
    for (let i = 0; i < recentIds.length; i++) {
        const found = productsData.find(product => product.id === recentIds[i]);
        if (found) {
            recentProducts.push(found);
        }
    }

    const clearRecent = () => {
        setRecentIds([]);
        localStorage.removeItem("recentBikes");
    };

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveBanner((currentBanner) => (currentBanner + 1) % bannerImages.length);
        }, 5000);

        return () => clearInterval(timer);
    }, []);

    const showPreviousBanner = () => {
        setActiveBanner((currentBanner) => (
            currentBanner === 0 ? bannerImages.length - 1 : currentBanner - 1
        ));
    };

    const showNextBanner = () => {
        setActiveBanner((currentBanner) => (currentBanner + 1) % bannerImages.length);
    };

    const handleHeartClick = (e, productId) => {
        e.preventDefault();
        let updatedList;
        if (wishlistIds.includes(productId)) {
            updatedList = wishlistIds.filter(id => id !== productId);
        } else {
            updatedList = [...wishlistIds, productId];
        }
        setWishlistIds(updatedList);
        localStorage.setItem("wishlistBikes", JSON.stringify(updatedList));
    };

    return (
        <main>
            <section className="banner-slider" aria-label="Banner giới thiệu">
                <div
                    className="banner-track"
                    style={{ transform: `translateX(-${activeBanner * 100}%)` }}
                >
                    {bannerImages.map((banner, index) => (
                        <img
                            key={banner}
                            className="banner-slide"
                            src={banner}
                            alt={`Banner BikeTrend ${index + 1}`}
                        />
                    ))}
                </div>
                <button
                    className="banner-control banner-control-previous"
                    type="button"
                    aria-label="Banner trước"
                    onClick={showPreviousBanner}
                >
                    ‹
                </button>
                <button
                    className="banner-control banner-control-next"
                    type="button"
                    aria-label="Banner tiếp theo"
                    onClick={showNextBanner}
                >
                    ›
                </button>
                <div className="banner-indicators">
                    {bannerImages.map((banner, index) => (
                        <button
                            key={banner}
                            className={`banner-indicator ${activeBanner === index ? "active" : ""}`}
                            type="button"
                            aria-label={`Chuyển đến banner ${index + 1}`}
                            aria-current={activeBanner === index ? "true" : undefined}
                            onClick={() => setActiveBanner(index)}
                        />
                    ))}
                </div>
            </section>

            <section className="section promo-section" id="promotions">
                <div className="container">
                    <div className="section-head">
                        <div>
                            <div className="eyebrow">Ưu đãi BikeTrend</div>
                            <h2>Chương trình khuyến mãi</h2>
                        </div>
                        <Link className="text-link" to="/categories?collection=promotions">Xem tất cả sản phẩm</Link>
                    </div>
                    <div className="promo-campaign">
                        <div>
                            <span className="promo-campaign-label">{activePromotionProgram?.name || "ƯU ĐÃI ĐẶC BIỆT"}</span>
                            <h3>Chọn xe yêu thích, nhận giá tốt hơn</h3>
                            <p>{activePromotionProgram?.description || "Ưu đãi áp dụng cho một số mẫu xe BikeTrend. Giá giảm sẽ được giữ xuyên suốt từ sản phẩm đến thanh toán."}</p>
                        </div>
                        <strong>Giảm đến {Math.max(0, ...promotionProducts.map((product) => getProductPricing(product).discountPercent))}%</strong>
                    </div>
                    {promotionProducts.length > 0 ? <div className="product-grid promo-product-grid">
                        {promotionProducts.map((product) => (
                            <Link to={`/product/${product.id}`} key={product.id} className="product-card">
                                <div className="product-photo">
                                    <span className="promo-product-badge">GIẢM {getProductPricing(product).discountPercent}%</span>
                                    <button
                                        type="button"
                                        className={`heart ${wishlistIds.includes(product.id) ? "active" : ""}`}
                                        aria-label="Thêm vào yêu thích"
                                        onClick={(event) => handleHeartClick(event, product.id)}
                                    >
                                        {wishlistIds.includes(product.id) ? "♥" : "♡"}
                                    </button>
                                    <img src={product.image} alt={product.name} />
                                </div>
                                <div className="product-info">
                                    <h3>{product.name}</h3>
                                    <p>{product.desc}</p>
                                    <ProductRating productId={product.id} />
                                    <ProductPrice product={product} />
                                </div>
                            </Link>
                        ))}
                    </div> : <p className="promo-empty">Hiện chưa có sản phẩm khuyến mãi.</p>}
                </div>
            </section>

            <section className="section" id="categories">
                <div className="container">
                    <div className="section-head">
                        <div>
                            <div className="eyebrow">Tìm chiếc xe của bạn</div>
                            <h2>Khám phá các dòng xe</h2>
                        </div>
                        <Link className="text-link" to="/categories">Xem tất cả danh mục</Link>
                    </div>
                    <div className="category-grid">
                        {homeCategories.map(cat => (
                            <Link key={cat.id} className="category" to={`/categories?category=${encodeURIComponent(cat.name)}`}>
                                <img src={cat.image} alt={cat.name} />
                                <div>
                                    <h3>{cat.name}</h3>
                                    <small>{countProducts(cat.name)} sản phẩm</small>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section products" id="products">
                <div className="container">
                    <div className="section-head">
                        <div>
                            <div className="eyebrow">Được yêu thích nhất</div>
                            <h2>Sản phẩm nổi bật</h2>
                        </div>
                        <Link className="text-link" to="/shop">Xem cửa hàng</Link>
                    </div>
                    <div className="product-grid">
                        {featuredProducts.map(product => (
                            <Link to={`/product/${product.id}`} key={product.id} className="product-card">
                                <div className="product-photo">
                                    {product.badge && <span className="badge">{product.badge}</span>}
                                    <button
                                        type="button"
                                        className={`heart ${wishlistIds.includes(product.id) ? "active" : ""}`}
                                        aria-label="Thêm vào yêu thích"
                                        onClick={(e) => handleHeartClick(e, product.id)}
                                    >
                                        {wishlistIds.includes(product.id) ? "♥" : "♡"}
                                    </button>
                                    <img src={product.image} alt={product.name} />
                                </div>
                                <div className="product-info">
                                    <h3>{product.name}</h3>
                                    <p>{product.desc}</p>
                                    <ProductRating productId={product.id} />
                                    <ProductPrice product={product} />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {recentProducts.length > 0 && (
                <section className="section recent-section">
                    <div className="container">
                        <div className="section-head">
                            <div>
                                <div className="eyebrow">Xem lại</div>
                                <h2>Sản phẩm bạn đã xem</h2>
                            </div>
                            <button type="button" className="wishlist-clear-btn" onClick={clearRecent}>
                                Xóa lịch sử
                            </button>
                        </div>
                        <div className="recent-grid">
                            {recentProducts.map(product => (
                                <Link to={`/product/${product.id}`} key={product.id} className="recent-card">
                                    <img src={product.image} alt={product.name} />
                                    <div>
                                        <h3>{product.name}</h3>
                                        <ProductPrice product={product} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="section story" id="story">
                <div className="container story-grid">
                    <div className="story-photo">
                        <img src="https://images.unsplash.com/photo-1529422643029-d4585747aaf2?auto=format&fit=crop&w=900&q=85" alt="Người đạp xe" />
                    </div>
                    <div className="story-copy">
                        <div className="eyebrow">Câu chuyện BikeTrend</div>
                        <h2>Sống xanh hơn,<br />đi xa hơn.</h2>
                        <p>BikeTrend tin rằng mỗi hành trình đều đáng giá. Chúng tôi tạo ra những chiếc xe bền bỉ, đẹp mắt và thân thiện để việc di chuyển mỗi ngày trở thành niềm vui</p>
                        <div className="stats">
                            <div><strong>10+</strong><span>Năm kinh nghiệm</span></div>
                            <div><strong>20K</strong><span>Khách hàng tin chọn</span></div>
                            <div><strong>24/7</strong><span>Luôn đồng hành</span></div>
                        </div>
                        <Link className="button" to="/about">Tìm hiểu thêm <span>→</span></Link>
                    </div>
                </div>
            </section>

            <section className="section" id="journal">
                <div className="container">
                    <div className="section-head">
                        <div>
                            <div className="eyebrow">Cẩm nang BikeTrend</div>
                            <h2>Cảm hứng mỗi ngày</h2>
                        </div>
                        <Link className="text-link" to="/journal">Xem tất cả bài viết</Link>
                    </div>
                    <div className="journal-grid">
                        {homeArticles.map(article => (
                            <article key={article.id} className="journal-card">
                                <Link to={`/journal/${article.id}`}>
                                    <img src={article.image} alt={article.title} />
                                </Link>
                                <div>
                                    <small>{article.category} · {article.date}</small>
                                    <h3>{article.title}</h3>
                                    <p>{article.excerpt}</p>
                                    <Link className="text-link" to={`/journal/${article.id}`}>Đọc thêm</Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Home;