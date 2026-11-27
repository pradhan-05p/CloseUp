import { useState, useContext, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import withAuth from "../utils/withAuth";
import styleshome from "../styles/home.module.css";
import Button from '@mui/material/Button';
import TextField from "@mui/material/TextField";
import { IconButton } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { AuthContext } from "../contexts/authContext";

import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ShareIcon from "@mui/icons-material/Share";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";

import QRCodeStyling from "qr-code-styling";
function HomeComponent() {

    const navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");


    const [generatedCode, setGeneratedCode] = useState("");
    const [open, setOpen] = useState(false);
    const [copyMessage, setCopyMessage] = useState("");

    const qrRef = useRef(null);
    const meetingLink = `${window.location.origin}/meet/${encodeURIComponent(generatedCode)}`;


    const generateQRCode = () => {

        if (!qrRef.current || !generatedCode) return;

        const container = qrRef.current;

        const qrCode = new QRCodeStyling({
            width: 220,
            height: 220,
            type: "svg",

            data: meetingLink,
            margin: 24,

            qrOptions: {
                errorCorrectionLevel: "H"
            },

            dotsOptions: {
                type: "rounded",
                gradient: {
                    type: "linear",
                    rotation: Math.PI / 4,
                    colorStops: [
                        { offset: 0, color: "#2563eb" },
                        { offset: 1, color: "#0891b2" }
                    ]
                }
            },

            cornersSquareOptions: {
                type: "extra-rounded",
                color: "#2563eb"
            },

            cornersDotOptions: {
                type: "dot",
                color: "#0891b2"
            },

            backgroundOptions: {
                color: "#ffffff"
            }
        });

        container.replaceChildren();
        qrCode.append(container);
    };
    const { addToUserHistory } = useContext(AuthContext);
    const handleJoinVideoCall = async (e) => {
        e.preventDefault();

        const code = meetingCode.trim();

        if (!code) return;

        try {
            await addToUserHistory(code);
        } catch (error) {
            console.error(
                "Failed to save meeting history:",
                error.response?.data || error.message
            );
        }

        navigate(`/meet/${encodeURIComponent(code)}`);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/auth", { replace: true });
    };

    const generateMeetingCode = () => {
        const characters = "abcdefghijklmnopqrstuvwxyz";
        const values = new Uint8Array(10);

        window.crypto.getRandomValues(values);

        const code = Array.from(values, value =>
            characters[value % characters.length]
        ).join("");
        setGeneratedCode(code);
        return `${code.slice(0, 3)}-${code.slice(3, 7)}-${code.slice(7)}`;
    };


    const handleCreateMeeting = () => {
        const code = generateMeetingCode();

        setGeneratedCode(code);
        setCopyMessage("");
        setOpen(true);
    };



    const handleCopy = async (value) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopyMessage("Copied to clipboard!");
        } catch (error) {
            console.error(error);
            setCopyMessage("Unable to copy.");
        }
    };

    const handleShare = async () => {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: "CloseUp Meeting",
                    text: `Join my CloseUp meeting. Code: ${generatedCode}`,
                    url: meetingLink
                });
            } else {
                await handleCopy(meetingLink);
            }
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error(error);
                await handleCopy(meetingLink);
            }
        }
    };


    const handleStartMeeting = async () => {
        if (!generatedCode) return;

        try {
            await addToUserHistory(generatedCode);
        } catch (error) {
            console.error("Failed to save meeting history:", error);
        }

        setOpen(false);

        navigate(`/meet/${encodeURIComponent(generatedCode)}`);
    };

    return (
        <>
            <div className={styleshome.navbar}>
                <div className={styleshome.navBrand}>
                    <h2><i className={styleshome.navIcon}>CloseUp</i></h2>
                </div>
                <div className={styleshome.panelLeft}>
                    <div className={styleshome.navActions}>
                        <IconButton
                            aria-label="Meeting history"
                            onClick={() => navigate("/history")}
                        >
                            <RestoreIcon />
                        </IconButton>

                        <div>
                            <Button variant="contained" onClick={handleLogout}>Logout</Button>
                        </div>

                    </div>
                </div>

                <div className={styleshome.Home}>
                    <div className={styleshome.HomeItem}>
                        <h1>
                            Welcome to <span>CloseUp</span>
                        </h1>

                        <h3>Connect with your loved ones <br /></h3>

                        <form onSubmit={handleJoinVideoCall}>

                            <TextField
                                label="Meeting Code"
                                variant="outlined"
                                size="small"
                                value={meetingCode}
                                onChange={(e) =>
                                    setMeetingCode(e.target.value)
                                }
                            />
                            &nbsp;&nbsp;
                            <Button
                                type="submit"
                                variant="contained"
                                size="medium"
                                style={{ backgroundColor: "#1976d2", color: "white" }}
                                disabled={!meetingCode.trim()}
                            >
                                Join Video Call
                            </Button>
                            <Button
                                type="button"
                                variant="outlined"
                                startIcon={<AddIcon />}
                                className={styleshome.CreateButton}
                                onClick={handleCreateMeeting}
                            >
                                Create New Meeting
                            </Button>

                        </form>
                    </div>
                </div>
                <div className={styleshome.PanelRight}>
                    <img src='/pic3.png' alt="Some Image" />
                </div>

            </div>


            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                fullWidth
                maxWidth="xs"
                classes={{ paper: styleshome.MeetingDialog }}
                slotProps={{
                    transition: {
                        onEntered: generateQRCode
                    }
                }}
            >

                <DialogTitle className={styleshome.DialogHeader}>

                    Create Meeting

                    <IconButton
                        aria-label="Close dialog"
                        onClick={() => setOpen(false)}
                    >
                        <CloseIcon />
                    </IconButton>

                </DialogTitle>

                <DialogContent className={styleshome.DialogContent}>

                    <p className={styleshome.DialogDescription}>
                        Share the meeting details with your participants.
                    </p>

                    <div className={styleshome.QRContainer}>

                        <div
                            ref={qrRef}
                            className={styleshome.QRCode}
                        />

                        <p>Scan to join the meeting</p>

                    </div>

                    <div className={styleshome.MeetingDetails}>

                        <label>Meeting Code</label>

                        <div className={styleshome.CopyContainer}>

                            <span>{generatedCode}</span>

                            <IconButton
                                aria-label="Copy meeting code"
                                onClick={() => handleCopy(generatedCode)}
                            >
                                <ContentCopyIcon fontSize="small" />
                            </IconButton>

                        </div>

                        <label>Meeting Link</label>

                        <div className={styleshome.CopyContainer}>

                            <span>{meetingLink}</span>

                            <IconButton
                                aria-label="Copy meeting link"
                                onClick={() => handleCopy(meetingLink)}
                            >
                                <ContentCopyIcon fontSize="small" />
                            </IconButton>

                        </div>

                    </div>

                    <p
                        className={styleshome.CopyMessage}
                        aria-live="polite"
                    >
                        {copyMessage}
                    </p>

                    <div className={styleshome.DialogActions}>

                        <Button
                            variant="outlined"
                            startIcon={<ShareIcon />}
                            onClick={handleShare}
                        >
                            Share
                        </Button>

                        <Button
                            variant="contained"
                            onClick={handleStartMeeting}
                            disabled={!generatedCode}
                        >
                            Start Meeting
                        </Button>

                    </div>

                </DialogContent>

            </Dialog>

        </>
    );
}

export default withAuth(HomeComponent);