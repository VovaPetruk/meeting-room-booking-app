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
import { useEffect } from "react";

import { useUsersStore } from "@/store/users.store";
import { useRoomMembersStore } from "@/store/roomMembers.store";

type Props = {
    roomId: string;
    open: boolean;
    onClose: () => void;
};

export default function AddMemberDialog({ roomId, open, onClose }: Props) {
    const { findUserByEmail } = useUsersStore();
    const { addMember, fetchMembers } = useRoomMembersStore();

    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        console.log("Auth state:", {
            currentUser: auth.currentUser,
            uid: auth.currentUser?.uid,
            email: auth.currentUser?.email,
        });
    }, []);

    const handleAdd = async () => {
        setError(null);
        setLoading(true);

        try {
            const user = await findUserByEmail(email.trim());

            if (!user) {
                setError("User not found");
                setLoading(false);
                return;
            }

            // 🔥 ДІАГНОСТИКА
            console.log("=== DIAGNOSTIC INFO ===");
            console.log("Current user UID:", auth.currentUser?.uid);
            console.log("Room ID:", roomId);
            console.log("Target user ID:", user.id);
            console.log(
                "Expected member doc ID:",
                `${roomId}_${auth.currentUser?.uid}`,
            );

            // Перевіримо, чи існує наш admin запис
            const myMemberRef = doc(
                db,
                "roomMembers",
                `${roomId}_${auth.currentUser?.uid}`,
            );
            const myMemberSnap = await getDoc(myMemberRef);

            console.log("My member doc exists?", myMemberSnap.exists());
            if (myMemberSnap.exists()) {
                console.log("My role:", myMemberSnap.data());
            }
            console.log("======================");

            await addMember(roomId, user.id, "user");
            await fetchMembers(roomId);

            setEmail("");
            onClose();
        } catch (e: any) {
            console.error("ADD MEMBER ERROR", e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Add member</DialogTitle>

            <DialogContent>
                <Stack spacing={2} mt={1}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <TextField
                        label="User email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        fullWidth
                    />
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>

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
