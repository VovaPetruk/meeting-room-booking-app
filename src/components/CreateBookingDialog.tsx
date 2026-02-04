"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    Alert,
} from "@mui/material";

import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import dayjs, { Dayjs } from "dayjs";

import { useBookingsStore } from "@/store/bookings.store";

/**
 * Типи пропсів компонента
 */
type Props = {
    roomId: string; // ID кімнати для якої створюємо бронювання
    open: boolean; // Чи відкрите модальне вікно
    onClose: () => void; // Функція закриття діалогу
};

/**
 * Діалог створення нового бронювання кімнати
 * Дозволяє вибрати час початку та завершення, додати опис
 * Перевіряє доступність часового слоту перед створенням
 */
export default function CreateBookingDialog({ roomId, open, onClose }: Props) {
    // ============================================
    // Store функції для роботи з бронюваннями
    // ============================================
    const createBooking = useBookingsStore((s) => s.createBooking); // Створення бронювання
    const fetchBookings = useBookingsStore((s) => s.fetchBookings); // Оновлення списку бронювань

    // ============================================
    // Стан форми бронювання
    // ============================================
    const [start, setStart] = useState<Dayjs>(dayjs()); // Час початку (за замовчуванням - зараз)
    const [end, setEnd] = useState<Dayjs>(dayjs().add(1, "hour")); // Час завершення (за замовчуванням - через годину)
    const [description, setDescription] = useState(""); // Опис бронювання

    // ============================================
    // Стан UI
    // ============================================
    const [loading, setLoading] = useState(false); // Індикатор процесу створення
    const [error, setError] = useState<string | null>(null); // Повідомлення про помилку

    // ============================================
    // Скидання стану при відкритті діалогу
    // ============================================
    // Коли діалог відкривається, повертаємо всі поля до початкових значень
    useEffect(() => {
        if (open) {
            setStart(dayjs()); // Початок = поточний час
            setEnd(dayjs().add(1, "hour")); // Кінець = через годину
            setDescription(""); // Очищуємо опис
            setError(null); // Очищуємо помилки
        }
    }, [open]);

    // ============================================
    // Обробка створення бронювання
    // ============================================
    const handleSubmit = async () => {
        // Перевірка: чи вибрані дати
        if (!start || !end) return;

        // Валідація: кінцевий час має бути після початкового
        if (end.isSame(start) || end.isBefore(start)) {
            setError("End time must be after start time.");
            return;
        }

        setLoading(true); // Показуємо індикатор завантаження
        setError(null); // Очищуємо попередні помилки

        // Спроба створити бронювання
        const success = await createBooking(
            roomId,
            start.toDate(), // Конвертуємо Dayjs в Date
            end.toDate(),
            description.trim(), // Видаляємо зайві пробіли з опису
        );

        // Перевірка чи вдалось створити бронювання
        if (!success) {
            // Якщо ні - показуємо помилку (час вже зайнятий)
            setError("This time slot is already booked.");
            setLoading(false);
            return;
        }

        // Успішно створено - оновлюємо список бронювань
        await fetchBookings(roomId);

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
                <DialogTitle>Create Booking</DialogTitle>

                {/* ============================================ */}
                {/* Контент діалогу - форма бронювання */}
                {/* ============================================ */}
                <DialogContent>
                    <Stack spacing={2} mt={1}>
                        {/* Повідомлення про помилку */}
                        {error && <Alert severity="error">{error}</Alert>}

                        {/* Вибір часу початку */}
                        <DateTimePicker
                            label="Start time"
                            value={start}
                            onChange={(v) => v && setStart(v)}
                        />

                        {/* Вибір часу завершення */}
                        {/* minDateTime обмежує вибір - не раніше часу початку */}
                        <DateTimePicker
                            label="End time"
                            value={end}
                            minDateTime={start}
                            onChange={(v) => v && setEnd(v)}
                        />

                        {/* Поле опису бронювання */}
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

                {/* ============================================ */}
                {/* Кнопки дій */}
                {/* ============================================ */}
                <DialogActions>
                    {/* Кнопка скасування */}
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>

                    {/* Кнопка створення бронювання */}
                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        Create
                    </Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    );
}
