"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Stack,
} from "@mui/material";

import { Room, useRoomsStore } from "@/store/rooms.store";

/**
 * Діалог редагування кімнати
 *
 * Дозволяє змінювати назву та опис існуючої кімнати.
 * При відкритті діалогу синхронізує локальний стан
 * з актуальними даними кімнати.
 */
type Props = {
    room: Room; // Поточна кімната, яку редагуємо
    open: boolean; // Чи відкрите діалогове вікно
    onClose: () => void; // Callback для закриття діалогу
};

export default function EditRoomDialog({ room, open, onClose }: Props) {
    // ============================================
    // Zustand store: дії для роботи з кімнатами
    // ============================================
    const { updateRoom, fetchRooms } = useRoomsStore();

    // ============================================
    // Локальний стан форми редагування
    // ============================================
    const [name, setName] = useState(room.name); // Назва кімнати
    const [description, setDescription] = useState(room.description); // Опис кімнати
    const [loading, setLoading] = useState(false); // Індикатор збереження змін

    // ============================================
    // Синхронізація стану при відкритті діалогу
    // ============================================
    /**
     * При кожному відкритті діалогу:
     * - оновлюємо локальний state
     * - щоб показувати актуальні дані кімнати
     *
     * Це важливо, якщо:
     * - користувач редагує різні кімнати
     * - або дані оновились у store без перезавантаження сторінки
     */
    useEffect(() => {
        if (open) {
            setName(room.name);
            setDescription(room.description);
        }
    }, [open, room]);

    // ============================================
    // Обробка збереження змін
    // ============================================
    /**
     * Оновлює дані кімнати:
     * 1. Обрізає зайві пробіли
     * 2. Викликає updateRoom
     * 3. Оновлює список кімнат
     * 4. Закриває діалог
     */
    const handleSave = async () => {
        setLoading(true);

        // Оновлення кімнати за ID
        await updateRoom(room.id, {
            name: name.trim(),
            description: description.trim(),
        });

        // Оновлення списку кімнат після змін
        await fetchRooms();

        setLoading(false);
        onClose();
    };

    // ============================================
    // Рендер діалогу редагування
    // ============================================
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            {/* Заголовок діалогу */}
            <DialogTitle>Edit room</DialogTitle>

            {/* Контент діалогу */}
            <DialogContent>
                <Stack spacing={2} mt={1}>
                    {/* Поле редагування назви кімнати */}
                    <TextField
                        label="Room name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                    />

                    {/* Поле редагування опису кімнати */}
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

                {/* Збереження змін */}
                {/* Disabled якщо:
                    - назва порожня
                    - або триває запит */}
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={!name.trim() || loading}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}
