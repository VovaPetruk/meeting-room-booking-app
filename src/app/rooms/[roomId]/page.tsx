"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
    Container,
    Typography,
    Box,
    CircularProgress,
    Card,
    CardContent,
    Chip,
    Button,
    IconButton,
    Tooltip,
} from "@mui/material";
import AddMemberDialog from "@/components/AddMemberDialog";
import CreateBookingDialog from "@/components/CreateBookingDialog";
import EditRoomDialog from "@/components/EditRoomDialog";
import DeleteRoomDialog from "@/components/DeleteRoomDialog";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useRoomsStore } from "@/store/rooms.store";
import { useBookingsStore } from "@/store/bookings.store";
import { useRoomMembersStore } from "@/store/roomMembers.store";
import { useAuthStore } from "@/store/auth.store";
import type { Booking } from "@/store/bookings.store";
import EditBookingDialog from "@/components/EditBookingDialog";
import DeleteBookingDialog from "@/components/DeleteBookingDialog";

/**
 * Сторінка окремої кімнати з можливістю управління бронюваннями
 * Відображає інформацію про кімнату, список бронювань та надає функції
 * редагування для адміністраторів
 */
export default function RoomPage() {
    // ============================================
    // Стан модальних вікон
    // ============================================
    const [openEdit, setOpenEdit] = useState(false); // Діалог редагування кімнати
    const [openDelete, setOpenDelete] = useState(false); // Діалог видалення кімнати
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null); // Бронювання для редагування
    const [deletingBooking, setDeletingBooking] = useState<Booking | null>(
        null,
    ); // Бронювання для видалення
    const [open, setOpen] = useState(false); // Діалог створення бронювання
    const [openAdd, setOpenAdd] = useState(false); // Діалог додавання учасника

    // ============================================
    // Отримання даних з роутера та сховищ
    // ============================================
    const { roomId } = useParams<{ roomId: string }>(); // ID кімнати з URL
    const { rooms, fetchRooms } = useRoomsStore(); // Список кімнат та функція завантаження
    const { bookings, fetchBookings, loading } = useBookingsStore(); // Бронювання та стан завантаження
    const { user } = useAuthStore(); // Поточний користувач
    const { members, fetchMembers, isAdmin } = useRoomMembersStore(); // Учасники та перевірка прав адміна

    // ============================================
    // Визначення поточної кімнати та прав доступу
    // ============================================
    const room = rooms.find((r) => r.id === roomId); // Знаходимо кімнату за ID
    const admin = user ? isAdmin(user.uid) : false; // Перевіряємо чи користувач є адміном

    // ============================================
    // Завантаження даних при монтуванні компонента
    // ============================================
    // Завантажуємо список учасників кімнати
    useEffect(() => {
        fetchMembers(roomId);
    }, [roomId, fetchMembers]);

    // Завантажуємо кімнати та бронювання
    useEffect(() => {
        fetchRooms();
        fetchBookings(roomId);
    }, [roomId, fetchRooms, fetchBookings]);

    // ============================================
    // Стан завантаження
    // ============================================
    // Показуємо спінер поки кімната не завантажена
    if (!room) {
        return (
            <Box display="flex" justifyContent="center" mt={10}>
                <CircularProgress />
            </Box>
        );
    }

    // ============================================
    // Рендер основного контенту
    // ============================================
    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            {/* ============================================ */}
            {/* Заголовок кімнати та кнопки управління */}
            {/* ============================================ */}
            <Typography variant="h4" fontWeight={600} mb={1}>
                {room.name} {/* Бейдж з роллю користувача */}
                <Chip
                    label={admin ? "Admin" : "User"}
                    color={admin ? "error" : "default"}
                    size="small"
                    sx={{ mb: 2 }}
                />
            </Typography>

            {/* Кнопки редагування та видалення (тільки для адміна) */}
            {admin && (
                <>
                    <Tooltip title="Edit room">
                        <IconButton onClick={() => setOpenEdit(true)}>
                            <EditIcon />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete room">
                        <IconButton
                            color="error"
                            onClick={() => setOpenDelete(true)}
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </>
            )}

            {/* ============================================ */}
            {/* Кнопки дій для адміністратора */}
            {/* ============================================ */}
            <Box display="flex" gap={2} mb={3}>
                {/* Кнопка додавання учасника */}
                {admin && (
                    <Button variant="outlined" onClick={() => setOpenAdd(true)}>
                        Add member
                    </Button>
                )}

                {/* Кнопка створення бронювання */}
                {admin && (
                    <Button variant="contained" onClick={() => setOpen(true)}>
                        Create Booking
                    </Button>
                )}
            </Box>

            {/* Опис кімнати */}
            <Typography color="text.secondary" mb={4}>
                {room.description}
            </Typography>

            {/* ============================================ */}
            {/* Секція бронювань */}
            {/* ============================================ */}
            <Typography variant="h6" mb={2}>
                Bookings
            </Typography>

            {/* Індикатор завантаження бронювань */}
            {loading ? (
                <Box display="flex" justifyContent="center" mt={4}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {/* Список бронювань */}
                    <Box display="flex" flexDirection="column" gap={2}>
                        {bookings.map((b) => (
                            <Card key={b.id}>
                                <CardContent>
                                    {/* Час бронювання */}
                                    <Typography fontWeight={600}>
                                        {new Date(
                                            b.startTime.seconds * 1000,
                                        ).toLocaleString()}
                                        {" — "}
                                        {new Date(
                                            b.endTime.seconds * 1000,
                                        ).toLocaleString()}
                                    </Typography>

                                    {/* Опис бронювання */}
                                    <Typography color="text.secondary">
                                        {b.description || "No description"}
                                    </Typography>

                                    {/* Кнопки управління бронюванням (тільки для адміна) */}
                                    {admin && (
                                        <Box mt={1} display="flex" gap={1}>
                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    setEditingBooking(b)
                                                }
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                size="small"
                                                color="error"
                                                onClick={() =>
                                                    setDeletingBooking(b)
                                                }
                                            >
                                                Cancel
                                            </Button>
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </Box>

                    {/* Повідомлення якщо немає бронювань */}
                    {bookings.length === 0 && (
                        <Typography mt={2} color="text.secondary">
                            No bookings yet.
                        </Typography>
                    )}
                </>
            )}

            {/* ============================================ */}
            {/* Модальні вікна */}
            {/* ============================================ */}
            {/* Діалог створення бронювання */}
            <CreateBookingDialog
                roomId={roomId}
                open={open}
                onClose={() => setOpen(false)}
            />

            {/* Діалог додавання учасника */}
            <AddMemberDialog
                roomId={roomId}
                open={openAdd}
                onClose={() => setOpenAdd(false)}
            />

            {/* Діалог редагування кімнати */}
            <EditRoomDialog
                room={room}
                open={openEdit}
                onClose={() => setOpenEdit(false)}
            />

            {/* Діалог видалення кімнати */}
            <DeleteRoomDialog
                roomId={room.id}
                open={openDelete}
                onClose={() => setOpenDelete(false)}
            />

            {/* Діалог редагування бронювання */}
            {editingBooking && (
                <EditBookingDialog
                    booking={editingBooking}
                    open
                    onClose={() => setEditingBooking(null)}
                />
            )}

            {/* Діалог видалення бронювання */}
            {deletingBooking && (
                <DeleteBookingDialog
                    bookingId={deletingBooking.id}
                    roomId={roomId}
                    open
                    onClose={() => setDeletingBooking(null)}
                />
            )}
        </Container>
    );
}
