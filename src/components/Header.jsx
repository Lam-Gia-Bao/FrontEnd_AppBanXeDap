import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { productsData } from "../data/bikesData";

function Header() {
    const [openMenu, setOpenMenu] = useState(false);
    const [openSearch, setOpenSearch] = useState(false);
    const [openAccountMenu, setOpenAccountMenu] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [cartCount, setCartCount] = useState(() => {
        const savedCart = JSON.parse(localStorage.getItem("bikeTrendCart") || "[]");
        return savedCart.reduce((total, item) => total + item.quantity, 0);
    });
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const searchInputRef = useRef(null);
    const accountMenuRef = useRef(null);
    const searchResults = searchTerm.trim()
        ? productsData.filter((product) => {
            const keyword = searchTerm.trim().toLowerCase();
            return [
                product.name,
                product.category,
                product.desc,
            ].some((text) => text.toLowerCase().includes(keyword));
        }).slice(0, 6)
        : [];

    useEffect(() => {
        window.scrollTo(0, 0);
        setOpenSearch(false);
        setOpenMenu(false);
    }, [pathname]);

    useEffect(() => {
        if (openSearch) {
            searchInputRef.current?.focus();
        }
    }, [openSearch]);

    useEffect(() => {
        if (!openAccountMenu) {
            return undefined;
        }

        const handlePointerDown = (event) => {
            if (!accountMenuRef.current?.contains(event.target)) {
                setOpenAccountMenu(false);
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setOpenAccountMenu(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [openAccountMenu]);

    useEffect(() => {
        const syncCartCount = () => {
            const savedCart = JSON.parse(localStorage.getItem("bikeTrendCart") || "[]");
            setCartCount(savedCart.reduce((total, item) => total + item.quantity, 0));
        };
        window.addEventListener("bikeTrendCartChanged", syncCartCount);
        window.addEventListener("storage", syncCartCount);
        return () => {
            window.removeEventListener("bikeTrendCartChanged", syncCartCount);
            window.removeEventListener("storage", syncCartCount);
        };
    }, []);

    const handleHomeClick = () => {
        setOpenMenu(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const keyword = searchTerm.trim();
        setOpenSearch(false);
        navigate(keyword ? `/shop?q=${encodeURIComponent(keyword)}` : "/shop");
    };

    const handleSearchKeyDown = (event) => {
        if (event.key === "Escape") {
            setOpenSearch(false);
        }
    };

    return (
        <>
            <div className="topbar">
                <div className="container topbar-inner">
                    <div>
                        Miễn phí giao hàng cho đơn từ <span>2.000.000đ</span>
                    </div>
                    <div className="top-links">
                        <Link to="/journal">Cẩm nang đạp xe</Link>
                        <Link to="/advisor">Tư vấn chọn xe</Link>
                        <Link to="/stores">Hệ thống cửa hàng</Link>
                        <Link to="/service">Đặt lịch bảo dưỡng</Link>
                    </div>
                </div>
            </div>

            <header className={`site-header${openSearch ? " header-search-open" : ""}`}>
                <div className="container nav">
                    <Link className="logo" to="/" onClick={handleHomeClick}>
                        <span className="logo-mark">⚙</span>BikeTrend
                    </Link>

                    <nav id="main-nav" className={openMenu ? "open" : ""}>
                        <Link to="/" onClick={handleHomeClick}>Trang chủ</Link>
                        <Link to="/shop" onClick={() => setOpenMenu(false)}>Cửa hàng</Link>
                        <Link to="/wishlist" onClick={() => setOpenMenu(false)}>Yêu thích</Link>
                        <Link to="/compare" onClick={() => setOpenMenu(false)}>So sánh</Link>
                        <Link to="/categories" onClick={() => setOpenMenu(false)}>Danh mục</Link>
                        <Link to="/about" onClick={() => setOpenMenu(false)}>Về BikeTrend</Link>
                        <Link to="/journal" onClick={() => setOpenMenu(false)}>Tin tức</Link>
                        <Link className="admin-nav-link" to="/admin" onClick={() => setOpenMenu(false)}>Admin</Link>
                    </nav>

                    <div className="actions">
                        <button
                            className="search"
                            aria-label="Tìm kiếm"
                            onClick={() => setOpenSearch(true)}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                        </button>
                        <Link
                            className="bag"
                            aria-label="Giỏ hàng"
                            to="/cart"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M3.5 5h2l1.8 9.2h9.9l2-6.2H7" />
                                <circle cx="9" cy="18.5" r="1" />
                                <circle cx="16.5" cy="18.5" r="1" />
                            </svg>
                            <span className="bag-count">{cartCount}</span>
                        </Link>
                        <div className="account-menu-wrap" ref={accountMenuRef}>
                            <button
                                className="avatar-link"
                                type="button"
                                aria-label="Tài khoản"
                                aria-expanded={openAccountMenu}
                                aria-haspopup="menu"
                                onClick={() => setOpenAccountMenu(!openAccountMenu)}
                            >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <circle cx="12" cy="8" r="3.5" />
                                    <path d="M5 20c.7-3.1 3.2-5 7-5s6.3 1.9 7 5" />
                                </svg>
                            </button>
                            {openAccountMenu && (
                                <div className="account-popover" role="menu" aria-label="Menu tài khoản">
                                    <div className="account-popover-profile">
                                        <span className="account-popover-avatar" aria-hidden="true">
                                            <svg viewBox="0 0 24 24">
                                                <circle cx="12" cy="8" r="3.5" />
                                                <path d="M5 20c.7-3.1 3.2-5 7-5s6.3 1.9 7 5" />
                                            </svg>
                                        </span>
                                        <span>
                                            <small>Tài khoản</small>
                                            <strong>Lâm Gia Bảo</strong>
                                        </span>
                                    </div>
                                    <Link role="menuitem" to="/account" className="account-popover-link" onClick={() => setOpenAccountMenu(false)}>
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <circle cx="12" cy="8" r="3.5" />
                                            <path d="M5 20c.7-3.1 3.2-5 7-5s6.3 1.9 7 5" />
                                        </svg>
                                        Thông tin tài khoản
                                    </Link>
                                    <Link role="menuitem" to="/account/orders" className="account-popover-link" onClick={() => setOpenAccountMenu(false)}>
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M6 3.5h8l4 4V21H6z" />
                                            <path d="M14 3.5V8h4M9 12h6M9 16h6" />
                                        </svg>
                                        Quản lý đơn hàng
                                    </Link>
                                    <Link role="menuitem" to="/account/password" className="account-popover-link" onClick={() => setOpenAccountMenu(false)}>
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <rect x="5" y="10" width="14" height="11" rx="1" />
                                            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                                        </svg>
                                        Thay đổi mật khẩu
                                    </Link>
                                    <Link role="menuitem" to="/login" className="account-popover-link account-logout" onClick={() => setOpenAccountMenu(false)}>
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M12 3v9M7 5.8a8 8 0 1 0 10 0" />
                                        </svg>
                                        Đăng xuất
                                    </Link>
                                </div>
                            )}
                        </div>
                        <button
                            className="menu-button"
                            aria-label="Mở menu"
                            id="menu-button"
                            onClick={() => setOpenMenu(!openMenu)}
                        >
                            ☰
                        </button>
                    </div>
                </div>
                <div className={`header-search-panel ${openSearch ? "open" : ""}`}>
                    <div className="container header-search-inner" onKeyDown={handleSearchKeyDown}>
                        <Link className="logo" to="/" onClick={handleHomeClick}>
                            <span className="logo-mark">⚙</span>BikeTrend
                        </Link>
                        <form className="header-search-form" onSubmit={handleSearchSubmit}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                            <input
                                ref={searchInputRef}
                                type="search"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Tìm kiếm xe đạp, phụ kiện..."
                                aria-label="Từ khóa tìm kiếm"
                            />
                        </form>
                        {searchTerm.trim() && (
                            <div className="header-search-results" role="listbox">
                                <div className="header-search-results-title">Sản phẩm</div>
                                {searchResults.length > 0 ? (
                                    searchResults.map((product) => (
                                        <Link
                                            className="header-search-result"
                                            to={`/product/${product.id}`}
                                            key={product.id}
                                            onClick={() => setOpenSearch(false)}
                                        >
                                            <img src={product.image} alt={product.name} />
                                            <span>
                                                <strong>{product.name}</strong>
                                                <small>{product.category} · {product.priceFormatted}</small>
                                            </span>
                                        </Link>
                                    ))
                                ) : (
                                    <p className="header-search-empty">
                                        Không tìm thấy sản phẩm phù hợp
                                    </p>
                                )}
                                <Link
                                    className="header-search-all"
                                    to={`/shop?q=${encodeURIComponent(searchTerm.trim())}`}
                                    onClick={() => setOpenSearch(false)}
                                >
                                    Xem tất cả kết quả <span>→</span>
                                </Link>
                            </div>
                        )}
                        <button
                            type="button"
                            className="header-search-close"
                            aria-label="Đóng tìm kiếm"
                            onClick={() => setOpenSearch(false)}
                        >
                            <span aria-hidden="true"></span>
                            <span aria-hidden="true"></span>
                        </button>
                    </div>
                </div>
            </header>
        </>
    );
}

export default Header;