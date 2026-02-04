"use client";

import { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Stack,
    Alert,
} from "@mui/material";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

import { useUsersStore } from "@/store/users.store";
import { useRoomMembersStore } from "@/store/roomMembers.store";

/**
 * Типи пропсів компонента
 */
type Props = {
    roomId: string; // ID кімнати до якої додаємо учасника
    open: boolean; // Чи відкрите модальне вікно
    onClose: () => void; // Функція закриття діалогу
};

/**
 * Діалог додавання нового учасника до кімнати
 * Дозволяє адміністратору знайти користувача за email
 * та додати його до кімнати з роллю "user"
 */
export default function AddMemberDialog({ roomId, open, onClose }: Props) {
    // ============================================
    // Store hooks для роботи з користувачами та учасниками
    // ============================================
    const { findUserByEmail } = useUsersStore(); // Пошук користувача за email
    const { addMember, fetchMembers } = useRoomMembersStore(); // Додавання та оновлення учасників

    // ============================================
    // Стан діалогу
    // ============================================
    const [email, setEmail] = useState(""); // Email користувача для додавання
    const [error, setError] = useState<string | null>(null); // Повідомлення про помилку
    const [loading, setLoading] = useState(false); // Індикатор процесу додавання

    // ============================================
    // Обробка додавання учасника
    // ============================================
    const handleAdd = async () => {
        setError(null); // Очищуємо попередні помилки
        setLoading(true); // Показуємо індикатор завантаження

        try {
            // Крок 1: Пошук користувача за email
            const user = await findUserByEmail(email.trim());

            // Перевіряємо чи користувач існує в системі
            if (!user) {
                setError("User not found");
                setLoading(false);
                return;
            }

            // Крок 2: Перевірка прав поточного користувача (для debug)
            // Отримуємо запис про членство поточного користувача в кімнаті
            const myMemberRef = doc(
                db,
                "roomMembers",
                `${roomId}_${auth.currentUser?.uid}`,
            );
            const myMemberSnap = await getDoc(myMemberRef);

            // Логуємо роль для відлагодження
            if (myMemberSnap.exists()) {
                console.log("My role:", myMemberSnap.data());
            }

            // Крок 3: Додавання користувача до кімнати
            // Додаємо нового учасника з роллю "user" (не адміністратор)
            await addMember(roomId, user.id, "user");

            // Крок 4: Оновлення списку учасників
            await fetchMembers(roomId);

            // Крок 5: Очищення форми та закриття діалогу
            setEmail("");
            onClose();
        } catch (e: any) {
            // Обробка помилок
            console.error("ADD MEMBER ERROR", e);
            setError(e.message);
        } finally {
            // Вимикаємо індикатор завантаження в будь-якому випадку
            setLoading(false);
        }
    };

    // ============================================
    // Рендер діалогу
    // ============================================
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            {/* Заголовок діалогу */}
            <DialogTitle>Add member</DialogTitle>

            {/* ============================================ */}
            {/* Контент діалогу */}
            {/* ============================================ */}
            <DialogContent>
                <Stack spacing={2} mt={1}>
                    {/* Повідомлення про помилку */}
                    {error && <Alert severity="error">{error}</Alert>}

                    {/* Поле введення email користувача */}
                    <TextField
                        label="User email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        fullWidth
                    />
                </Stack>
            </DialogContent>

            {/* ============================================ */}
            {/* Кнопки дій */}
            {/* ============================================ */}
            <DialogActions>
                {/* Кнопка скасування */}
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>

                {/* Кнопка додавання учасника */}
                {/* Disabled якщо email не введений або йде процес додавання */}
                <Button
                    variant="contained"
                    onClick={handleAdd}
                    disabled={!email || loading}
                >
                    Add
                </Button>
            </DialogActions>
        </Dialog>
    );
}
