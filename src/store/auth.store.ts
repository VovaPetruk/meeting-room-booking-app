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

type AuthState = {
    user: User | null;
    loading: boolean;

    initAuthListener: () => void;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,

    initAuthListener: () => {
        onAuthStateChanged(auth, (user) => {
            set({ user, loading: false });
        });
    },

    login: async (email, password) => {
        await signInWithEmailAndPassword(auth, email, password);
    },

    register: async (name, email, password) => {
        const res = await createUserWithEmailAndPassword(auth, email, password);

        if (!res.user) return;

        await updateProfile(res.user, { displayName: name });

        await setDoc(doc(db, "users", res.user.uid), {
            name,
            email,
        });
    },

    logout: async () => {
        await signOut(auth);
    },
}));
