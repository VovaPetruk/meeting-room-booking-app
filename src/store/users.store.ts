"use client";

import { create } from "zustand";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

// ============================================
// Типи даних
// ============================================

/**
 * Тип користувача додатку (документ з колекції "users")
 * Відрізняється від Firebase User - це наші додаткові дані про користувача
 */
export type AppUser = {
    id: string; // UID користувача (співпадає з Firebase Auth UID)
    name: string; // Ім'я користувача для відображення
    email: string; // Email користувача
    // Примітка: тут можуть бути додаткові поля як photoURL, bio, createdAt і т.д.
};

/**
 * Стан та методи store для роботи з користувачами
 */
type UsersState = {
    // Методи
    findUserByEmail: (email: string) => Promise<AppUser | null>; // Пошук користувача за email
};

// ============================================
// Zustand Store
// ============================================

export const useUsersStore = create<UsersState>(() => ({
    // ============================================
    // Пошук користувача за email
    // ============================================
    /**
     * Шукає користувача в Firestore за email адресою
     * Використовується для додавання учасників до кімнат -
     * спочатку знаходимо користувача, потім додаємо його ID до roomMembers
     *
     * @param email - Email адреса для пошуку
     * @returns AppUser якщо користувача знайдено, null якщо користувача не існує
     *
     * @example
     * const user = await findUserByEmail("john@example.com");
     * if (user) {
     *   await addMember(roomId, user.id, "user");
     * }
     */
    findUserByEmail: async (email) => {
        // ========================================
        // Крок 1: Створення query для пошуку
        // ========================================
        // Шукаємо документ в колекції users де поле email дорівнює заданому
        const q = query(
            collection(db, "users"),
            where("email", "==", email), // Точний збіг email (case-sensitive)
        );

        // ========================================
        // Крок 2: Виконання запиту
        // ========================================
        const snap = await getDocs(q);

        // ========================================
        // Крок 3: Перевірка результатів
        // ========================================
        // Якщо жодного користувача не знайдено - повертаємо null
        if (snap.empty) return null;

        // ========================================
        // Крок 4: Повернення знайденого користувача
        // ========================================
        // Беремо перший документ (email має бути унікальним)
        const docSnap = snap.docs[0];

        // Формуємо об'єкт AppUser з ID документа та його даних
        return {
            id: docSnap.id, // UID користувача (використовується для додавання до кімнат)
            ...(docSnap.data() as Omit<AppUser, "id">), // name, email та інші поля
        };
    },
}));
