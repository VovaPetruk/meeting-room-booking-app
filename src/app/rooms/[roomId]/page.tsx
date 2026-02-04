"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import {
    Container,
    Typography,
    Box,
    CircularProgress,
    Card,
    CardContent,
    Chip,
} from "@mui/material";
import AddMemberDialog from "@/components/AddMemberDialog";
import { useState } from "react";
import { Button } from "@mui/material";
import CreateBookingDialog from "@/components/CreateBookingDialog";

import EditRoomDialog from "@/components/EditRoomDialog";
import DeleteRoomDialog from "@/components/DeleteRoomDialog";
import { IconButton, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { useRoomsStore } from "@/store/rooms.store";
import { useBookingsStore } from "@/store/bookings.store";
import { useRoomMembersStore } from "@/store/roomMembers.store";
import { useAuthStore } from "@/store/auth.store";
import type { Booking } from "@/store/bookings.store";
import EditBookingDialog from "@/components/EditBookingDialog";
import DeleteBookingDialog from "@/components/DeleteBookingDialog";

export default function RoomPage() {
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
    const [deletingBooking, setDeletingBooking] = useState<Booking | null>(
        null,
    );

    const { roomId } = useParams<{ roomId: string }>();

    const [open, setOpen] = useState(false);

    const { rooms, fetchRooms } = useRoomsStore();
    const { bookings, fetchBookings, loading } = useBookingsStore();

    const room = rooms.find((r) => r.id === roomId);

    const [openAdd, setOpenAdd] = useState(false);

    const { user } = useAuthStore();
    const { members, fetchMembers, isAdmin } = useRoomMembersStore();

    const admin = user ? isAdmin(user.uid) : false;

    useEffect(() => {
        fetchMembers(roomId);
    }, [roomId, fetchMembers]);

    useEffect(() => {
        fetchRooms();
        fetchBookings(roomId);
    }, [roomId, fetchRooms, fetchBookings]);

    if (!room) {
        return (
            <Box display="flex" justifyContent="center" mt={10}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            {/* Room info */}
            <Typography variant="h4" fontWeight={600} mb={1}>
                {room.name}{" "}
                <Chip
                    label={admin ? "Admin" : "User"}
                    color={admin ? "error" : "default"}
                    size="small"
                    sx={{ mb: 2 }}
                />
            </Typography>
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

            <Box display="flex" gap={2} mb={3}>
                {admin && (
                    <Button variant="outlined" onClick={() => setOpenAdd(true)}>
                        Add member
                    </Button>
                )}

                {admin && (
                    <Button variant="contained" onClick={() => setOpen(true)}>
                        Create Booking
                    </Button>
                )}
            </Box>

            <Typography color="text.secondary" mb={4}>
                {room.description}
            </Typography>

            {/* Bookings header */}
            <Typography variant="h6" mb={2}>
                Bookings
            </Typography>

            {loading ? (
                <Box display="flex" justifyContent="center" mt={4}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    <Box display="flex" flexDirection="column" gap={2}>
                        {bookings.map((b) => (
                            <Card key={b.id}>
                                <CardContent>
                                    <Typography fontWeight={600}>
                                        {new Date(
                                            b.startTime.seconds * 1000,
                                        ).toLocaleString()}
                                        {" — "}
                                        {new Date(
                                            b.endTime.seconds * 1000,
                                        ).toLocaleString()}
                                    </Typography>

                                    <Typography color="text.secondary">
                                        {b.description || "No description"}
                                    </Typography>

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

                    {bookings.length === 0 && (
                        <Typography mt={2} color="text.secondary">
                            No bookings yet.
                        </Typography>
                    )}
                </>
            )}

            <CreateBookingDialog
                roomId={roomId}
                open={open}
                onClose={() => setOpen(false)}
            />
            <AddMemberDialog
                roomId={roomId}
                open={openAdd}
                onClose={() => setOpenAdd(false)}
            />
            <EditRoomDialog
                room={room}
                open={openEdit}
                onClose={() => setOpenEdit(false)}
            />

            <DeleteRoomDialog
                roomId={room.id}
                open={openDelete}
                onClose={() => setOpenDelete(false)}
            />
            {editingBooking && (
                <EditBookingDialog
                    booking={editingBooking}
                    open
                    onClose={() => setEditingBooking(null)}
                />
            )}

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
