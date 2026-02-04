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

export type RoomMember = {
    id: string;
    roomId: string;
    userId: string;
    role: "admin" | "user";
};

type RoomMembersState = {
    members: RoomMember[];
    loading: boolean;

    fetchMembers: (roomId: string) => Promise<void>;
    addMember: (
        roomId: string,
        userId: string,
        role: "admin" | "user",
    ) => Promise<void>;
    isAdmin: (userId: string) => boolean;
};

export const useRoomMembersStore = create<RoomMembersState>((set, get) => ({
    members: [],
    loading: false,

    // ✅ SAFE FETCH
    fetchMembers: async (roomId) => {
        set({ loading: true });

        try {
            const q = query(
                collection(db, "roomMembers"),
                where("roomId", "==", roomId),
            );

            const snap = await getDocs(q);

            const members: RoomMember[] = snap.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<RoomMember, "id">),
            }));

            set({ members, loading: false });
        } catch (e) {
            console.error("fetchMembers error", e);
            set({ members: [], loading: false });
        }
    },

    // ✅ SAFE ADD (NO OVERWRITE)
    // У roomMembers.store.ts
    addMember: async (roomId, userId, role) => {
        try {
            console.log("=== ADD MEMBER START ===");
            console.log("roomId:", roomId);
            console.log("userId:", userId);
            console.log("role:", role);
            console.log("Current user:", auth.currentUser?.uid);
            console.log("Current user email:", auth.currentUser?.email);

            const memberId = `${roomId}_${userId}`;
            console.log("Generated memberId:", memberId);

            const ref = doc(db, "roomMembers", memberId);
            console.log("Document path:", ref.path);

            const snap = await getDoc(ref);
            console.log("Document exists?", snap.exists());

            if (snap.exists()) {
                console.log("ERROR: User already exists");
                throw new Error("User already added to this room");
            }

            console.log("Attempting setDoc with data:", {
                roomId,
                userId,
                role,
            });

            await setDoc(ref, {
                roomId,
                userId,
                role,
            });

            console.log("✅ ADD MEMBER SUCCESS");
        } catch (e: any) {
            console.error("❌ ADD MEMBER ERROR:");
            console.error("Error code:", e.code);
            console.error("Error message:", e.message);
            console.error("Full error:", e);
            throw e;
        }
    },

    isAdmin: (userId) => {
        return get().members.some(
            (m) => m.userId === userId && m.role === "admin",
        );
    },
}));
