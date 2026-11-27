
import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { AuthContext } from '../contexts/authContext';
import { Snackbar } from '@mui/material';
import { useState, useContext } from 'react';
import style from '../styles/authentication.module.css';

const defaultTheme = createTheme();

export default function AuthenticationPage() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [formState, setFormState] = useState(0);
    const [open, setOpen] = useState(false);

    const { handleRegister, handleLogin } = useContext(AuthContext);

    let handleAuth = async () => {
        try {
            if (formState === 0) {
                let result = await handleLogin(username, password);
            }

            if (formState === 1) {
                let result = await handleRegister(name, username, password);

                console.log(result);
                setUsername("");
                setMessage(result);
                setOpen(true);
                setError("");
                setFormState(0);
                setPassword("");
            }

        } catch (err) {
            console.log(err);
            let message = (err.response.data.message);
            setError(message);
        }
    };

    return (
        <ThemeProvider theme={defaultTheme}>
            <CssBaseline />

            <Box component="main" className={style.AuthPage}>

                <Box component={Paper} className={style.AuthContainer}>

                    <Box className={style.PanelLeft} />

                    <Box className={style.PanelRight}>

                        <Box className={style.AuthItem}>

                            <h1>
                                Welcome to <span>CloseUp</span>
                            </h1>

                            <Avatar className={style.AuthIcon}>
                                <LockOutlinedIcon />
                            </Avatar>

                            <div className={style.FormActions}>

                                <Button
                                    variant={formState === 0 ? "contained" : "text"}
                                    onClick={() => { setFormState(0) }}
                                >
                                    Sign In
                                </Button>

                                <Button
                                    variant={formState === 1 ? "contained" : "text"}
                                    onClick={() => { setFormState(1) }}
                                >
                                    Sign Up
                                </Button>

                            </div>

                            <Box
                                component="form"
                                noValidate
                                className={style.AuthForm}
                            >

                                {formState === 1 ? <TextField
                                    margin="normal"
                                    required
                                    fullWidth
                                    id="name"
                                    label="Full Name"
                                    name="name"
                                    value={name}
                                    autoFocus
                                    onChange={(e) => setName(e.target.value)}
                                /> : <></>}

                                <TextField
                                    margin="normal"
                                    required
                                    fullWidth
                                    id="username"
                                    label="Username"
                                    name="username"
                                    value={username}
                                    autoFocus={formState === 0}
                                    onChange={(e) => setUsername(e.target.value)}
                                />

                                <TextField
                                    margin="normal"
                                    required
                                    fullWidth
                                    name="password"
                                    label="Password"
                                    value={password}
                                    type="password"
                                    onChange={(e) => setPassword(e.target.value)}
                                    id="password"
                                />

                                <p className={style.Error}>
                                    {error}
                                </p>

                                <Button
                                    type="button"
                                    fullWidth
                                    variant="contained"
                                    className={style.AuthButton}
                                    onClick={handleAuth}
                                >
                                    {formState === 0 ? "Login" : "Register"}
                                </Button>

                            </Box>

                        </Box>

                    </Box>

                </Box>

            </Box>

            <Snackbar
                open={open}
                autoHideDuration={4000}
                message={message}
                onClose={() => setOpen(false)}
            />

        </ThemeProvider>
    );
};