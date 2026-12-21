import { useState } from "react";

export default function AuthForm({ onLogin, onRegister, loading, error }) {
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [localError, setLocalError] = useState("");

    const isSignup = mode === "signup";

    const handleSubmit = (event) => {
        event.preventDefault();
        const trimmedEmail = email.trim();
        const trimmedName = name.trim();

        if (isSignup && !trimmedName) {
            setLocalError("Please enter your name.");
            return;
        }
        if (!trimmedEmail) {
            setLocalError("Please enter your email.");
            return;
        }
        if (password.length < 6) {
            setLocalError("Password must be at least 6 characters.");
            return;
        }

        setLocalError("");
        if (isSignup) {
            onRegister({ name: trimmedName, email: trimmedEmail, password });
        } else {
            onLogin({ email: trimmedEmail, password });
        }
    };

    const toggleMode = () => {
        setMode(isSignup ? "login" : "signup");
        setLocalError("");
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <span className="brand-mark" aria-hidden="true">📅</span>
                    <h1>Calendar Notes</h1>
                    <p className="muted">
                        {isSignup
                            ? "Create an account to save your own notes."
                            : "Sign in to view and manage your notes."}
                    </p>
                </div>

                {(localError || error) && (
                    <div className="error-banner" role="alert">
                        <span>{localError || error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {isSignup && (
                        <label className="field">
                            <span>Name</span>
                            <input
                                type="text"
                                placeholder="Your name"
                                value={name}
                                maxLength={80}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                required
                            />
                        </label>
                    )}

                    <label className="field">
                        <span>Email</span>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </label>

                    <label className="field">
                        <span>Password</span>
                        <input
                            type="password"
                            placeholder="At least 6 characters"
                            value={password}
                            minLength={6}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            required
                        />
                    </label>

                    <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : isSignup
                            ? "Create account"
                            : "Sign in"}
                    </button>
                </form>

                <p className="auth-switch">
                    {isSignup ? "Already have an account?" : "New here?"}{" "}
                    <button type="button" className="btn-text" onClick={toggleMode}>
                        {isSignup ? "Sign in" : "Create an account"}
                    </button>
                </p>
            </div>
        </div>
    );
}
