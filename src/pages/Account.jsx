import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const accountSections = [
    { path: "/account", label: "Thông tin tài khoản", icon: "profile" },
    { path: "/account/orders", label: "Quản lý đơn hàng", icon: "orders" },
    { path: "/account/password", label: "Thay đổi mật khẩu", icon: "lock" },
];

function Account() {
    const { pathname } = useLocation();
    const [name, setName] = useState("Lâm Gia Bảo");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [notice, setNotice] = useState("");
    const section = pathname.endsWith("/orders")
        ? "orders"
        : pathname.endsWith("/password")
            ? "password"
            : "profile";

    const handleProfileSubmit = (event) => {
        event.preventDefault();
        setNotice("Thông tin tài khoản đã được cập nhật.");
    };

    const handlePasswordSubmit = (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        if (formData.get("newPassword") !== formData.get("confirmPassword")) {
            setNotice("Mật khẩu xác nhận chưa khớp.");
            return;
        }
        setNotice("Mật khẩu đã được cập nhật.");
        event.currentTarget.reset();
    };

    return (
        <main className="container account-page">
            <div className="account-page-heading">
                <div className="eyebrow">Tài khoản của bạn</div>
                <h1>Xin chào, {name}</h1>
                <p>Quản lý thông tin cá nhân và các hoạt động mua sắm của bạn.</p>
            </div>

            <div className="account-layout">
                <aside className="account-sidebar" aria-label="Điều hướng tài khoản">
                    <div className="account-sidebar-profile">
                        <span className="account-sidebar-avatar" aria-hidden="true">
                            <svg viewBox="0 0 24 24">
                                <circle cx="12" cy="8" r="3.5" />
                                <path d="M5 20c.7-3.1 3.2-5 7-5s6.3 1.9 7 5" />
                            </svg>
                        </span>
                        <span>
                            <small>Tài khoản</small>
                            <strong>{name}</strong>
                        </span>
                    </div>
                    <nav className="account-sidebar-nav">
                        {accountSections.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={section === item.icon ? "active" : ""}
                                aria-current={section === item.icon ? "page" : undefined}
                            >
                                <AccountIcon name={item.icon} />
                                {item.label}
                            </Link>
                        ))}
                        <Link to="/login" className="account-sidebar-logout">
                            <AccountIcon name="logout" />
                            Đăng xuất
                        </Link>
                    </nav>
                </aside>

                <section className="account-content" aria-live="polite">
                    {section === "orders" ? (
                        <>
                            <div className="account-content-heading">
                                <h2>Quản lý đơn hàng</h2>
                                <p>Theo dõi tình trạng và lịch sử các đơn hàng của bạn.</p>
                            </div>
                            <div className="account-empty-orders">
                                <AccountIcon name="orders" />
                                <h3>Bạn chưa có đơn hàng nào</h3>
                                <p>Các đơn hàng của bạn sẽ hiển thị tại đây sau khi đặt mua.</p>
                                <Link to="/shop" className="button">Khám phá cửa hàng <span>→</span></Link>
                            </div>
                        </>
                    ) : section === "password" ? (
                        <>
                            <div className="account-content-heading">
                                <h2>Thay đổi mật khẩu</h2>
                                <p>Chọn mật khẩu mới để bảo vệ tài khoản của bạn.</p>
                            </div>
                            <form className="account-form" onSubmit={handlePasswordSubmit}>
                                <label>
                                    Mật khẩu hiện tại
                                    <input type="password" name="currentPassword" minLength="6" required />
                                </label>
                                <label>
                                    Mật khẩu mới
                                    <input type="password" name="newPassword" minLength="6" required />
                                </label>
                                <label>
                                    Xác nhận mật khẩu mới
                                    <input type="password" name="confirmPassword" minLength="6" required />
                                </label>
                                <button className="account-save-button" type="submit">Cập nhật mật khẩu</button>
                            </form>
                        </>
                    ) : (
                        <>
                            <div className="account-content-heading">
                                <h2>Thông tin tài khoản</h2>
                                <p>Cập nhật thông tin cá nhân để thuận tiện khi đặt hàng.</p>
                            </div>
                            <form className="account-form account-profile-form" onSubmit={handleProfileSubmit}>
                                <label>
                                    Họ và tên
                                    <input value={name} onChange={(event) => setName(event.target.value)} required />
                                </label>
                                <label>
                                    Email
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        placeholder="you@example.com"
                                    />
                                </label>
                                <label>
                                    Số điện thoại
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(event) => setPhone(event.target.value)}
                                        placeholder="Nhập số điện thoại"
                                    />
                                </label>
                                <button className="account-save-button" type="submit">Lưu thay đổi</button>
                            </form>
                        </>
                    )}
                    {notice && <p className="account-notice" role="status">{notice}</p>}
                </section>
            </div>
        </main>
    );
}

function AccountIcon({ name }) {
    if (name === "orders") {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 3.5h8l4 4V21H6z" />
                <path d="M14 3.5V8h4M9 12h6M9 16h6" />
            </svg>
        );
    }
    if (name === "lock") {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="10" width="14" height="11" rx="1" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
        );
    }
    if (name === "logout") {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v9M7 5.8a8 8 0 1 0 10 0" />
            </svg>
        );
    }
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20c.7-3.1 3.2-5 7-5s6.3 1.9 7 5" />
        </svg>
    );
}

export default Account;
