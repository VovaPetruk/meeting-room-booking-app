"use client";

import { useEffect } from "react";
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

export default function Home() {
    const router = useRouter();

    const { user, loading } = useAuthStore();
    const { rooms, fetchRooms } = useRoomsStore();

    // 🔐 редірект якщо не авторизований
    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    // 📦 завантажити кімнати
    useEffect(() => {
        if (user) {
            fetchRooms();
        }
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
            {/* Header */}
            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={4}
            >
                <Typography variant="h4" fontWeight={600}>
                    Meeting Rooms
                </Typography>

                <Button
                    variant="contained"
                    onClick={() => router.push("/rooms")}
                >
                    Create Room
                </Button>
            </Box>

            {/* Rooms list */}
            <Box
                display="grid"
                gridTemplateColumns="repeat(auto-fill, minmax(280px, 1fr))"
                gap={2}
            >
                {rooms.map((room) => (
                    <RoomCard key={room.id} room={room} />
                ))}
            </Box>

            {/* Empty state */}
            {rooms.length === 0 && (
                <Typography mt={4} color="text.secondary">
                    No rooms yet. Create your first meeting room.
                </Typography>
            )}
        </Container>
    );
}
