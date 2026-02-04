"use client";

import { create } from "zustand";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type AppUser = {
    id: string;
    name: string;
    email: string;
};

type UsersState = {
    findUserByEmail: (email: string) => Promise<AppUser | null>;
};

export const useUsersStore = create<UsersState>(() => ({
    findUserByEmail: async (email) => {
        const q = query(collection(db, "users"), where("email", "==", email));

        const snap = await getDocs(q);

        if (snap.empty) return null;

        const docSnap = snap.docs[0];

        return {
            id: docSnap.id,
            ...(docSnap.data() as Omit<AppUser, "id">),
        };
    },
}));
