
import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/authContext";

import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import VideocamIcon from "@mui/icons-material/Videocam";

import style from "../styles/history.module.css";

export default function History() {

    const { getUserHistory } = useContext(AuthContext);
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const routeTo = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const history = await getUserHistory();

                const records = Array.isArray(history)
                    ? history
                    : history?.meetings
                    ?? history?.history
                    ?? history?.data
                    ?? history?.activity;

                if (Array.isArray(records)) {
                    setMeetings(records);
                } else {
                    setError("Unexpected history response format.");
                }

            } catch (error) {
                console.error("Error fetching history:", error);
                setError("Failed to fetch meeting history.");
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    return (
        <div className={style.HistoryPage}>

            <div className={style.navbar}>

                <h2 className={style.navIcon}>CloseUp</h2>

                <Button
                    variant="contained"
                    onClick={() => routeTo("/home")}
                >
                    Back to Home
                </Button>

            </div>

            <div className={style.HistoryContainer}>

                <div className={style.HistoryHeading}>

                    <p>Your Activity</p>

                    <h1>Meeting History</h1>

                </div>

                <div className={style.HistoryList}>

                    {loading ? (
                        <p className={style.Status}>
                            Loading meeting history...
                        </p>
                    ) : error ? (
                        <p className={style.Error}>
                            {error}
                        </p>
                    ) : meetings.length === 0 ? (
                        <p className={style.Status}>
                            No meeting history found.
                        </p>
                    ) : (
                        meetings.map((e) => (

                            <Card
                                key={e._id}
                                className={style.MeetingCard}
                            >

                                <div className={style.MeetingIcon}>
                                    <VideocamIcon />
                                </div>

                                <CardContent className={style.MeetingDetails}>

                                    <Typography className={style.MeetingLabel}>
                                        Meeting Code
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        className={style.MeetingCode}
                                    >
                                        {e.meetingCode}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        className={style.MeetingDate}
                                    >
                                        {new Date(e.date).toLocaleString("en-IN")}
                                    </Typography>

                                </CardContent>

                                <CardActions className={style.MeetingActions}>

                                    <Button
                                        variant="contained"
                                        size="small"
                                        onClick={() =>
                                            routeTo(
                                                `/meet/${encodeURIComponent(e.meetingCode)}`
                                            )
                                        }
                                    >
                                        Rejoin Meeting
                                    </Button>

                                </CardActions>

                            </Card>
                        ))
                    )}

                </div>

            </div>

        </div>
    );
}
