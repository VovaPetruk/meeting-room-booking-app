"use client";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";

import { useRoomsStore } from "@/store/rooms.store";

/**
 * Діалог підтвердження видалення кімнати
 *
 * Показує попередження про незворотність дії.
 * Після успішного видалення:
 *  - оновлює список кімнат
 *  - перенаправляє користувача на головну сторінку
 */
type Props = {
    roomId: string; // ID кімнати, яку потрібно видалити
    open: boolean; // Чи відкрите діалогове вікно
    onClose: () => void; // Callback для закриття діалогу
};

export default function DeleteRoomDialog({ roomId, open, onClose }: Props) {
    // ============================================
    // Hooks: навігація та робота зі store
    // ============================================
    const router = useRouter();
    const { deleteRoom, fetchRooms } = useRoomsStore();

    // ============================================
    // Обробка видалення кімнати
    // ============================================
    /**
     * Видаляє кімнату та виконує post-action:
     * 1. Оновлює список кімнат
     * 2. Перенаправляє користувача на головну сторінку
     */
    const handleDelete = async () => {
        // Видалення кімнати за ID
        await deleteRoom(roomId);

        // Оновлення списку кімнат після видалення
        await fetchRooms();

        // Перехід на головну сторінку,
        // оскільки поточна кімната більше не існує
        router.push("/");
    };

    // ============================================
    // Рендер діалогу підтвердження
    // ============================================
    return (
        <Dialog open={open} onClose={onClose}>
            {/* Заголовок діалогу */}
            <DialogTitle>Delete room</DialogTitle>

            {/* Попереджувальний текст */}
            <DialogContent>
                <Typography>
                    Are you sure you want to delete this room? This action
                    cannot be undone.
                </Typography>
            </DialogContent>

            {/* Кнопки дій */}
            <DialogActions>
                {/* Закриття діалогу без видалення */}
                <Button onClick={onClose}>Cancel</Button>

                {/* Підтвердження видалення */}
                <Button
                    color="error"
                    variant="contained"
                    onClick={handleDelete}
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
}
