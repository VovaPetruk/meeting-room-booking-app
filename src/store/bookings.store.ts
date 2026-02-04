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

export type Booking = {
    id: string;
    roomId: string;
    startTime: Timestamp;
    endTime: Timestamp;
    description: string;
};

type BookingsState = {
    bookings: Booking[];
    loading: boolean;

    fetchBookings: (roomId: string) => Promise<void>;
    createBooking: (
        roomId: string,
        start: Date,
        end: Date,
        description: string,
    ) => Promise<boolean>;
    updateBooking: (
        id: string,
        roomId: string,
        start: Date,
        end: Date,
        description: string,
    ) => Promise<boolean>;

    deleteBooking: (id: string) => Promise<void>;
};

export const useBookingsStore = create<BookingsState>((set) => ({
    bookings: [],
    loading: false,

    // ✅ SAFE FETCH
    fetchBookings: async (roomId) => {
        set({ loading: true });

        try {
            const q = query(
                collection(db, "bookings"),
                where("roomId", "==", roomId),
                orderBy("startTime", "asc"),
            );

            const snap = await getDocs(q);

            const bookings: Booking[] = snap.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Booking, "id">),
            }));

            set({ bookings, loading: false });
        } catch (e) {
            console.error("fetchBookings error", e);
            set({ bookings: [], loading: false });
        }
    },

    // ✅ SAFE CREATE
    createBooking: async (roomId, start, end, description) => {
        if (end <= start) return false;

        const q = query(
            collection(db, "bookings"),
            where("roomId", "==", roomId),
        );

        const snap = await getDocs(q);

        const hasConflict = snap.docs.some((doc) => {
            const b = doc.data();
            const existingStart = b.startTime.toDate();
            const existingEnd = b.endTime.toDate();

            return start < existingEnd && end > existingStart;
        });

        if (hasConflict) return false;

        await addDoc(collection(db, "bookings"), {
            roomId,
            startTime: Timestamp.fromDate(start),
            endTime: Timestamp.fromDate(end),
            description,
        });

        return true;
    },
    updateBooking: async (id, roomId, start, end, description) => {
        if (end <= start) return false;

        const q = query(
            collection(db, "bookings"),
            where("roomId", "==", roomId),
        );

        const snap = await getDocs(q);

        const hasConflict = snap.docs.some((d) => {
            if (d.id === id) return false;

            const b = d.data();
            const s = b.startTime.toDate();
            const e = b.endTime.toDate();

            return start < e && end > s;
        });

        if (hasConflict) return false;

        await updateDoc(doc(db, "bookings", id), {
            startTime: Timestamp.fromDate(start),
            endTime: Timestamp.fromDate(end),
            description,
        });

        return true;
    },

    deleteBooking: async (id) => {
        await deleteDoc(doc(db, "bookings", id));
    },
}));
