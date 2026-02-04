"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Container,
    Typography,
    Button,
    Box,
    CircularProgress,
} from "@mui/material";

import { useAuthStore } from "@/store/auth.store";
import { useRoomsStore } from "@/store/rooms.store";
import RoomCard from "@/components/RoomCard";
import CreateRoomDialog from "@/components/CreateRoomDialog";

export default function Home() {
    const router = useRouter();

    const { user, loading } = useAuthStore();
    const { rooms, fetchRooms } = useRoomsStore();

    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (user) fetchRooms();
    }, [user, fetchRooms]);

    if (loading || !user) {
        return (
            <Box display="flex" justifyContent="center" mt={10}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Box display="flex" justifyContent="space-between" mb={4}>
                <Typography variant="h4" fontWeight={600}>
                    Meeting Rooms
                </Typography>

                <Button variant="contained" onClick={() => setOpen(true)}>
                    Create Room
                </Button>
            </Box>

            <Box
                display="grid"
                gridTemplateColumns="repeat(auto-fill, minmax(280px, 1fr))"
                gap={2}
            >
                {rooms.map((room) => (
                    <RoomCard key={room.id} room={room} />
                ))}
            </Box>

            {rooms.length === 0 && (
                <Typography mt={4} color="text.secondary">
                    No rooms yet. Create your first meeting room.
                </Typography>
            )}

            <CreateRoomDialog open={open} onClose={() => setOpen(false)} />
        </Container>
    );
}
