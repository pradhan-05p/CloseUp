import axios from "axios"
import { createContext, useState } from "react"
import httpStatus from "http-status";
import server from "../environment.js"

export const AuthContext = createContext({});

import { useNavigate } from "react-router-dom";


const client = axios.create({
    baseURL: `${server}/api/v1/users`
})

export const AuthProvider = ({ children }) => {
    const [userData, setUserData] = useState(null);

    const Router = useNavigate();
    const handleRegister = async (name, username, password) => {
        try {
            let request = await client.post("/register", {
                name: name,
                username: username,
                password: password
            })

            if (request.status === httpStatus.CREATED) return request.data.message;

        } catch (err) {
            throw err;
        }
    }

    const handleLogin = async (username, password) => {
        try {
            let request = await client.post("/login", {
                username: username,
                password: password
            })

            if (request.status === httpStatus.OK) {
                localStorage.setItem("token", request.data.token);
                Router("/home");
            }

        } catch (err) {
            throw err;
        }
    }


    const getUserHistory = async () => {
        try {
            let request = await client.get("/get_all_activity", {
                params: {
                    token: localStorage.getItem("token"),
                }
            })
            return request.data;
        } catch (err) {
            throw err;
        }
    }

    const addToUserHistory = async (meetingCode) => {
        try {
            let request = await client.post("/add_to_activity", {
                token: localStorage.getItem("token"),
                meetingCode: meetingCode
            })
            return request;
        } catch (err) {
            throw err;
        }
    }

    const data = {
        userData,
        setUserData,
        handleRegister,
        handleLogin,
        getUserHistory,
        addToUserHistory
    }

    return (
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    )


}



