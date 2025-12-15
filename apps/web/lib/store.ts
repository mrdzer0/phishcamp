import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
    id: string;
    email: string;
    name: string;
}

interface Organization {
    id: string;
    name: string;
    slug: string;
    role: string;
}

interface AuthState {
    user: User | null;
    organizations: Organization[];
    currentOrg: Organization | null;
    accessToken: string | null;
    refreshToken: string | null;

    setAuth: (data: {
        user: User;
        organizations: Organization[];
        accessToken: string;
        refreshToken: string;
    }) => void;
    setCurrentOrg: (org: Organization) => void;
    logout: () => void;
    isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            organizations: [],
            currentOrg: null,
            accessToken: null,
            refreshToken: null,

            setAuth: (data) => {
                set({
                    user: data.user,
                    organizations: data.organizations,
                    currentOrg: data.organizations[0] || null,
                    accessToken: data.accessToken,
                    refreshToken: data.refreshToken,
                });
            },

            setCurrentOrg: (org) => {
                set({ currentOrg: org });
            },

            logout: () => {
                set({
                    user: null,
                    organizations: [],
                    currentOrg: null,
                    accessToken: null,
                    refreshToken: null,
                });
            },

            isAuthenticated: () => {
                return !!get().accessToken;
            },
        }),
        {
            name: "phishcamp-auth",
        }
    )
);
