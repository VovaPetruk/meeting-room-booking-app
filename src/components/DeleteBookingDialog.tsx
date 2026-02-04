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

type Props = {
    bookingId: string;
    roomId: string;
    open: boolean;
    onClose: () => void;
};

export default function DeleteBookingDialog({
    bookingId,
    roomId,
    open,
    onClose,
}: Props) {
    const deleteBooking = useBookingsStore((s) => s.deleteBooking);
    const fetchBookings = useBookingsStore((s) => s.fetchBookings);

    const handleDelete = async () => {
        await deleteBooking(bookingId);
        await fetchBookings(roomId);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Cancel booking</DialogTitle>
            <DialogContent>
                <Typography>
                    Are you sure you want to cancel this booking?
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>No</Button>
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
