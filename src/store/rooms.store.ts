"use client";

import { create } from "zustand";
import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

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

    fetchRooms: async () => {
        set({ loading: true });

        const snapshot = await getDocs(collection(db, "rooms"));

        const rooms: Room[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<Room, "id">),
        }));

        set({ rooms, loading: false });
    },

    createRoom: async (name, description) => {
        await addDoc(collection(db, "rooms"), { name, description });
    },

    updateRoom: async (id, data) => {
        await updateDoc(doc(db, "rooms", id), data);
    },

    deleteRoom: async (id) => {
        await deleteDoc(doc(db, "rooms", id));
    },
}));
