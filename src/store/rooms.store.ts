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

export type Room = {
    id: string;
    name: string;
    description: string;
};

type RoomsState = {
    rooms: Room[];
    loading: boolean;

    fetchRooms: () => Promise<void>;
    createRoom: (name: string, description: string) => Promise<void>;
    updateRoom: (id: string, data: Partial<Omit<Room, "id">>) => Promise<void>;
    deleteRoom: (id: string) => Promise<void>;
};

export const useRoomsStore = create<RoomsState>((set) => ({
    rooms: [],
    loading: false,

    // 🔥 ПРАВИЛЬНИЙ FETCH З УРАХУВАННЯМ ROLES
    fetchRooms: async () => {
        const user = auth.currentUser;
        if (!user) return;

        set({ loading: true });

        try {
            // 1️⃣ Беремо всі membership поточного користувача
            const membersSnap = await getDocs(
                query(
                    collection(db, "roomMembers"),
                    where("userId", "==", user.uid),
                ),
            );

            const rooms: Room[] = [];

            // 2️⃣ По кожному roomId читаємо room
            for (const m of membersSnap.docs) {
                const roomId = m.data().roomId;

                try {
                    const roomSnap = await getDoc(doc(db, "rooms", roomId));
                    if (roomSnap.exists()) {
                        rooms.push({
                            id: roomSnap.id,
                            ...(roomSnap.data() as Omit<Room, "id">),
                        });
                    }
                } catch {
                    // ❗ permission denied → ігноруємо
                    console.warn("No access to room", roomId);
                }
            }

            set({ rooms, loading: false });
        } catch (e) {
            console.error("fetchRooms error", e);
            set({ loading: false });
        }
    },

    // ✅ CREATE ROOM + ADMIN MEMBERSHIP
    createRoom: async (name, description) => {
        const user = auth.currentUser;
        if (!user) return;

        const roomRef = await addDoc(collection(db, "rooms"), {
            name,
            description,
            createdAt: new Date(),
        });

        await setDoc(doc(db, "roomMembers", `${roomRef.id}_${user.uid}`), {
            roomId: roomRef.id,
            userId: user.uid,
            role: "admin",
        });
    },

    updateRoom: async (id, data) => {
        await updateDoc(doc(db, "rooms", id), data);
    },

    deleteRoom: async (id) => {
        await deleteDoc(doc(db, "rooms", id));
    },
}));
