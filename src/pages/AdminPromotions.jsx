import { useState } from "react";
import { AdminSidebar } from "./AdminDashboard.jsx";
import { productsData } from "../data/bikesData";
import {
    loadPromotionData,
    promotionStorageKey,
} from "../data/promotions";

const tabs = [
    { id: "programs", label: "Chương trình khuyến mãi" },
    { id: "products", label: "Sản phẩm khuyến mãi" },
    { id: "vouchers", label: "Voucher giảm giá" },
];

const emptyProgram = {
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    active: true,
};
const emptyProductPromotion = {
    productId: "",
    programId: "",
    discountPercent: "",
};
const emptyVoucher = {
    code: "",
    type: "percent",
    value: "",
    minOrder: "0",
    startDate: "",
    endDate: "",
    active: true,
};

function AdminPromotions() {
    const [promotionData, setPromotionData] = useState(loadPromotionData);
    const [activeTab, setActiveTab] = useState("programs");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(emptyProgram);
    const [notice, setNotice] = useState("");

    function savePromotionData(updatedData, successMessage) {
        try {
            localStorage.setItem(promotionStorageKey, JSON.stringify(updatedData));
        } catch {
            setNotice("Không thể lưu dữ liệu khuyến mãi. Vui lòng kiểm tra dung lượng trình duyệt.");
            return false;
        }
        setPromotionData(updatedData);
        setNotice(successMessage);
        return true;
    }

    function openCreateDialog() {
        setEditingId(null);
        setDraft(activeTab === "programs"
            ? { ...emptyProgram }
            : activeTab === "products"
                ? {
                    ...emptyProductPromotion,
                    productId: String(availableProducts[0]?.id ?? ""),
                    programId: String(promotionData.programs[0]?.id ?? ""),
                }
                : { ...emptyVoucher });
        setNotice("");
        setIsDialogOpen(true);
    }

    function openEditDialog(item) {
        setEditingId(activeTab === "products" ? item.productId : item.id);
        setDraft(activeTab === "programs"
            ? { ...item }
            : activeTab === "products"
                ? {
                    productId: String(item.productId),
                    programId: String(item.programId),
                    discountPercent: String(item.discountPercent),
                }
                : {
                    ...item,
                    value: String(item.value),
                    minOrder: String(item.minOrder),
                });
        setNotice("");
        setIsDialogOpen(true);
    }

    function handleProgramSubmit() {
        const name = draft.name.trim();
        if (!name) {
            setNotice("Vui lòng nhập tên chương trình khuyến mãi.");
            return;
        }
        if (draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
            setNotice("Ngày kết thúc phải sau ngày bắt đầu.");
            return;
        }
        const program = {
            id: editingId ?? Math.max(0, ...promotionData.programs.map((item) => item.id)) + 1,
            name,
            description: draft.description.trim(),
            startDate: draft.startDate,
            endDate: draft.endDate,
            active: draft.active,
        };
        const programs = editingId === null
            ? [...promotionData.programs, program]
            : promotionData.programs.map((item) => item.id === editingId ? program : item);
        return savePromotionData({ ...promotionData, programs }, editingId === null
            ? "Đã thêm chương trình khuyến mãi."
            : "Đã cập nhật chương trình khuyến mãi.");
    }

    function handleProductSubmit() {
        const productId = Number(draft.productId);
        const programId = Number(draft.programId);
        const discountPercent = Number(draft.discountPercent);
        if (!productsData.some((product) => product.id === productId) || !promotionData.programs.some((program) => program.id === programId)) {
            setNotice("Vui lòng chọn sản phẩm và chương trình hợp lệ.");
            return;
        }
        if (!Number.isFinite(discountPercent) || discountPercent <= 0 || discountPercent >= 100) {
            setNotice("Mức giảm phải lớn hơn 0% và nhỏ hơn 100%.");
            return;
        }
        if (promotionData.productPromotions.some((item) =>
            item.productId === productId && item.productId !== editingId
        )) {
            setNotice("Sản phẩm này đã có khuyến mãi. Hãy chỉnh sửa dòng hiện tại.");
            return;
        }
        const productPromotion = { productId, programId, discountPercent };
        const productPromotions = editingId === null
            ? [...promotionData.productPromotions, productPromotion]
            : promotionData.productPromotions.map((item) => item.productId === editingId ? productPromotion : item);
        return savePromotionData({ ...promotionData, productPromotions }, editingId === null
            ? "Đã thêm sản phẩm khuyến mãi."
            : "Đã cập nhật sản phẩm khuyến mãi.");
    }

    function handleVoucherSubmit() {
        const code = draft.code.trim().toLocaleUpperCase("vi");
        const value = Number(draft.value);
        const minOrder = Number(draft.minOrder);
        if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
            setNotice("Mã voucher cần từ 3–24 ký tự, chỉ gồm chữ, số, dấu gạch ngang hoặc gạch dưới.");
            return;
        }
        if (promotionData.vouchers.some((item) =>
            item.code.toLocaleUpperCase("vi") === code && item.id !== editingId
        )) {
            setNotice("Mã voucher này đã tồn tại.");
            return;
        }
        if (!Number.isFinite(value) || value <= 0 || (draft.type === "percent" && value > 100)) {
            setNotice(draft.type === "percent"
                ? "Phần trăm giảm cần lớn hơn 0 và không vượt quá 100."
                : "Số tiền giảm phải lớn hơn 0.");
            return;
        }
        if (!Number.isFinite(minOrder) || minOrder < 0) {
            setNotice("Giá trị đơn hàng tối thiểu không hợp lệ.");
            return;
        }
        if (draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
            setNotice("Ngày kết thúc phải sau ngày bắt đầu.");
            return;
        }
        const voucher = {
            id: editingId ?? Math.max(0, ...promotionData.vouchers.map((item) => item.id)) + 1,
            code,
            type: draft.type,
            value,
            minOrder,
            startDate: draft.startDate,
            endDate: draft.endDate,
            active: draft.active,
        };
        const vouchers = editingId === null
            ? [...promotionData.vouchers, voucher]
            : promotionData.vouchers.map((item) => item.id === editingId ? voucher : item);
        return savePromotionData({ ...promotionData, vouchers }, editingId === null
            ? "Đã thêm voucher."
            : "Đã cập nhật voucher.");
    }

    function handleSubmit(event) {
        event.preventDefault();
        const saved = activeTab === "programs"
            ? handleProgramSubmit()
            : activeTab === "products"
                ? handleProductSubmit()
                : handleVoucherSubmit();
        if (saved) {
            setIsDialogOpen(false);
        }
    }

    function handleDelete(item) {
        const label = activeTab === "programs"
            ? item.name
            : activeTab === "products"
                ? productsData.find((product) => product.id === item.productId)?.name
                : item.code;
        if (!window.confirm(`Bạn có chắc muốn xóa "${label}"?`)) {
            return;
        }

        const updatedData = activeTab === "programs"
            ? {
                ...promotionData,
                programs: promotionData.programs.filter((program) => program.id !== item.id),
                productPromotions: promotionData.productPromotions.filter((productPromotion) => productPromotion.programId !== item.id),
            }
            : activeTab === "products"
                ? {
                    ...promotionData,
                    productPromotions: promotionData.productPromotions.filter((productPromotion) => productPromotion.productId !== item.productId),
                }
                : {
                    ...promotionData,
                    vouchers: promotionData.vouchers.filter((voucher) => voucher.id !== item.id),
                };
        savePromotionData(updatedData, activeTab === "programs"
            ? "Đã xóa chương trình và các ưu đãi liên quan."
            : activeTab === "products"
                ? "Đã xóa ưu đãi sản phẩm."
                : "Đã xóa voucher.");
    }

    const title = tabs.find((tab) => tab.id === activeTab)?.label;
    const rows = activeTab === "programs"
        ? promotionData.programs
        : activeTab === "products"
            ? promotionData.productPromotions
            : promotionData.vouchers;
    const availableProducts = productsData.filter((product) =>
        !promotionData.productPromotions.some((item) => item.productId === product.id && item.productId !== editingId)
    );

    return (
        <div className="admin-dash">
            <AdminSidebar activeSection="promotions" />
            <main className="admin-dash-main">
                <header className="admin-dash-topbar">
                    <div>
                        <span className="admin-dash-date">Tiếp thị cửa hàng</span>
                        <h1>Quản lý khuyến mãi</h1>
                    </div>
                    <div className="admin-dash-topbar-actions">
                        <span className="admin-dash-demo-badge">Lưu trên trình duyệt</span>
                        <span className="admin-dash-top-avatar" aria-label="Quản trị viên">A</span>
                    </div>
                </header>

                <section className="admin-dash-panel admin-catalog-panel admin-promotions-panel">
                    <div className="admin-promotion-tabs" role="tablist" aria-label="Các nội dung khuyến mãi">
                        {tabs.map((tab) => (
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab.id}
                                className={activeTab === tab.id ? "active" : ""}
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setNotice("");
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="admin-catalog-toolbar">
                        <div>
                            <h2>{title}</h2>
                            <p>{rows.length} mục đang được quản lý</p>
                        </div>
                        <button
                            className="admin-catalog-add-button"
                            type="button"
                            onClick={() => {
                                if (activeTab === "products" && promotionData.programs.length === 0) {
                                    setNotice("Hãy tạo chương trình khuyến mãi trước khi thêm sản phẩm ưu đãi.");
                                    return;
                                }
                                if (activeTab === "products" && availableProducts.length === 0) {
                                    setNotice("Tất cả sản phẩm đã có khuyến mãi.");
                                    return;
                                }
                                openCreateDialog();
                            }}
                        >
                            <span aria-hidden="true">+</span>
                            {activeTab === "programs" ? "Thêm chương trình" : activeTab === "products" ? "Thêm sản phẩm" : "Thêm voucher"}
                        </button>
                    </div>

                    {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}

                    {rows.length > 0 ? (
                        <div className="admin-dash-table-wrap admin-catalog-table-wrap admin-promotion-table-wrap">
                            <table>
                                {activeTab === "programs" ? (
                                    <>
                                        <thead><tr><th>Chương trình</th><th>Thời gian</th><th>Sản phẩm</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                                        <tbody>
                                            {promotionData.programs.map((program) => (
                                                <tr key={program.id}>
                                                    <td><strong>{program.name}</strong><small>{program.description || "—"}</small></td>
                                                    <td>{program.startDate || "Không giới hạn"} – {program.endDate || "Không giới hạn"}</td>
                                                    <td>{promotionData.productPromotions.filter((item) => item.programId === program.id).length}</td>
                                                    <td><span className={`admin-promotion-status ${program.active ? "active" : ""}`}>{program.active ? "Đang bật" : "Đã tắt"}</span></td>
                                                    <td><PromotionActions item={program} onEdit={openEditDialog} onDelete={handleDelete} /></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </>
                                ) : activeTab === "products" ? (
                                    <>
                                        <thead><tr><th>Sản phẩm</th><th>Chương trình</th><th>Mức giảm</th><th>Giá sau giảm</th><th>Thao tác</th></tr></thead>
                                        <tbody>
                                            {promotionData.productPromotions.map((item) => {
                                                const product = productsData.find((entry) => entry.id === item.productId);
                                                const program = promotionData.programs.find((entry) => entry.id === item.programId);
                                                if (!product) {
                                                    return null;
                                                }
                                                const salePrice = Math.round(product.price * (100 - item.discountPercent) / 100);
                                                return (
                                                    <tr key={item.productId}>
                                                        <td><div className="admin-catalog-product"><img src={product.image} alt="" /><span><strong>{product.name}</strong><small>{product.category}</small></span></div></td>
                                                        <td>{program?.name || "Chương trình không tồn tại"}</td>
                                                        <td><strong className="admin-promotion-discount">-{item.discountPercent}%</strong></td>
                                                        <td>{salePrice.toLocaleString("vi-VN")}đ</td>
                                                        <td><PromotionActions item={item} onEdit={openEditDialog} onDelete={handleDelete} /></td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </>
                                ) : (
                                    <>
                                        <thead><tr><th>Mã voucher</th><th>Giảm giá</th><th>Đơn tối thiểu</th><th>Thời hạn</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                                        <tbody>
                                            {promotionData.vouchers.map((voucher) => (
                                                <tr key={voucher.id}>
                                                    <td><strong className="admin-voucher-code">{voucher.code}</strong></td>
                                                    <td>{voucher.type === "percent" ? `${voucher.value}%` : `${voucher.value.toLocaleString("vi-VN")}đ`}</td>
                                                    <td>{voucher.minOrder.toLocaleString("vi-VN")}đ</td>
                                                    <td>{voucher.startDate || "Không giới hạn"} – {voucher.endDate || "Không giới hạn"}</td>
                                                    <td><span className={`admin-promotion-status ${voucher.active ? "active" : ""}`}>{voucher.active ? "Đang bật" : "Đã tắt"}</span></td>
                                                    <td><PromotionActions item={voucher} onEdit={openEditDialog} onDelete={handleDelete} /></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </>
                                )}
                            </table>
                        </div>
                    ) : (
                        <div className="admin-catalog-empty">
                            <h3>Chưa có {activeTab === "programs" ? "chương trình khuyến mãi" : activeTab === "products" ? "sản phẩm khuyến mãi" : "voucher"}</h3>
                            <p>Thêm nội dung mới để bắt đầu quản lý.</p>
                        </div>
                    )}
                </section>

                <p className="admin-catalog-disclaimer">
                    Khuyến mãi và voucher được lưu trong trình duyệt này; chương trình hoặc voucher đã tắt/hết hạn sẽ không áp dụng tại cửa hàng.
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
                    <section className="admin-product-modal admin-promotion-modal" role="dialog" aria-modal="true" aria-labelledby="admin-promotion-form-title">
                        <div className="admin-product-modal-heading">
                            <div>
                                <span className="admin-dash-date">Quản lý khuyến mãi</span>
                                <h2 id="admin-promotion-form-title">
                                    {editingId === null ? "Thêm" : "Chỉnh sửa"} {activeTab === "programs" ? "chương trình" : activeTab === "products" ? "sản phẩm khuyến mãi" : "voucher"}
                                </h2>
                            </div>
                            <button type="button" aria-label="Đóng" onClick={() => setIsDialogOpen(false)}>×</button>
                        </div>
                        {notice && <p className="admin-catalog-notice" role="status">{notice}</p>}
                        <form className="admin-product-form" onSubmit={handleSubmit}>
                            {activeTab === "programs" ? (
                                <>
                                    <label>Tên chương trình *<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required /></label>
                                    <label>Mô tả<input value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
                                    <div className="admin-product-form-row">
                                        <label>Ngày bắt đầu<input type="date" value={draft.startDate} onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} /></label>
                                        <label>Ngày kết thúc<input type="date" value={draft.endDate} onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} /></label>
                                    </div>
                                    <label className="admin-promotion-checkbox"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Kích hoạt chương trình</label>
                                </>
                            ) : activeTab === "products" ? (
                                <>
                                    <label>Sản phẩm *
                                        <select value={draft.productId} onChange={(event) => setDraft({ ...draft, productId: event.target.value })} required>
                                            {availableProducts.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                                        </select>
                                    </label>
                                    <div className="admin-product-form-row">
                                        <label>Chương trình *
                                            <select value={draft.programId} onChange={(event) => setDraft({ ...draft, programId: event.target.value })} required>
                                                {promotionData.programs.map((program) => <option key={program.id} value={program.id}>{program.name}</option>)}
                                            </select>
                                        </label>
                                        <label>Mức giảm (%) *
                                            <input type="number" min="1" max="99" step="1" value={draft.discountPercent} onChange={(event) => setDraft({ ...draft, discountPercent: event.target.value })} required />
                                        </label>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <label>Mã voucher *
                                        <input value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value })} placeholder="Ví dụ: BIKE10" maxLength="24" required />
                                    </label>
                                    <div className="admin-product-form-row">
                                        <label>Loại giảm giá *
                                            <select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })}>
                                                <option value="percent">Theo phần trăm</option>
                                                <option value="fixed">Theo số tiền</option>
                                            </select>
                                        </label>
                                        <label>{draft.type === "percent" ? "Phần trăm giảm *" : "Số tiền giảm (đ) *"}
                                            <input type="number" min="1" max={draft.type === "percent" ? "100" : undefined} step="1" value={draft.value} onChange={(event) => setDraft({ ...draft, value: event.target.value })} required />
                                        </label>
                                    </div>
                                    <label>Giá trị đơn hàng tối thiểu (đ)
                                        <input type="number" min="0" step="1000" value={draft.minOrder} onChange={(event) => setDraft({ ...draft, minOrder: event.target.value })} />
                                    </label>
                                    <div className="admin-product-form-row">
                                        <label>Ngày bắt đầu<input type="date" value={draft.startDate} onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} /></label>
                                        <label>Ngày kết thúc<input type="date" value={draft.endDate} onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} /></label>
                                    </div>
                                    <label className="admin-promotion-checkbox"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Kích hoạt voucher</label>
                                </>
                            )}
                            <div className="admin-product-form-actions">
                                <button type="button" className="secondary" onClick={() => setIsDialogOpen(false)}>Hủy</button>
                                <button type="submit" className="primary">{editingId === null ? "Thêm mới" : "Lưu thay đổi"}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

function PromotionActions({ item, onEdit, onDelete }) {
    return (
        <div className="admin-catalog-actions">
            <button type="button" onClick={() => onEdit(item)}>Sửa</button>
            <button type="button" className="delete" onClick={() => onDelete(item)}>Xóa</button>
        </div>
    );
}

export default AdminPromotions;
