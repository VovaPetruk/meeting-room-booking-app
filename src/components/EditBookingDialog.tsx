"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Stack,
    TextField,
    Alert,
} from "@mui/material";

import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import dayjs, { Dayjs } from "dayjs";
import { Booking, useBookingsStore } from "@/store/bookings.store";

/**
 * Типи пропсів компонента
 */
type Props = {
    booking: Booking; // Об'єкт бронювання для редагування
    open: boolean; // Чи відкрите модальне вікно
    onClose: () => void; // Функція закриття діалогу
};

/**
 * Діалог редагування існуючого бронювання
 * Дозволяє змінити час початку, завершення та опис бронювання
 * Перевіряє доступність нового часового слоту перед збереженням
 */
export default function EditBookingDialog({ booking, open, onClose }: Props) {
    // ============================================
    // Store функції для роботи з бронюваннями
    // ============================================
    const updateBooking = useBookingsStore((s) => s.updateBooking); // Оновлення бронювання
    const fetchBookings = useBookingsStore((s) => s.fetchBookings); // Оновлення списку бронювань

    // ============================================
    // Стан форми редагування
    // ============================================
    const [start, setStart] = useState<Dayjs>(dayjs()); // Час початку
    const [end, setEnd] = useState<Dayjs>(dayjs()); // Час завершення
    const [description, setDescription] = useState(""); // Опис бронювання

    // ============================================
    // Стан UI
    // ============================================
    const [error, setError] = useState<string | null>(null); // Повідомлення про помилку
    const [loading, setLoading] = useState(false); // Індикатор процесу збереження

    // ============================================
    // Заповнення форми даними бронювання
    // ============================================
    // Коли діалог відкривається, заповнюємо поля поточними даними бронювання
    useEffect(() => {
        if (open) {
            // Конвертуємо Firebase Timestamp в Dayjs об'єкти
            setStart(dayjs(booking.startTime.toDate()));
            setEnd(dayjs(booking.endTime.toDate()));
            // Встановлюємо опис (або порожній рядок якщо опису немає)
            setDescription(booking.description || "");
            // Очищуємо попередні помилки
            setError(null);
        }
    }, [open, booking]); // Перезаповнюємо при зміні booking або відкритті діалогу

    // ============================================
    // Обробка збереження змін
    // ============================================
    const handleSave = async () => {
        setLoading(true); // Показуємо індикатор завантаження

        // Спроба оновити бронювання
        const ok = await updateBooking(
            booking.id, // ID бронювання
            booking.roomId, // ID кімнати (для перевірки конфліктів)
            start.toDate(), // Новий час початку (конвертуємо Dayjs в Date)
            end.toDate(), // Новий час завершення
            description.trim(), // Новий опис (без зайвих пробілів)
        );

        // Перевірка чи вдалось оновити бронювання
        if (!ok) {
            // Якщо ні - показуємо помилку (новий час конфліктує з іншим бронюванням)
            setError("This time slot is already booked.");
            setLoading(false);
            return;
        }

        // Успішно оновлено - оновлюємо список бронювань
        await fetchBookings(booking.roomId);

        // Закриваємо діалог
        setLoading(false);
        onClose();
    };

    // ============================================
    // Рендер діалогу
    // ============================================
    return (
        // Провайдер для роботи з датами (Dayjs адаптер)
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                {/* Заголовок діалогу */}
                <DialogTitle>Edit booking</DialogTitle>

                {/* ============================================ */}
                {/* Контент діалогу - форма редагування */}
                {/* ============================================ */}
                <DialogContent>
                    <Stack spacing={2} mt={1}>
                        {/* Повідомлення про помилку */}
                        {error && <Alert severity="error">{error}</Alert>}

                        {/* Вибір нового часу початку */}
                        <DateTimePicker
                            label="Start time"
                            value={start}
                            onChange={(v) => v && setStart(v)}
                        />

                        {/* Вибір нового часу завершення */}
                        {/* minDateTime обмежує вибір - не раніше часу початку */}
                        <DateTimePicker
                            label="End time"
                            value={end}
                            minDateTime={start}
                            onChange={(v) => v && setEnd(v)}
                        />

                        {/* Поле редагування опису */}
                        <TextField
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            multiline
                            rows={3}
                        />
                    </Stack>
                </DialogContent>

                {/* ============================================ */}
                {/* Кнопки дій */}
                {/* ============================================ */}
                <DialogActions>
                    {/* Кнопка скасування змін */}
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>

                    {/* Кнопка збереження змін */}
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={loading}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    );
}
