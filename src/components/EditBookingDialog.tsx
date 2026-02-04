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

type Props = {
    booking: Booking;
    open: boolean;
    onClose: () => void;
};

export default function EditBookingDialog({ booking, open, onClose }: Props) {
    const updateBooking = useBookingsStore((s) => s.updateBooking);
    const fetchBookings = useBookingsStore((s) => s.fetchBookings);

    const [start, setStart] = useState<Dayjs>(dayjs());
    const [end, setEnd] = useState<Dayjs>(dayjs());
    const [description, setDescription] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            setStart(dayjs(booking.startTime.toDate()));
            setEnd(dayjs(booking.endTime.toDate()));
            setDescription(booking.description || "");
            setError(null);
        }
    }, [open, booking]);

    const handleSave = async () => {
        setLoading(true);

        const ok = await updateBooking(
            booking.id,
            booking.roomId,
            start.toDate(),
            end.toDate(),
            description.trim(),
        );

        if (!ok) {
            setError("This time slot is already booked.");
            setLoading(false);
            return;
        }

        await fetchBookings(booking.roomId);
        setLoading(false);
        onClose();
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>Edit booking</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} mt={1}>
                        {error && <Alert severity="error">{error}</Alert>}

                        <DateTimePicker
                            label="Start time"
                            value={start}
                            onChange={(v) => v && setStart(v)}
                        />

                        <DateTimePicker
                            label="End time"
                            value={end}
                            minDateTime={start}
                            onChange={(v) => v && setEnd(v)}
                        />

                        <TextField
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            multiline
                            rows={3}
                        />
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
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
