"use client";

import { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Stack,
} from "@mui/material";

import { useRoomsStore } from "@/store/rooms.store";

/**
 * Діалогове вікно створення кімнати для зустрічей
 *
 * Відображається як модальне вікно (MUI Dialog).
 * Дозволяє ввести назву та опис кімнати,
 * створити її через store та оновити список кімнат.
 */
type Props = {
    open: boolean; // Чи відкрите діалогове вікно
    onClose: () => void; // Callback для закриття діалогу
};

export default function CreateRoomDialog({ open, onClose }: Props) {
    // ============================================
    // Zustand store: дії для роботи з кімнатами
    // ============================================
    const { createRoom, fetchRooms } = useRoomsStore();

    // ============================================
    // Локальний стан форми
    // ============================================
    const [name, setName] = useState(""); // Назва кімнати
    const [description, setDescription] = useState(""); // Опис кімнати
    const [loading, setLoading] = useState(false); // Індикатор створення кімнати

    // ============================================
    // Обробка створення кімнати
    // ============================================
    /**
     * Створює нову кімнату:
     * 1. Перевіряє, чи введена назва
     * 2. Викликає createRoom
     * 3. Оновлює список кімнат
     * 4. Очищує форму та закриває діалог
     */
    const handleSubmit = async () => {
        // Не дозволяємо створювати кімнату без назви
        if (!name.trim()) return;

        try {
            setLoading(true);

            // Створення кімнати (наприклад, через Firebase)
            await createRoom(name.trim(), description.trim());

            // Оновлення списку кімнат після створення
            await fetchRooms();

            // Скидання полів форми
            setName("");
            setDescription("");

            // Закриття діалогу
            onClose();
        } finally {
            // Вимикаємо loading незалежно від результату
            setLoading(false);
        }
    };

    // ============================================
    // Рендер діалогового вікна
    // ============================================
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            {/* Заголовок діалогу */}
            <DialogTitle>Create Meeting Room</DialogTitle>

            {/* Контент діалогу */}
            <DialogContent>
                {/* Stack використовується для вертикального відступу між полями */}
                <Stack spacing={2} mt={1}>
                    {/* Поле назви кімнати */}
                    <TextField
                        label="Room name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                        required
                    />

                    {/* Поле опису кімнати */}
                    <TextField
                        label="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        multiline
                        rows={3}
                        fullWidth
                    />
                </Stack>
            </DialogContent>

            {/* Кнопки дій */}
            <DialogActions>
                {/* Закриття без збереження */}
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>

                {/* Створення кімнати */}
                {/* Disabled якщо:
                    - назва порожня
                    - або триває процес створення */}
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!name.trim() || loading}
                >
                    Create
                </Button>
            </DialogActions>
        </Dialog>
    );
}
