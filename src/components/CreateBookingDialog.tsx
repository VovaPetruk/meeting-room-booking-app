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

type Props = {
    roomId: string;
    open: boolean;
    onClose: () => void;
};

export default function CreateBookingDialog({ roomId, open, onClose }: Props) {
    const createBooking = useBookingsStore((s) => s.createBooking);
    const fetchBookings = useBookingsStore((s) => s.fetchBookings);

    const [start, setStart] = useState<Dayjs>(dayjs());
    const [end, setEnd] = useState<Dayjs>(dayjs().add(1, "hour"));
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // 🔁 reset state when dialog opens
    useEffect(() => {
        if (open) {
            setStart(dayjs());
            setEnd(dayjs().add(1, "hour"));
            setDescription("");
            setError(null);
        }
    }, [open]);

    const handleSubmit = async () => {
        if (!start || !end) return;

        if (end.isSame(start) || end.isBefore(start)) {
            setError("End time must be after start time.");
            return;
        }

        setLoading(true);
        setError(null);

        const success = await createBooking(
            roomId,
            start.toDate(),
            end.toDate(),
            description.trim(),
        );

        if (!success) {
            setError("This time slot is already booked.");
            setLoading(false);
            return;
        }

        // 🔥 refresh bookings list
        await fetchBookings(roomId);

        setLoading(false);
        onClose();
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>Create Booking</DialogTitle>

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
                            fullWidth
                        />
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>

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
