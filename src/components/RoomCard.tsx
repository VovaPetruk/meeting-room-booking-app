"use client";

import { Card, CardContent, Typography } from "@mui/material";

export default function RoomCard({ room }: any) {
    return (
        <Card>
            <CardContent>
                <Typography variant="h6">{room.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                    {room.description}
                </Typography>
            </CardContent>
        </Card>
    );
}
