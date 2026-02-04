"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Container,
    TextField,
    Button,
    Typography,
    Box,
    Alert,
} from "@mui/material";

import { useAuthStore } from "@/store/auth.store";

export default function LoginPage() {
    const router = useRouter();
    const { login, user } = useAuthStore();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            router.push("/");
        }
    }, [user, router]);

    const handleSubmit = async () => {
        setError(null);
        setLoading(true);

        try {
            await login(email, password);
            router.push("/");
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="xs" sx={{ mt: 10 }}>
            <Typography variant="h5" mb={3} fontWeight={600}>
                Login
            </Typography>

            {error && <Alert severity="error">{error}</Alert>}

            <Box display="flex" flexDirection="column" gap={2} mt={2}>
                <TextField
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    fullWidth
                />

                <TextField
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    fullWidth
                />

                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!email || !password || loading}
                >
                    Login
                </Button>

                <Button onClick={() => router.push("/register")}>
                    Create account
                </Button>
            </Box>
        </Container>
    );
}
