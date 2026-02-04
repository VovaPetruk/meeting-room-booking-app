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

export default function RegisterPage() {
    const router = useRouter();
    const { register, user } = useAuthStore();

    const [name, setName] = useState("");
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
            await register(name, email, password);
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
                Register
            </Typography>

            {error && <Alert severity="error">{error}</Alert>}

            <Box display="flex" flexDirection="column" gap={2} mt={2}>
                <TextField
                    label="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    fullWidth
                />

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
                    disabled={!name || !email || !password || loading}
                >
                    Register
                </Button>

                <Button onClick={() => router.push("/login")}>
                    Already have an account?
                </Button>
            </Box>
        </Container>
    );
}
