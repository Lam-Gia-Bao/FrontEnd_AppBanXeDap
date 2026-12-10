import { useState } from "react";
import { AdminSidebar } from "./AdminDashboard.jsx";
import { adminOrdersData } from "../data/adminOrders";
import { adminUsersStorageKey, loadAdminUsers } from "../data/adminUsers";

const emptyUser = { name: "", email: "", phone: "" };

function AdminUsers() {
    const [users, setUsers] = useState(loadAdminUsers);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(emptyUser);
    const [notice, setNotice] = useState("");
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase("vi");
    const filteredUsers = users.filter((user) => {
        const matchesSearch = !normalizedSearch
            || [user.name, user.email, user.phone]
                .some((value) => value.toLocaleLowerCase("vi").includes(normalizedSearch));
        return matchesSearch && (statusFilter === "all" || user.status === statusFilter);
    });
    const activeCount = users.filter((user) => user.status === "active").length;
    const blockedCount = users.length - activeCount;

    function orderCountFor(user) {
        return adminOrdersData.filter((order) =>
            order.customer.email.toLowerCase() === user.email.toLowerCase()
        ).length;
    }

    function saveUsers(updatedUsers, successMessage) {
        try {
            localStorage.setItem(adminUsersStorageKey, JSON.stringify(updatedUsers));
        } catch {
            setNotice("Không thể lưu người dùng. Vui lòng kiểm tra dung lượng trình duyệt.");
            return false;
        }
        setUsers(updatedUsers);
        setNotice(successMessage);
        return true;
    }

    function openCreateDialog() {
        setEditingId(null);
        setDraft({ ...emptyUser });
        setNotice("");
        setIsDialogOpen(true);
    }

    function openEditDialog(user) {
        setEditingId(user.id);
        setDraft({ name: user.name, email: user.email, phone: user.phone });
        setNotice("");
        setIsDialogOpen(true);
    }

    function handleSubmit(event) {
        event.preventDefault();
        const name = draft.name.trim();
        const email = draft.email.trim().toLowerCase();
        const phone = draft.phone.trim();
        if (!name || !email) {
            setNotice("Vui lòng nhập họ tên và email.");
            return;
        }
        if (users.some((user) => user.email.toLowerCase() === email && user.id !== editingId)) {
            setNotice("Email này đã tồn tại trong danh sách.");
            return;
        }

        const existingUser = users.find((user) => user.id === editingId);
        const user = {
            id: editingId ?? Math.max(0, ...users.map((item) => item.id)) + 1,
            name,
            email,
            phone,
            status: existingUser?.status ?? "active",
            createdAt: existingUser?.createdAt ?? new Date().toLocaleDateString("vi-VN"),
        };
        const updatedUsers = editingId === null
            ? [...users, user]
            : users.map((item) => item.id === editingId ? user : item);
        if (saveUsers(updatedUsers, editingId === null ? "Đã thêm người dùng." : "Đã cập nhật thông tin người dùng.")) {
            setIsDialogOpen(false);
        }
    }

    function toggleStatus(user) {
        const nextStatus = user.status === "active" ? "blocked" : "active";
        const updatedUsers = users.map((item) => item.id === user.id
            ? { ...item, status: nextStatus }
            : item);
        saveUsers(updatedUsers, nextStatus === "blocked"
            ? `Đã khóa tài khoản ${user.email}.`
            : `Đã mở khóa tài khoản ${user.email}.`);
    }

    function handleDelete(user) {
        if (!window.confirm(`Bạn có chắc muốn xóa người dùng "${user.name}"?`)) {
            return;
        }
        saveUsers(users.filter((item) => item.id !== user.id), "Đã xóa người dùng.");
    }

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="users" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Quản lý cửa hàng</span>
                        <h1>Quản lý người dùng</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Lưu trên trình duyệt</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-users-summary">
                    <div><strong>{users.length}</strong><span>Tổng người dùng</span></div>
                    <div><strong>{activeCount}</strong><span>Đang hoạt động</span></div>
                    <div><strong>{blockedCount}</strong><span>Đã khóa</span></div>
                </section>

                <section className="admin-dash-panel admin-catalog-panel admin-users-panel">
                    <div className="admin-catalog-toolbar">
                        <div>
                            <h2>Danh sách người dùng</h2>
                            <p>{filteredUsers.length} / {users.length} người dùng</p>
                        </div>
                        <button className="admin-catalog-add-button" type="button" onClick={openCreateDialog}>
                            <span aria-hidden="true">+</span> Thêm người dùng
                        </button>
                    </div>

                    <div className="admin-catalog-filters admin-users-filters">
                        <label className="admin-catalog-search">
                            <span className="sr-only">Tìm người dùng</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="5.8" />
                                <path d="M15 15l4.2 4.2" />
                            </svg>
                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Tìm theo tên, email, số điện thoại..."
                            />
                        </label>
                        <label className="admin-catalog-category">
                            <span className="sr-only">Lọc trạng thái người dùng</span>
                            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                                <option value="all">Tất cả trạng thái</option>
                                <option value="active">Đang hoạt động</option>
                                <option value="blocked">Đã khóa</option>
                            </select>
                        </label>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    {filteredUsers.length > 0 ? (
                        <div className="admin-dash-table-wrap admin-catalog-table-wrap admin-users-table-wrap">
                            <table>
                                <thead>
                                    <tr><th>Người dùng</th><th>Số điện thoại</th><th>Đơn hàng</th><th>Ngày tham gia</th><th>Trạng thái</th><th>Thao tác</th></tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td><strong>{user.name}</strong><small>{user.email}</small></td>
                                            <td>{user.phone || "—"}</td>
                                            <td>{orderCountFor(user)}</td>
                                            <td>{user.createdAt}</td>
                                            <td><span className={`admin-user-status ${user.status}`}>{user.status === "active" ? "Hoạt động" : "Đã khóa"}</span></td>
                                            <td>
                                                <div className="admin-catalog-actions">
                                                    <button type="button" onClick={() => openEditDialog(user)}>Sửa</button>
                                                    <button type="button" onClick={() => toggleStatus(user)}>{user.status === "active" ? "Khóa" : "Mở khóa"}</button>
                                                    <button type="button" className="delete" onClick={() => handleDelete(user)}>Xóa</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="admin-catalog-empty">
                            <h3>Không tìm thấy người dùng</h3>
                            <p>Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p>
                        </div>
                    )}
                </section>

                <p className="admin-catalog-disclaimer">
                    Danh sách gồm khách hàng mẫu từ đơn hàng và hồ sơ đăng ký trên trình duyệt này. Đây là giao diện minh họa, chưa kết nối máy chủ xác thực.
                </p>
            </main>

            {isDialogOpen && (
                <div
                    className="admin-product-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsDialogOpen(false);
                        }
                    }}
                >
                    <section className="admin-product-modal admin-user-modal" role="dialog" aria-modal="true" aria-labelledby="admin-user-form-title">
                        <div className="admin-product-modal-heading">
                            <div>
                                <span className="admin-dash-date">Quản lý cửa hàng</span>
                                <h2 id="admin-user-form-title">{editingId === null ? "Thêm người dùng" : "Chỉnh sửa người dùng"}</h2>
                            </div>
                            <button type="button" aria-label="Đóng" onClick={() => setIsDialogOpen(false)}>×</button>
                        </div>
                        {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}
                        <form className="admin-product-form" onSubmit={handleSubmit}>
                            <label>Họ và tên *<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required /></label>
                            <label>Email *<input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} required /></label>
                            <label>Số điện thoại<input type="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></label>
                            <div className="admin-product-form-actions">
                                <button type="button" className="secondary" onClick={() => setIsDialogOpen(false)}>Hủy</button>
                                <button type="submit" className="primary">{editingId === null ? "Thêm người dùng" : "Lưu thay đổi"}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

export default AdminUsers;
