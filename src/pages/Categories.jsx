import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { productsData } from "../data/bikesData";
import { adminProductsData } from "../data/adminProducts";
import ProductPrice from "../components/ProductPrice.jsx";
import ProductRating from "../components/ProductRating.jsx";
import { getProductPricing, getPromotionProducts } from "../data/promotions";
import { loadAdminCategories } from "../data/adminCategories";

const hotProducts = productsData.filter((product) =>
    product.badge === "NỔI BẬT" || product.badge === "CAO CẤP"
);
const accessoryProducts = productsData.filter((product) => product.category === "Phụ kiện");
const bestSellingProducts = adminProductsData
    .slice()
    .sort((first, second) => second.sold - first.sold)
    .map((item) => productsData.find((product) => product.id === item.productId))
    .filter(Boolean);

function getCollections(promotionProducts) {
    return [
        {
            id: "best-selling",
            title: "Bán chạy",
            description: "Những mẫu xe được khách hàng lựa chọn nhiều.",
            image: bestSellingProducts[0]?.image,
            products: bestSellingProducts,
        },
        {
            id: "promotions",
            title: "Khuyến mãi",
            description: "Sản phẩm đang có giá ưu đãi.",
            image: promotionProducts[0]?.image,
            products: promotionProducts,
        },
        {
            id: "accessories",
            title: "Phụ kiện",
            description: "Trang bị cần thiết cho mỗi chuyến đi.",
            image: accessoryProducts[0]?.image,
            products: accessoryProducts,
        },
        {
            id: "hot",
            title: "HOT",
            description: "Sản phẩm nổi bật và cao cấp.",
            image: hotProducts[0]?.image,
            products: hotProducts,
        },
    ];
}

function ProductGrid({ products }) {
    return (
        <div className="product-grid category-products-grid">
            {products.map((product) => {
                const pricing = getProductPricing(product);
                return (
                    <Link to={`/product/${product.id}`} key={product.id} className="product-card">
                        <div className="product-photo">
                            {pricing.discountPercent > 0
                                ? <span className="promo-product-badge">GIẢM {pricing.discountPercent}%</span>
                                : product.badge && <span className="badge">{product.badge}</span>}
                            <img src={product.image} alt={product.name} />
                        </div>
                        <div className="product-info">
                            <h3>{product.name}</h3>
                            <p>{product.desc}</p>
                            <ProductRating productId={product.id} />
                            <ProductPrice product={product} />
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}

function Categories() {
    const [searchParams] = useSearchParams();
    const [categories] = useState(loadAdminCategories);
    const productsSectionRef = useRef(null);
    const collections = getCollections(getPromotionProducts());
    const bikeCategories = categories.filter((category) =>
        category.name !== "Tất cả" && category.name !== "Phụ kiện"
    );
    const selectedCategory = searchParams.get("category");
    const selectedCollectionId = searchParams.get("collection");
    const selectedCollection = collections.find((collection) => collection.id === selectedCollectionId);
    const selectedCategoryData = bikeCategories.find((category) => category.name === selectedCategory);
    const displayedProducts = selectedCollection
        ? selectedCollection.products
        : selectedCategoryData
            ? productsData.filter((product) => product.category === selectedCategoryData.name)
            : selectedCategory === "Phụ kiện"
                ? accessoryProducts
                : [];
    const selectedTitle = selectedCollection?.title ?? selectedCategoryData?.name ?? selectedCategory;

    useEffect(() => {
        if (selectedTitle) {
            productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [selectedTitle]);

    return (
        <main className="container categories-page">
            <header className="section-head categories-page-heading">
                <div>
                    <div className="eyebrow">Tìm sản phẩm phù hợp</div>
                    <h1>Danh mục sản phẩm</h1>
                </div>
                <p>Khám phá xe đạp theo dòng xe, sản phẩm bán chạy và các chương trình ưu đãi.</p>
            </header>

            <section className="categories-collections" aria-labelledby="categories-collections-title">
                <div className="categories-section-heading">
                    <h2 id="categories-collections-title">Bộ sưu tập</h2>
                    <p>Chọn nhanh những nhóm sản phẩm được quan tâm.</p>
                </div>
                <div className="categories-collection-grid">
                    {collections.map((collection) => (
                        <Link
                            key={collection.id}
                            to={`/categories?collection=${collection.id}`}
                            className={`categories-collection-card ${selectedCollectionId === collection.id ? "active" : ""}`}
                        >
                            <img src={collection.image} alt="" />
                            <span className="categories-collection-overlay" />
                            <span className="categories-collection-copy">
                                <strong>{collection.title}</strong>
                                <small>{collection.description}</small>
                                <b>{collection.products.length} sản phẩm <span aria-hidden="true">→</span></b>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="categories-types" aria-labelledby="categories-types-title">
                <div className="categories-section-heading">
                    <h2 id="categories-types-title">Danh mục theo loại xe</h2>
                    <p>Chọn dòng xe để xem các sản phẩm cùng danh mục.</p>
                </div>
                <div className="category-grid categories-type-grid">
                    {bikeCategories.map((category) => (
                        <Link
                            key={category.id}
                            to={`/categories?category=${encodeURIComponent(category.name)}`}
                            className={`category ${selectedCategory === category.name ? "active" : ""}`}
                        >
                            <img src={category.image} alt="" />
                            <div>
                                <h3>{category.name}</h3>
                                <small>{productsData.filter((product) => product.category === category.name).length} sản phẩm</small>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {selectedTitle ? (
                <section
                    id="category-products"
                    ref={productsSectionRef}
                    className="categories-selected"
                    aria-live="polite"
                >
                    <div className="categories-section-heading">
                        <div>
                            <div className="eyebrow">Danh mục đã chọn</div>
                            <h2>{selectedTitle}</h2>
                        </div>
                        <Link to="/categories" className="text-link">Xóa bộ lọc</Link>
                    </div>
                    {displayedProducts.length > 0
                        ? <ProductGrid products={displayedProducts} />
                        : <p className="categories-empty">Danh mục này hiện chưa có sản phẩm.</p>}
                </section>
            ) : (
                <p className="categories-prompt">Chọn một bộ sưu tập hoặc loại xe để xem sản phẩm.</p>
            )}
        </main>
    );
}

export default Categories;
