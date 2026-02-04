"use client";

import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function Header() {
    const router = useRouter();
    const { user, logout } = useAuthStore();

    if (!user) return null;

    return (
        <AppBar position="static" elevation={0}>
            <Toolbar>
                <Typography
                    variant="h6"
                    sx={{ flexGrow: 1, cursor: "pointer" }}
                    onClick={() => router.push("/")}
                >
                    Meeting Rooms
                </Typography>

                <Box display="flex" alignItems="center" gap={2}>
                    <Typography variant="body2">{user.email}</Typography>

                    <Button
                        color="inherit"
                        onClick={async () => {
                            await logout();
                            router.push("/login");
                        }}
                    >
                        Logout
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
