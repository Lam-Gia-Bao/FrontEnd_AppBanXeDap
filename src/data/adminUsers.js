import { adminOrdersData } from "./adminOrders";

export const adminUsersStorageKey = "bikeTrendAdminUsers";

function getDemoUsers() {
    const customersByEmail = new Map();
    adminOrdersData.forEach((order) => {
        const email = order.customer.email.toLowerCase();
        if (customersByEmail.has(email)) {
            return;
        }
        customersByEmail.set(email, {
            id: customersByEmail.size + 1,
            name: order.customer.name,
            email,
            phone: order.customer.phone,
            status: "active",
            createdAt: order.date,
        });
    });
    return [...customersByEmail.values()];
}

export function loadAdminUsers() {
    const savedUsers = localStorage.getItem(adminUsersStorageKey);
    if (!savedUsers) {
        return getDemoUsers();
    }

    const parsedUsers = JSON.parse(savedUsers);
    if (!Array.isArray(parsedUsers) || parsedUsers.some((user) =>
        !user
        || !Number.isSafeInteger(user.id)
        || typeof user.name !== "string"
        || typeof user.email !== "string"
        || typeof user.phone !== "string"
        || (user.status !== "active" && user.status !== "blocked")
        || typeof user.createdAt !== "string"
    )) {
        throw new Error("Dữ liệu người dùng trong trình duyệt không hợp lệ.");
    }
    return parsedUsers;
}

export function registerUserProfile({ name, email }) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = loadAdminUsers();
    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
        throw new Error("Email này đã được đăng ký.");
    }

    const date = new Date();
    const user = {
        id: Math.max(0, ...users.map((item) => item.id)) + 1,
        name: name.trim(),
        email: normalizedEmail,
        phone: "",
        status: "active",
        createdAt: date.toLocaleDateString("vi-VN"),
    };
    localStorage.setItem(adminUsersStorageKey, JSON.stringify([...users, user]));
    return user;
}
