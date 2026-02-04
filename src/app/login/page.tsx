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
 * Сторінка входу в систему
 * Дозволяє користувачам авторизуватись за допомогою email та пароля
 * Автоматично перенаправляє вже авторизованих користувачів на головну
 */
export default function LoginPage() {
    // ============================================
    // Hooks для навігації та авторизації
    // ============================================
    const router = useRouter();
    const { login, user } = useAuthStore();

    // ============================================
    // Стан форми входу
    // ============================================
    const [email, setEmail] = useState(""); // Email для входу
    const [password, setPassword] = useState(""); // Пароль
    const [error, setError] = useState<string | null>(null); // Повідомлення про помилку авторизації
    const [loading, setLoading] = useState(false); // Індикатор процесу входу

    // ============================================
    // Перенаправлення авторизованих користувачів
    // ============================================
    /**
     * Якщо користувач вже увійшов в систему, автоматично перенаправляємо
     * його на головну сторінку - немає сенсу показувати форму входу
     */
    useEffect(() => {
        if (user) {
            router.push("/");
        }
    }, [user, router]);

    // ============================================
    // Обробка входу в систему
    // ============================================
    /**
     * Виконує авторизацію користувача
     * При успіху перенаправляє на головну, при помилці показує повідомлення
     */
    const handleSubmit = async () => {
        setError(null); // Очищуємо попередні помилки
        setLoading(true); // Показуємо індикатор завантаження

        try {
            // Спроба увійти в систему через Firebase Auth
            await login(email, password);

            // При успішному вході перенаправляємо на головну
            router.push("/");
        } catch (e: any) {
            // Обробка помилок авторизації
            // Firebase повертає помилки типу:
            // - "auth/user-not-found" - користувача не існує
            // - "auth/wrong-password" - невірний пароль
            // - "auth/invalid-email" - невалідний формат email
            setError(e.message);
        } finally {
            // Вимикаємо індикатор завантаження в будь-якому випадку
            setLoading(false);
        }
    };

    // ============================================
    // Рендер форми входу
    // ============================================
    return (
        <Container maxWidth="xs" sx={{ mt: 10 }}>
            {/* Заголовок сторінки */}
            <Typography variant="h5" mb={3} fontWeight={600}>
                Login
            </Typography>

            {/* Повідомлення про помилку */}
            {error && <Alert severity="error">{error}</Alert>}

            {/* ============================================ */}
            {/* Форма входу */}
            {/* ============================================ */}
            <Box display="flex" flexDirection="column" gap={2} mt={2}>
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

                {/* Кнопка входу */}
                {/* Disabled якщо не всі поля заповнені або йде процес авторизації */}
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!email || !password || loading}
                >
                    Login
                </Button>

                {/* Посилання на сторінку реєстрації */}
                <Button onClick={() => router.push("/register")}>
                    Create account
                </Button>
            </Box>
        </Container>
    );
}
