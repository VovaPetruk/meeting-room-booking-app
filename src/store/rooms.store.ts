"use client";

import { create } from "zustand";
import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    setDoc,
    getDoc,
    query,
    where,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

// ============================================
// Типи даних
// ============================================

/**
 * Тип кімнати в системі
 */
export type Room = {
    id: string; // Унікальний ідентифікатор кімнати
    name: string; // Назва кімнати
    description: string; // Опис кімнати
};

/**
 * Стан та методи store для управління кімнатами
 */
type RoomsState = {
    // Стан
    rooms: Room[]; // Список кімнат доступних поточному користувачу
    loading: boolean; // Індикатор завантаження

    // Методи
    fetchRooms: () => Promise<void>; // Завантаження кімнат з урахуванням прав доступу
    createRoom: (name: string, description: string) => Promise<void>; // Створення нової кімнати
    updateRoom: (id: string, data: Partial<Omit<Room, "id">>) => Promise<void>; // Оновлення даних кімнати
    deleteRoom: (id: string) => Promise<void>; // Видалення кімнати
};

// ============================================
// Zustand Store
// ============================================

export const useRoomsStore = create<RoomsState>((set) => ({
    // ============================================
    // Початковий стан
    // ============================================
    rooms: [], // Порожній список кімнат
    loading: false, // Не завантажуємо на старті

    // ============================================
    // Завантаження кімнат з урахуванням прав доступу
    // ============================================
    /**
     * Завантажує кімнати до яких користувач має доступ
     * Працює через колекцію roomMembers - спочатку знаходимо membership,
     * потім завантажуємо дані кімнат
     */
    fetchRooms: async () => {
        const user = auth.currentUser;
        // Перевіряємо чи користувач авторизований
        if (!user) return;

        set({ loading: true }); // Показуємо індикатор завантаження

        try {
            // Крок 1: Отримуємо всі записи membership для поточного користувача
            // Це дає нам список ID кімнат до яких користувач має доступ
            const membersSnap = await getDocs(
                query(
                    collection(db, "roomMembers"),
                    where("userId", "==", user.uid),
                ),
            );

            const rooms: Room[] = [];

            // Крок 2: Для кожного membership завантажуємо дані кімнати
            for (const m of membersSnap.docs) {
                const roomId = m.data().roomId;

                try {
                    // Намагаємося отримати дані кімнати
                    const roomSnap = await getDoc(doc(db, "rooms", roomId));

                    // Якщо кімната існує - додаємо до списку
                    if (roomSnap.exists()) {
                        rooms.push({
                            id: roomSnap.id,
                            ...(roomSnap.data() as Omit<Room, "id">),
                        });
                    }
                } catch {
                    // Обробка помилок доступу
                    // Якщо Firestore Security Rules заборонили доступ - просто ігноруємо
                    console.warn("No access to room", roomId);
                }
            }

            // Оновлюємо стан з завантаженими кімнатами
            set({ rooms, loading: false });
        } catch (e) {
            // Обробка критичних помилок
            console.error("fetchRooms error", e);
            set({ loading: false });
        }
    },

    // ============================================
    // Створення нової кімнати
    // ============================================
    /**
     * Створює нову кімнату та автоматично додає створювача як адміністратора
     *
     * @param name - Назва кімнати
     * @param description - Опис кімнати
     */
    createRoom: async (name, description) => {
        const user = auth.currentUser;
        // Перевіряємо чи користувач авторизований
        if (!user) return;

        // Крок 1: Створюємо запис кімнати в колекції rooms
        const roomRef = await addDoc(collection(db, "rooms"), {
            name,
            description,
            createdAt: new Date(), // Час створення
        });

        // Крок 2: Додаємо створювача як адміністратора кімнати
        // Використовуємо композитний ключ {roomId}_{userId} для унікальності
        await setDoc(doc(db, "roomMembers", `${roomRef.id}_${user.uid}`), {
            roomId: roomRef.id, // ID створеної кімнати
            userId: user.uid, // ID користувача
            role: "admin", // Створювач автоматично стає адміном
        });
    },

    // ============================================
    // Оновлення даних кімнати
    // ============================================
    /**
     * Оновлює інформацію про кімнату (назву, опис тощо)
     *
     * @param id - ID кімнати для оновлення
     * @param data - Часткові дані для оновлення (без ID)
     */
    updateRoom: async (id, data) => {
        await updateDoc(doc(db, "rooms", id), data);
    },

    // ============================================
    // Видалення кімнати
    // ============================================
    /**
     * Видаляє кімнату з бази даних
     * Примітка: membership записи також повинні бути видалені
     * (зазвичай через Firestore triggers або окремою логікою)
     *
     * @param id - ID кімнати для видалення
     */
    deleteRoom: async (id) => {
        await deleteDoc(doc(db, "rooms", id));
    },
}));
