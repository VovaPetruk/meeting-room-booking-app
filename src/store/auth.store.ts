"use client";

import { create } from "zustand";
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    updateProfile,
    User,
} from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

// ============================================
// Типи даних
// ============================================

/**
 * Стан та методи store для управління авторизацією
 */
type AuthState = {
    // Стан
    user: User | null; // Поточний авторизований користувач (null якщо не авторизований)
    loading: boolean; // Індикатор завантаження стану авторизації

    // Методи
    initAuthListener: () => void; // Ініціалізація слухача стану авторизації
    login: (email: string, password: string) => Promise<void>; // Вхід в систему
    register: (name: string, email: string, password: string) => Promise<void>; // Реєстрація нового користувача
    logout: () => Promise<void>; // Вихід з системи
};

// ============================================
// Zustand Store
// ============================================

export const useAuthStore = create<AuthState>((set) => ({
    // ============================================
    // Початковий стан
    // ============================================
    user: null, // Користувач не авторизований
    loading: true, // Завантажуємо стан авторизації при старті

    // ============================================
    // Ініціалізація слухача авторизації
    // ============================================
    /**
     * Встановлює слухач Firebase Auth для відстеження змін стану авторизації
     * Викликається один раз при старті додатку (зазвичай вRoot Layout)
     * Автоматично оновлює стан при вході/виході користувача
     */
    initAuthListener: () => {
        // Підписуємося на зміни стану авторизації Firebase
        onAuthStateChanged(auth, (user) => {
            // При будь-якій зміні (вхід, вихід, refresh токена) оновлюємо стан
            set({
                user, // Новий стан користувача (User або null)
                loading: false, // Завершили перевірку початкового стану
            });
        });
    },

    // ============================================
    // Вхід в систему
    // ============================================
    /**
     * Авторизує користувача за допомогою email та пароля
     * При успішному вході onAuthStateChanged автоматично оновить стан
     *
     * @param email - Email користувача
     * @param password - Пароль користувача
     * @throws FirebaseError якщо невірні дані або є проблеми з підключенням
     */
    login: async (email, password) => {
        // Викликаємо Firebase Auth метод для входу
        await signInWithEmailAndPassword(auth, email, password);
        // Примітка: стан user оновиться автоматично через onAuthStateChanged
    },

    // ============================================
    // Реєстрація нового користувача
    // ============================================
    /**
     * Створює новий обліковий запис користувача та профіль у Firestore
     * Виконує три кроки:
     * 1. Створює акаунт Firebase Auth
     * 2. Оновлює displayName у профілі Auth
     * 3. Створює документ користувача у Firestore
     *
     * @param name - Ім'я користувача (для відображення)
     * @param email - Email для входу
     * @param password - Пароль
     * @throws FirebaseError якщо email вже використовується або пароль слабкий
     */
    register: async (name, email, password) => {
        // ========================================
        // Крок 1: Створення акаунту Firebase Auth
        // ========================================
        const res = await createUserWithEmailAndPassword(auth, email, password);

        // Перевіряємо що користувача створено
        if (!res.user) return;

        // ========================================
        // Крок 2: Оновлення displayName у Firebase Auth
        // ========================================
        // Додаємо ім'я до профілю Auth (доступне через user.displayName)
        await updateProfile(res.user, { displayName: name });

        // ========================================
        // Крок 3: Створення документа у Firestore
        // ========================================
        // Створюємо запис користувача в колекції users для додаткових даних
        // ID документа = UID користувача для зручного зв'язку
        await setDoc(doc(db, "users", res.user.uid), {
            name, // Ім'я користувача
            email, // Email користувача
            // Тут можна додати інші поля: createdAt, photoURL, bio і т.д.
        });

        // Примітка: стан user оновиться автоматично через onAuthStateChanged
    },

    // ============================================
    // Вихід з системи
    // ============================================
    /**
     * Виконує вихід користувача з системи
     * onAuthStateChanged автоматично встановить user: null після виходу
     *
     * @throws FirebaseError якщо є проблеми з підключенням
     */
    logout: async () => {
        // Викликаємо Firebase Auth метод для виходу
        await signOut(auth);
        // Примітка: стан user оновиться автоматично через onAuthStateChanged на null
    },
}));
