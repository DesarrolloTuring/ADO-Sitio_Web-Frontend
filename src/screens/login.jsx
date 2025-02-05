import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/auth";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const navigate = useNavigate(); 

    const handleLogin = async (e) => {
        e.preventDefault(); 
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const data = await login(email, password);
            if (data.token) {
                setSuccess("Inicio de sesión exitoso.");
                
                // Almacenar el token y su expiración
                const expirationTime = Date.now() + 24 * 60 * 60 * 1000; // 1 día
                localStorage.setItem("authToken", JSON.stringify({ token: data.token, expiresAt: expirationTime }));

                // Redirigir a otra página después del login exitoso
                navigate('/home');
            } else {
                setError(data.message || "Credenciales incorrectas.");
            }
        } catch (err) {
            setError("Ocurrió un error al iniciar sesión. Inténtalo de nuevo.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: "400px", margin: "0 auto", padding: "20px" }}>
            <h1>Iniciar sesión</h1>
            <form onSubmit={handleLogin}>
                <div style={{ marginBottom: "10px" }}>
                    <label htmlFor="email">Correo electrónico</label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Ingresa tu correo"
                        required
                        style={{ width: "100%", padding: "8px", marginTop: "5px" }}
                    />
                </div>
                <div style={{ marginBottom: "10px" }}>
                    <label htmlFor="password">Contraseña</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ingresa tu contraseña"
                        required
                        style={{ width: "100%", padding: "8px", marginTop: "5px" }}
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "10px",
                        backgroundColor: "#007BFF",
                        color: "#FFF",
                        border: "none",
                        cursor: "pointer",
                    }}
                >
                    {loading ? "Cargando..." : "Iniciar sesión"}
                </button>
            </form>
            {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
            {success && <p style={{ color: "green", marginTop: "10px" }}>{success}</p>}
        </div>
    );
};

export default Login;
