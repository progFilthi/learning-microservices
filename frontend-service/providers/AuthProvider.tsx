"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Keycloak from "keycloak-js";

interface AuthContextType {
    authenticated: boolean;
    token: string | null;
    login: () => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [keycloak, setKeycloak] = useState<Keycloak | null>(null);
    const [authenticated, setAuthenticated] = useState(false);
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        // Config matches your local Keycloak setup
        const kc = new Keycloak({
            url: "http://localhost:8080",
            realm: "learning-microservices",
            clientId: "user-service-client",
        });

        kc.init({
            onLoad: "check-sso", // Silent check so it doesn't instantly force redirect
            checkLoginIframe: false,
        }).then((auth) => {
            setKeycloak(kc);
            setAuthenticated(auth);
            if (auth && kc.token) {
                setToken(kc.token);
            }
        }).catch((err) => {
            console.error("Failed to initialize Keycloak", err);
        });
    }, []);

    const login = () => keycloak?.login({ redirectUri: window.location.origin });
    const logout = () => keycloak?.logout({ redirectUri: window.location.origin });

    return (
        <AuthContext.Provider value={{ authenticated, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
};