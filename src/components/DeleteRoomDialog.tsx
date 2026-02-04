"use client";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";

import { useRoomsStore } from "@/store/rooms.store";

type Props = {
    roomId: string;
    open: boolean;
    onClose: () => void;
};

export default function DeleteRoomDialog({ roomId, open, onClose }: Props) {
    const router = useRouter();
    const { deleteRoom, fetchRooms } = useRoomsStore();

    const handleDelete = async () => {
        await deleteRoom(roomId);
        await fetchRooms();
        router.push("/");
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Delete room</DialogTitle>

            <DialogContent>
                <Typography>
                    Are you sure you want to delete this room? This action
                    cannot be undone.
                </Typography>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    color="error"
                    variant="contained"
                    onClick={handleDelete}
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
}
