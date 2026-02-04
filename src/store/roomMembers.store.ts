"use client";

import { create } from "zustand";
import {
    collection,
    query,
    where,
    getDocs,
    getDoc,
    setDoc,
    doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

import { auth } from "@/lib/firebase";

// ============================================
// Типи даних
// ============================================

/**
 * Тип учасника кімнати (membership запис)
 * Зв'язує користувача з кімнатою та визначає його роль
 */
export type RoomMember = {
    id: string; // Композитний ID у форматі {roomId}_{userId}
    roomId: string; // ID кімнати
    userId: string; // ID користувача
    role: "admin" | "user"; // Роль: адміністратор або звичайний користувач
};

/**
 * Стан та методи store для управління учасниками кімнат
 */
type RoomMembersState = {
    // Стан
    members: RoomMember[]; // Список учасників поточної кімнати
    loading: boolean; // Індикатор завантаження

    // Методи
    fetchMembers: (roomId: string) => Promise<void>; // Завантаження учасників кімнати
    addMember: (
        roomId: string,
        userId: string,
        role: "admin" | "user",
    ) => Promise<void>; // Додавання нового учасника
    isAdmin: (userId: string) => boolean; // Перевірка чи є користувач адміністратором
};

// ============================================
// Zustand Store
// ============================================

export const useRoomMembersStore = create<RoomMembersState>((set, get) => ({
    // ============================================
    // Початковий стан
    // ============================================
    members: [], // Порожній список учасників
    loading: false, // Не завантажуємо на старті

    // ============================================
    // Завантаження учасників кімнати
    // ============================================
    /**
     * Завантажує список всіх учасників конкретної кімнати
     *
     * @param roomId - ID кімнати для якої завантажуємо учасників
     */
    fetchMembers: async (roomId) => {
        set({ loading: true }); // Показуємо індикатор завантаження

        try {
            // Створюємо query для отримання всіх membership записів кімнати
            const q = query(
                collection(db, "roomMembers"),
                where("roomId", "==", roomId),
            );

            // Виконуємо запит до Firestore
            const snap = await getDocs(q);

            // Маппінг документів у типізовані об'єкти RoomMember
            const members: RoomMember[] = snap.docs.map((doc) => ({
                id: doc.id, // ID документа (формат: {roomId}_{userId})
                ...(doc.data() as Omit<RoomMember, "id">), // Решта полів з документа
            }));

            // Оновлюємо стан з завантаженими учасниками
            set({ members, loading: false });
        } catch (e) {
            // Обробка помилок завантаження
            console.error("fetchMembers error", e);
            // При помилці очищуємо список учасників
            set({ members: [], loading: false });
        }
    },

    // ============================================
    // Додавання нового учасника до кімнати
    // ============================================
    /**
     * Додає користувача до кімнати з вказаною роллю
     * Перевіряє чи користувач вже не є учасником перед додаванням
     * Включає детальне логування для відлагодження
     *
     * @param roomId - ID кімнати
     * @param userId - ID користувача для додавання
     * @param role - Роль користувача (admin або user)
     * @throws Error якщо користувач вже є учасником кімнати
     */
    addMember: async (roomId, userId, role) => {
        try {
            // ========================================
            // Крок 1: Генерація унікального ID
            // ========================================
            // Використовуємо композитний ключ для уникнення дублікатів
            const memberId = `${roomId}_${userId}`;

            // ========================================
            // Крок 2: Створення посилання на документ
            // ========================================
            const ref = doc(db, "roomMembers", memberId);

            // ========================================
            // Крок 3: Перевірка чи існує запис
            // ========================================
            // Запобігаємо додаванню користувача двічі
            const snap = await getDoc(ref);

            if (snap.exists()) {
                // Користувач вже є учасником - помилка
                console.log("ERROR: User already exists");
                throw new Error("User already added to this room");
            }

            // Створюємо новий документ з даними учасника
            await setDoc(ref, {
                roomId, // ID кімнати
                userId, // ID користувача
                role, // Роль учасника
            });
        } catch (e: any) {
            throw e;
        }
    },

    // ============================================
    // Перевірка прав адміністратора
    // ============================================
    /**
     * Перевіряє чи є вказаний користувач адміністратором поточної кімнати
     * Використовує поточний стан members (потрібно спочатку викликати fetchMembers)
     *
     * @param userId - ID користувача для перевірки
     * @returns true якщо користувач є адміністратором, false в іншому випадку
     */
    isAdmin: (userId) => {
        // Шукаємо в списку учасників запис з відповідним userId та роллю admin
        return get().members.some(
            (m) => m.userId === userId && m.role === "admin",
        );
    },
}));
