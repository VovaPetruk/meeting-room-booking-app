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

/**
 * Сторінка реєстрації нового користувача
 * Дозволяє створити обліковий запис з ім'ям, email та паролем
 * Автоматично перенаправляє авторизованих користувачів на головну
 */
export default function RegisterPage() {
    // ============================================
    // Hooks для навігації та авторизації
    // ============================================
    const router = useRouter();
    const { register, user } = useAuthStore();

    // ============================================
    // Стан форми реєстрації
    // ============================================
    const [name, setName] = useState(""); // Ім'я користувача
    const [email, setEmail] = useState(""); // Email для входу
    const [password, setPassword] = useState(""); // Пароль
    const [error, setError] = useState<string | null>(null); // Повідомлення про помилку
    const [loading, setLoading] = useState(false); // Індикатор процесу реєстрації

    // ============================================
    // Перенаправлення авторизованих користувачів
    // ============================================
    // Якщо користувач вже увійшов в систему, redirectимо на головну
    useEffect(() => {
        if (user) {
            router.push("/");
        }
    }, [user, router]);

    // ============================================
    // Обробка реєстрації
    // ============================================
    const handleSubmit = async () => {
        setError(null); // Очищуємо попередні помилки
        setLoading(true); // Показуємо індикатор завантаження

        try {
            // Виконуємо реєстрацію через store
            await register(name, email, password);
            // При успішній реєстрації перенаправляємо на головну
            router.push("/");
        } catch (e: any) {
            // Відображаємо помилку якщо реєстрація не вдалась
            setError(e.message);
        } finally {
            // Вимикаємо індикатор завантаження в будь-якому випадку
            setLoading(false);
        }
    };

    // ============================================
    // Рендер форми реєстрації
    // ============================================
    return (
        <Container maxWidth="xs" sx={{ mt: 10 }}>
            {/* Заголовок сторінки */}
            <Typography variant="h5" mb={3} fontWeight={600}>
                Register
            </Typography>

            {/* Повідомлення про помилку */}
            {error && <Alert severity="error">{error}</Alert>}

            {/* ============================================ */}
            {/* Форма реєстрації */}
            {/* ============================================ */}
            <Box display="flex" flexDirection="column" gap={2} mt={2}>
                {/* Поле введення імені */}
                <TextField
                    label="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    fullWidth
                />

                {/* Поле введення email */}
                <TextField
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    fullWidth
                />

                {/* Поле введення пароля */}
                <TextField
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    fullWidth
                />

                {/* Кнопка реєстрації */}
                {/* Disabled якщо не всі поля заповнені або йде процес реєстрації */}
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!name || !email || !password || loading}
                >
                    Register
                </Button>

                {/* Посилання на сторінку входу */}
                <Button onClick={() => router.push("/login")}>
                    Already have an account?
                </Button>
            </Box>
        </Container>
    );
}
