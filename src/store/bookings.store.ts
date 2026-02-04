"use client";

import { create } from "zustand";
import {
    collection,
    query,
    where,
    getDocs,
    addDoc,
    Timestamp,
    orderBy,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// ============================================
// Типи даних
// ============================================

/**
 * Тип бронювання кімнати
 * Представляє часовий слот зарезервований для використання кімнати
 */
export type Booking = {
    id: string; // Унікальний ідентифікатор бронювання
    roomId: string; // ID кімнати яка забронювана
    startTime: Timestamp; // Час початку бронювання (Firebase Timestamp)
    endTime: Timestamp; // Час завершення бронювання (Firebase Timestamp)
    description: string; // Опис/мета бронювання
};

/**
 * Стан та методи store для управління бронюваннями
 */
type BookingsState = {
    // Стан
    bookings: Booking[]; // Список бронювань поточної кімнати
    loading: boolean; // Індикатор завантаження

    // Методи
    fetchBookings: (roomId: string) => Promise<void>; // Завантаження бронювань кімнати
    createBooking: (
        roomId: string,
        start: Date,
        end: Date,
        description: string,
    ) => Promise<boolean>; // Створення нового бронювання (повертає true якщо успішно)
    updateBooking: (
        id: string,
        roomId: string,
        start: Date,
        end: Date,
        description: string,
    ) => Promise<boolean>; // Оновлення існуючого бронювання (повертає true якщо успішно)
    deleteBooking: (id: string) => Promise<void>; // Видалення бронювання
};

// ============================================
// Zustand Store
// ============================================

export const useBookingsStore = create<BookingsState>((set) => ({
    // ============================================
    // Початковий стан
    // ============================================
    bookings: [], // Порожній список бронювань
    loading: false, // Не завантажуємо на старті

    // ============================================
    // Завантаження бронювань кімнати
    // ============================================
    /**
     * Завантажує всі бронювання для конкретної кімнати
     * Сортує їх за часом початку у порядку зростання
     *
     * @param roomId - ID кімнати для якої завантажуємо бронювання
     */
    fetchBookings: async (roomId) => {
        set({ loading: true }); // Показуємо індикатор завантаження

        try {
            // Створюємо query з фільтром по кімнаті та сортуванням по часу
            const q = query(
                collection(db, "bookings"),
                where("roomId", "==", roomId), // Фільтруємо по ID кімнати
                orderBy("startTime", "asc"), // Сортуємо по часу початку (від ранніх до пізніх)
            );

            // Виконуємо запит до Firestore
            const snap = await getDocs(q);

            // Маппінг документів у типізовані об'єкти Booking
            const bookings: Booking[] = snap.docs.map((doc) => ({
                id: doc.id, // ID документа
                ...(doc.data() as Omit<Booking, "id">), // Решта полів з документа
            }));

            // Оновлюємо стан з завантаженими бронюваннями
            set({ bookings, loading: false });
        } catch (e) {
            // Обробка помилок завантаження
            console.error("fetchBookings error", e);
            // При помилці очищуємо список бронювань
            set({ bookings: [], loading: false });
        }
    },

    // ============================================
    // Створення нового бронювання
    // ============================================
    /**
     * Створює нове бронювання якщо часовий слот вільний
     * Перевіряє конфлікти з існуючими бронюваннями
     *
     * @param roomId - ID кімнати для бронювання
     * @param start - Час початку бронювання
     * @param end - Час завершення бронювання
     * @param description - Опис бронювання
     * @returns true якщо бронювання створено успішно, false якщо є конфлікт або невалідні дані
     */
    createBooking: async (roomId, start, end, description) => {
        // ========================================
        // Крок 1: Валідація часу
        // ========================================
        // Перевіряємо що час завершення після часу початку
        if (end <= start) return false;

        // ========================================
        // Крок 2: Завантаження існуючих бронювань
        // ========================================
        // Отримуємо всі бронювання цієї кімнати для перевірки конфліктів
        const q = query(
            collection(db, "bookings"),
            where("roomId", "==", roomId),
        );

        const snap = await getDocs(q);

        // ========================================
        // Крок 3: Перевірка конфліктів часу
        // ========================================
        // Перевіряємо чи нове бронювання перетинається з існуючими
        const hasConflict = snap.docs.some((doc) => {
            const b = doc.data();
            const existingStart = b.startTime.toDate();
            const existingEnd = b.endTime.toDate();

            // Два бронювання конфліктують якщо:
            // - нове починається до закінчення існуючого AND
            // - нове закінчується після початку існуючого
            return start < existingEnd && end > existingStart;
        });

        // Якщо є конфлікт - не створюємо бронювання
        if (hasConflict) return false;

        // ========================================
        // Крок 4: Створення бронювання
        // ========================================
        // Конфліктів немає - створюємо нове бронювання
        await addDoc(collection(db, "bookings"), {
            roomId,
            startTime: Timestamp.fromDate(start), // Конвертуємо Date в Firestore Timestamp
            endTime: Timestamp.fromDate(end),
            description,
        });

        return true; // Успішно створено
    },

    // ============================================
    // Оновлення існуючого бронювання
    // ============================================
    /**
     * Оновлює існуюче бронювання якщо новий часовий слот вільний
     * Виключає поточне бронювання при перевірці конфліктів
     *
     * @param id - ID бронювання для оновлення
     * @param roomId - ID кімнати
     * @param start - Новий час початку
     * @param end - Новий час завершення
     * @param description - Новий опис
     * @returns true якщо оновлено успішно, false якщо є конфлікт або невалідні дані
     */
    updateBooking: async (id, roomId, start, end, description) => {
        // ========================================
        // Крок 1: Валідація часу
        // ========================================
        // Перевіряємо що час завершення після часу початку
        if (end <= start) return false;

        // ========================================
        // Крок 2: Завантаження існуючих бронювань
        // ========================================
        // Отримуємо всі бронювання кімнати
        const q = query(
            collection(db, "bookings"),
            where("roomId", "==", roomId),
        );

        const snap = await getDocs(q);

        // ========================================
        // Крок 3: Перевірка конфліктів
        // ========================================
        // Перевіряємо конфлікти, виключаючи поточне бронювання
        const hasConflict = snap.docs.some((d) => {
            // Пропускаємо поточне бронювання (яке редагуємо)
            if (d.id === id) return false;

            const b = d.data();
            const s = b.startTime.toDate();
            const e = b.endTime.toDate();

            // Перевіряємо перетин часових інтервалів
            return start < e && end > s;
        });

        // Якщо є конфлікт з іншими бронюваннями - не оновлюємо
        if (hasConflict) return false;

        // ========================================
        // Крок 4: Оновлення документа
        // ========================================
        // Конфліктів немає - оновлюємо бронювання
        await updateDoc(doc(db, "bookings", id), {
            startTime: Timestamp.fromDate(start), // Конвертуємо Date в Timestamp
            endTime: Timestamp.fromDate(end),
            description,
        });

        return true; // Успішно оновлено
    },

    // ============================================
    // Видалення бронювання
    // ============================================
    /**
     * Видаляє бронювання з бази даних
     *
     * @param id - ID бронювання для видалення
     */
    deleteBooking: async (id) => {
        await deleteDoc(doc(db, "bookings", id));
    },
}));
