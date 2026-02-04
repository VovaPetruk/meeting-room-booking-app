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

type Props = {
    room: Room;
    open: boolean;
    onClose: () => void;
};

export default function EditRoomDialog({ room, open, onClose }: Props) {
    const { updateRoom, fetchRooms } = useRoomsStore();

    const [name, setName] = useState(room.name);
    const [description, setDescription] = useState(room.description);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            setName(room.name);
            setDescription(room.description);
        }
    }, [open, room]);

    const handleSave = async () => {
        setLoading(true);
        await updateRoom(room.id, {
            name: name.trim(),
            description: description.trim(),
        });
        await fetchRooms();
        setLoading(false);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Edit room</DialogTitle>

            <DialogContent>
                <Stack spacing={2} mt={1}>
                    <TextField
                        label="Room name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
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
                    onClick={handleSave}
                    disabled={!name.trim() || loading}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}
