"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Container,
    Typography,
    Button,
    Box,
    CircularProgress,
} from "@mui/material";

import { useAuthStore } from "@/store/auth.store";
import { useRoomsStore } from "@/store/rooms.store";
import RoomCard from "@/components/RoomCard";
import CreateRoomDialog from "@/components/CreateRoomDialog";

/**
 * Головна сторінка застосунку
 *
 * Відображає список кімнат для зустрічей.
 * Доступна тільки для авторизованих користувачів.
 * Дозволяє створювати нові кімнати.
 */
export default function Home() {
    // ============================================
    // Hooks для навігації та доступу до store
    // ============================================
    const router = useRouter();

    const { user, loading } = useAuthStore();
    const { rooms, fetchRooms } = useRoomsStore();

    // ============================================
    // Локальний стан UI
    // ============================================
    const [open, setOpen] = useState(false); // Стан відкриття діалогу створення кімнати

    // ============================================
    // Захист сторінки (route guard)
    // ============================================
    /**
     * Якщо:
     *  - перевірка авторизації завершилась
     *  - і користувач не авторизований
     *
     * → перенаправляємо на сторінку входу
     */
    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    // ============================================
    // Завантаження кімнат
    // ============================================
    /**
     * Завантажуємо список кімнат
     * лише після підтвердження авторизації
     */
    useEffect(() => {
        if (user) fetchRooms();
    }, [user, fetchRooms]);

    // ============================================
    // Стан завантаження / очікування авторизації
    // ============================================
    /**
     * Поки:
     *  - триває перевірка авторизації
     *  - або користувач ще не доступний
     *
     * показуємо індикатор завантаження
     */
    if (loading || !user) {
        return (
            <Box display="flex" justifyContent="center" mt={10}>
                <CircularProgress />
            </Box>
        );
    }

    // ============================================
    // Основний рендер сторінки
    // ============================================
    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            {/* Заголовок та кнопка створення кімнати */}
            <Box display="flex" justifyContent="space-between" mb={4}>
                <Typography variant="h4" fontWeight={600}>
                    Meeting Rooms
                </Typography>

                <Button variant="contained" onClick={() => setOpen(true)}>
                    Create Room
                </Button>
            </Box>

            {/* Сітка кімнат */}
            <Box
                display="grid"
                gridTemplateColumns="repeat(auto-fill, minmax(280px, 1fr))"
                gap={2}
            >
                {rooms.map((room) => (
                    <RoomCard key={room.id} room={room} />
                ))}
            </Box>

            {/* Повідомлення, якщо кімнат ще немає */}
            {rooms.length === 0 && (
                <Typography mt={4} color="text.secondary">
                    No rooms yet. Create your first meeting room.
                </Typography>
            )}

            {/* Діалог створення кімнати */}
            <CreateRoomDialog open={open} onClose={() => setOpen(false)} />
        </Container>
    );
}
