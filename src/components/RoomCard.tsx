"use client";

import { Card, CardContent, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { Room } from "@/store/rooms.store";

type Props = {
    room: Room;
};

export default function RoomCard({ room }: Props) {
    const router = useRouter();

    return (
        <Card
            onClick={() => router.push(`/rooms/${room.id}`)}
            sx={{
                cursor: "pointer",
                transition: "0.2s",
                "&:hover": {
                    boxShadow: 6,
                },
            }}
        >
            <CardContent>
                <Typography variant="h6">{room.name}</Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                >
                    {room.description || "No description"}
                </Typography>
            </CardContent>
        </Card>
    );
}
