"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

export default function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const initAuthListener = useAuthStore((s) => s.initAuthListener);

    useEffect(() => {
        initAuthListener();
    }, [initAuthListener]);

    return <>{children}</>;
}
