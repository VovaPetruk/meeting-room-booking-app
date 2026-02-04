"use client";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";

import { useBookingsStore } from "@/store/bookings.store";

/**
 * Діалог підтвердження скасування бронювання
 *
 * Відображається як модальне вікно.
 * Дозволяє користувачу підтвердити або скасувати
 * видалення конкретного бронювання.
 */
type Props = {
    bookingId: string; // ID бронювання, яке потрібно видалити
    roomId: string; // ID кімнати (потрібен для оновлення списку бронювань)
    open: boolean; // Чи відкрите діалогове вікно
    onClose: () => void; // Callback для закриття діалогу
};

export default function DeleteBookingDialog({
    bookingId,
    roomId,
    open,
    onClose,
}: Props) {
    // ============================================
    // Zustand store: дії для роботи з бронюваннями
    // ============================================
    const deleteBooking = useBookingsStore((s) => s.deleteBooking);
    const fetchBookings = useBookingsStore((s) => s.fetchBookings);

    // ============================================
    // Обробка видалення бронювання
    // ============================================
    /**
     * Видаляє бронювання та оновлює список бронювань кімнати
     */
    const handleDelete = async () => {
        // Видалення бронювання за його ID
        await deleteBooking(bookingId);

        // Повторне завантаження бронювань для поточної кімнати
        await fetchBookings(roomId);

        // Закриття діалогового вікна після успішної операції
        onClose();
    };

    // ============================================
    // Рендер діалогу підтвердження
    // ============================================
    return (
        <Dialog open={open} onClose={onClose}>
            {/* Заголовок діалогу */}
            <DialogTitle>Cancel booking</DialogTitle>

            {/* Основний текст підтвердження */}
            <DialogContent>
                <Typography>
                    Are you sure you want to cancel this booking?
                </Typography>
            </DialogContent>

            {/* Кнопки дій */}
            <DialogActions>
                {/* Скасування дії */}
                <Button onClick={onClose}>No</Button>

                {/* Підтвердження видалення */}
                <Button
                    color="error"
                    variant="contained"
                    onClick={handleDelete}
                >
                    Yes, cancel
                </Button>
            </DialogActions>
        </Dialog>
    );
}
