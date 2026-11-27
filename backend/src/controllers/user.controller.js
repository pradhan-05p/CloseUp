import { User } from "../models/user.model.js";
import { Meeting } from "../models/meeting.model.js";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import crypto from "crypto";

const login = async (req, res) => {
    const { username, password } = req.body;

    if ([username, password].some(
        value => typeof value !== "string" || !value.trim()
    )) {
        return res.status(httpStatus.BAD_REQUEST).json({
            message: "Username and password are required"
        });
    }

    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({
                message: "Invalid username or password"
            });
        }
        let isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (isPasswordCorrect) {
            let token = crypto.randomBytes(20).toString("hex");
            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token: token })
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid UserName or PassWord" });
        }
    } catch (e) {
        console.error("Login error:", e);

        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Login failed"
        });
    }
}



const register = async (req, res) => {
    const { name, username, password } = req.body;

    if ([name, username, password].some(
        value => typeof value !== "string" || !value.trim()
    )) {
        return res.status(httpStatus.BAD_REQUEST).json({
            message: "All fields are required"
        });
    }
    try {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(httpStatus.CONFLICT).json({ message: `User already Exists` });
        }
        const hashedpassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name: name,
            username: username,
            password: hashedpassword
        })

        await newUser.save();

        res.status(httpStatus.CREATED).json({ message: `User Registered` });

    } catch (e) {
        console.error("Registration error:", e);

        return res.status(500).json({
            message: "Registration failed"
        });
    }
}


const getUserHistory = async (req, res) => {
    const { token } = req.query;
    if (typeof token !== "string" || !token.trim()) {
        return res.status(httpStatus.UNAUTHORIZED).json({
            message: "Authentication required"
        });
    }

    try {
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(httpStatus.UNAUTHORIZED).json({
                message: "Invalid token"
            });
        }

        const meetings = await Meeting.find({
            user_id: user.username
        }).sort({ date: -1 });

        return res.status(httpStatus.OK).json({ meetings });

    } catch (e) {
        console.error("Something went wrong:", e);

        return res.status(500).json({
            message: "Unable to retrieve meeting history"
        });
    }
}


const addToActivity = async (req, res) => {
    const { token, meetingCode } = req.body;
    if (typeof token !== "string" || !token.trim()) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    if (typeof meetingCode !== "string" || !meetingCode.trim()) {
        return res.status(400).json({
            message: "Valid meeting code is required"
        });
    }
    try {
        const user = await User.findOne({ token });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: `User Not Found` });
        }
        const newmeeting = new Meeting({
            user_id: user.username,
            meetingCode: meetingCode.trim(),
        });
        await newmeeting.save();
        res.status(httpStatus.CREATED).json({ message: `Added Code to History` });
    } catch (e) {
        console.error("Something went wrong:", e);

        return res.status(500).json({
            message: "Unable to save meeting history"
        });
    }
}

export { register, login, getUserHistory, addToActivity };