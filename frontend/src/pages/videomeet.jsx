import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import Button from '@mui/material/Button';
import IconButton from "@mui/material/IconButton";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import MicrophoneIcon from "@mui/icons-material/Mic";
import MicrophoneOffIcon from "@mui/icons-material/MicOff";
import server from "../environment.js"

import CallEnd from "@mui/icons-material/CallEnd";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import ScreenShareOffIcon from "@mui/icons-material/StopScreenShare";
import ChatIcon from "@mui/icons-material/Chat";
import Badge from "@mui/material/Badge";
import io from "socket.io-client";

import styles from "../styles/videoComponent.module.css"
import stylesChat from "../styles/chatPanel.module.css"

const server_url = `${server}`;

const connections = {};
const peerConfigConnection = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

export default function VideoMeetComponent() {

    let socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoRef = useRef();


    let [videoAvailable, setVideoAvailable] = useState(false);
    let [audioAvailable, setAudioAvailable] = useState(false);

    let [video, setVideo] = useState(false);
    let [audio, setAudio] = useState(false);

    let [screen, setScreen] = useState(false);
    const cameraStreamRef = useRef(null);
    const screenStreamRef = useRef(null);

    const [remoteScreenSharers, setRemoteScreenSharers] =
        useState([]);

    const isSharingRef = useRef(false);

    let [showModal, setShowModal] = useState(true);

    let [screenAvailble, setScreenAvailble] = useState();

    let [messages, setMessages] = useState([]);
    let [message, setMessage] = useState("");

    let [newMessage, setNewMessage] = useState(0);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");

    let videoRef = useRef([]);

    let [videos, setVideos] = useState([]);



    const getPermissions = async () => {
        let videoTrack = null;
        let audioTrack = null;

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    aspectRatio: { ideal: 16 / 9 },
                    frameRate: { ideal: 30 }
                }
            });

            videoTrack = stream.getVideoTracks()[0];

        } catch (err) {
            console.log("Camera unavailable:", err);
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true
                }
            });

            audioTrack = stream.getAudioTracks()[0];

        } catch (err) {
            console.log("Microphone unavailable:", err);
        }

        setVideoAvailable(!!videoTrack);
        setAudioAvailable(!!audioTrack);

        setVideo(!!videoTrack);
        setAudio(!!audioTrack);

        setScreenAvailble(
            !!navigator.mediaDevices?.getDisplayMedia
        );

        const tracks = [videoTrack, audioTrack].filter(Boolean);

        window.localStream = new MediaStream(tracks);

        if (localVideoRef.current) {
            localVideoRef.current.srcObject = window.localStream;
        }
    };

    useEffect(() => {
        getPermissions();
    }, [])


    let replacePeerTracks = (stream) => {
        Object.entries(connections).forEach(([peerId, connection]) => {
            if (peerId === socketIdRef.current) return;

            connection.getTransceivers().forEach((transceiver) => {
                const kind = transceiver.sender.track?.kind ?? transceiver.receiver.track.kind;
                const track = stream.getTracks().find((streamTrack) => streamTrack.kind === kind) ?? null;
                transceiver.sender.replaceTrack(track).catch((error) => {
                    console.error(`Could not replace ${kind} track for peer ${peerId}:`, error);
                });
            });
        });
    };

    let silence = () => {
        let ctx = new AudioContext();
        let oscillator = ctx.createOscillator();
        let dst = oscillator.connect(ctx.createMediaStreamDestination());
        oscillator.start();
        ctx.resume();
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false });
    }

    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height });
        canvas.getContext("2d").fillRect(0, 0, width, height);
        let stream = canvas.captureStream();
        return Object.assign(stream.getVideoTracks()[0], { enabled: false });
    }

    useEffect(() => {
        if (localVideoRef.current && window.localStream) {
            localVideoRef.current.srcObject = window.localStream;
        }
    }, [askForUsername]);


    let gotMessageFromServer = (fromId, message) => {
        let signal = JSON.parse(message);
        if (fromId === socketIdRef.current) return;

        if (typeof signal.screenSharing === "boolean") {

            setRemoteScreenSharers(prev => {

                if (signal.screenSharing) {
                    return [...new Set([...prev, fromId])];
                }

                return prev.filter(id => id !== fromId);
            });

            return;
        }
        const connection = connections[fromId];

        if (fromId !== socketIdRef.current) {
            if (!connection) {
                console.warn(`Received a signal from unknown peer ${fromId}`);
                return;
            }

            if (signal.sdp) {
                connection.setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connection.createAnswer().then((description) => {
                            connection.setLocalDescription(description).then(() => {
                                socketRef.current.emit("signal", fromId, JSON.stringify({ 'sdp': connection.localDescription }))
                            }).catch((e) => { console.log(e) })
                        }).catch((e) => { console.log(e) })
                    }
                }).catch((e) => { console.log(e) })
            }
        }

        if (signal.ice) {
            connection?.addIceCandidate(new RTCIceCandidate(signal.ice)).catch((e) => { console.log(e) })
        }

    }



    // TODO
    let addMessage = (data, sender, socketIdSender) => {

        setMessages((prevMessages) =>
            [...prevMessages, { data, sender, socketIdSender }]
        );

        if (socketIdSender !== socketIdRef.current) {
            setNewMessage((prevMessages) => prevMessages + 1);
        }

    }


    let connectToSocket = () => {
        socketRef.current = io.connect(server_url, { secure: false })

        socketRef.current.on('signal', gotMessageFromServer)

        socketRef.current.on("connect", () => {

            socketRef.current.emit('join-call', window.location.href);

            socketIdRef.current = socketRef.current.id

            socketRef.current.on("chat-message", addMessage)

            socketRef.current.on("User-left", (id) => {
                setVideos((prevVideos) => {
                    const updatedVideos = prevVideos.filter(
                        (video) => video.socketId !== id
                    );

                    videoRef.current = updatedVideos;

                    return updatedVideos;
                });
                setRemoteScreenSharers(prev =>
                    prev.filter(peerId => peerId !== id)
                );

                if (connections[id]) {
                    connections[id].close();
                    delete connections[id];
                }
            })

            socketRef.current.on("user-joined", (id, clients) => {
                const isJoiningClient = id === socketIdRef.current;
                const peerIds = isJoiningClient
                    ? clients.filter((clientId) => clientId !== socketIdRef.current)
                    : [id];

                [...new Set(peerIds)].forEach((peerId) => {
                    if (!peerId || peerId === socketIdRef.current || connections[peerId]) return;

                    const connection = new RTCPeerConnection(peerConfigConnection);
                    connections[peerId] = connection;
                    if (isSharingRef.current) {

                        socketRef.current.emit(
                            "signal",
                            peerId,
                            JSON.stringify({
                                screenSharing: true
                            })
                        );
                    }
                    connection.onicecandidate = (event) => {
                        if (event.candidate != null) {
                            socketRef.current.emit("signal", peerId, JSON.stringify({ 'ice': event.candidate }))
                        }
                    }

                    connection.ontrack = (event) => {
                        const stream = event.streams[0] ?? new MediaStream([event.track]);
                        setVideos((currentVideos) => {
                            const existingVideo = currentVideos.some((video) => video.socketId === peerId);
                            const updatedVideos = existingVideo
                                ? currentVideos.map((video) => video.socketId === peerId ? { ...video, stream } : video)
                                : [...currentVideos, { socketId: peerId, stream }];
                            videoRef.current = updatedVideos;
                            return updatedVideos;
                        });
                    };

                    if (!window.localStream) {
                        let blackSilence = (...args) => {
                            return new MediaStream([black(...args), silence()]);
                        };
                        window.localStream = blackSilence();
                    }

                    window.localStream.getTracks().forEach((track) => {
                        connection.addTrack(track, window.localStream);
                    });

                    if (isJoiningClient) {
                        connection.createOffer()
                            .then((description) => connection.setLocalDescription(description))
                            .then(() => {
                                socketRef.current.emit("signal", peerId, JSON.stringify({ sdp: connection.localDescription }));
                            })
                            .catch((error) => console.error("Could not create peer offer:", error));
                    }
                });
            })
        })
    }

    useEffect(() => {
        return () => {
            socketRef.current?.disconnect();

            Object.values(connections).forEach(connection => {
                connection.close();
            });

            Object.keys(connections).forEach(id => {
                delete connections[id];
            });

            window.localStream?.getTracks().forEach(track => {
                track.stop();
            });

            cameraStreamRef.current?.getTracks().forEach(track => {
                track.stop();
            });

            screenStreamRef.current?.getTracks().forEach(track => {
                track.stop();
            });

            cameraStreamRef.current = null;
            screenStreamRef.current = null;
            window.localStream = null;
        };
    }, []);

    let routeTo = useNavigate();
    let getmedia = () => {
        connectToSocket();
    }

    const connectToMeeting = () => {
        if (username.trim() === "") {
            alert("Please enter your username");
            return;
        }

        setAskForUsername(false);
        getmedia();
    };

    let handleVideo = () => {
        const stream = cameraStreamRef.current || window.localStream;
        const track = stream?.getVideoTracks()[0];

        if (!track) return;

        track.enabled = !track.enabled;

        setVideo(track.enabled);
    }

    let handleAudio = () => {
        const track = window.localStream?.getAudioTracks()[0];

        if (!track) return;

        track.enabled = !track.enabled;
        setAudio(track.enabled);
    }

    const notifyScreenShare = (isSharing) => {

        isSharingRef.current = isSharing;

        Object.keys(connections).forEach(peerId => {

            socketRef.current?.emit(
                "signal",
                peerId,
                JSON.stringify({
                    screenSharing: isSharing
                })
            );

        });
    };

    let getDisplayMediaSuccess = (stream) => {

        cameraStreamRef.current = window.localStream;
        screenStreamRef.current = stream;

        const screenTrack = stream.getVideoTracks()[0];

        const audioTracks =
            cameraStreamRef.current?.getAudioTracks() || [];

        window.localStream = new MediaStream([
            screenTrack,
            ...audioTracks
        ]);

        if (localVideoRef.current) {
            localVideoRef.current.srcObject = window.localStream;
        }

        replacePeerTracks(window.localStream);

        setScreen(true);
        notifyScreenShare(true);

        screenTrack.onended = () => {
            stopScreenShare();
        };
    };

    let getDisplayMedia = async () => {
        try {
            const stream =
                await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: false
                });

            getDisplayMediaSuccess(stream);

        } catch (err) {
            console.error("Screen sharing failed:", err);
            setScreen(false);
        }
    }
    let stopScreenShare = () => {

        if (!screenStreamRef.current) return;

        screenStreamRef.current.getTracks().forEach(track => {
            track.onended = null;
            track.stop();
        });

        screenStreamRef.current = null;

        if (cameraStreamRef.current) {

            window.localStream = cameraStreamRef.current;

            if (localVideoRef.current) {
                localVideoRef.current.srcObject = window.localStream;
            }

            replacePeerTracks(window.localStream);

            cameraStreamRef.current = null;
        }

        setScreen(false);
        notifyScreenShare(false);
    };

    let handleScreenShare = () => {
        if (screen) {
            stopScreenShare();
        } else if (remoteScreenSharers.length > 0) {
            alert("Another participant is sharing their screen.");
        } else {
            getDisplayMedia();
        }
    }

    let SendMessage = () => {
        socketRef.current.emit("chat-message", message, username);
        setMessage("");
    }

    let handleEndCall = () => {
        try {
            let tracks = localVideoRef.current.srcObject.getTracks();
            if (tracks) {
                tracks.forEach(track => {
                    track.stop();
                });
            }
        } catch (e) { }

        routeTo("/home");
    }


    const participantCount = videos.length;

    const columns = Math.ceil(
        Math.sqrt(Math.max(1, participantCount))
    );

    const rows = Math.ceil(
        Math.max(1, participantCount) / columns
    );

    const mobileColumns = Math.min(columns, 2);

    const mobileRows = Math.ceil(
        Math.max(1, participantCount) / mobileColumns
    );

    const activeScreenSharer = screen
        ? socketIdRef.current
        : remoteScreenSharers[0] || null;

    const isScreenSharing = screen || !!activeScreenSharer;

    const presenterVideo = videos.find(
        video => video.socketId === activeScreenSharer
    );

    return (
        <div>
            {askForUsername === true ?

                <div className={styles.PreMeetContainer}>
                    <div className={styles.PreMeetBox}>

                        <div className={styles.PreMeetLeft}>

                            <h1>
                                Welcome to <span>CloseUp</span>
                            </h1>

                            <h2>Enter into the Huddle</h2>

                            <p>You're just one step away from connecting.</p>

                            <div className={styles.PreMeetForm}>

                                <TextField
                                    id="outlined-basic"
                                    label="Username"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    variant="outlined"
                                    fullWidth
                                />

                                <Button
                                    variant="contained"
                                    onClick={connectToMeeting}
                                >
                                    Let's Connect
                                </Button>

                            </div>

                        </div>

                        <div className={styles.PreMeetRight}>

                            <video
                                className={styles.PreviewVideo}
                                ref={localVideoRef}
                                autoPlay
                                muted
                                playsInline
                            ></video>
                            <div className={styles.PreMeetControls}>

                                <IconButton
                                    onClick={handleVideo}
                                    disabled={!videoAvailable}
                                    className={video ? styles.controlOn : styles.controlOff}
                                    aria-label={video ? "Turn off camera" : "Turn on camera"}
                                >
                                    {video
                                        ? <VideocamIcon />
                                        : <VideocamOffIcon />}
                                </IconButton>

                                <IconButton
                                    onClick={handleAudio}
                                    disabled={!audioAvailable}
                                    className={audio ? styles.controlOn : styles.controlOff}
                                    aria-label={audio ? "Mute microphone" : "Unmute microphone"}
                                >
                                    {audio
                                        ? <MicrophoneIcon />
                                        : <MicrophoneOffIcon />}
                                </IconButton>

                            </div>

                            <p>Camera preview</p>

                        </div>

                    </div>
                </div>
                : <div className={styles.MeetVideoContainer}>
                    {isScreenSharing ? (

                        /* SCREEN SHARING MODE */

                        <div className={styles.screenShareLayout}>

                            <div className={styles.screenShareStage}>

                                <video
                                    key={activeScreenSharer || "local-screen"}
                                    className={styles.sharedScreen}
                                    autoPlay
                                    playsInline
                                    muted={screen}
                                    ref={element => {

                                        if (!element) return;

                                        if (screen) {

                                            localVideoRef.current = element;

                                            element.srcObject =
                                                window.localStream;

                                        } else {

                                            element.srcObject =
                                                presenterVideo?.stream || null;
                                        }
                                    }}
                                />

                            </div>

                            <div className={styles.participantStrip}>

                                {/* Local camera */}

                                <video
                                    className={styles.localStripVideo}
                                    autoPlay
                                    muted
                                    playsInline
                                    ref={element => {

                                        if (!element) return;

                                        if (!screen) {
                                            localVideoRef.current = element;
                                        }

                                        element.srcObject = screen
                                            ? cameraStreamRef.current
                                            : window.localStream;
                                    }}
                                />

                                {/* Other participants */}

                                {videos
                                    .filter(video =>
                                        video.socketId !== activeScreenSharer
                                    )
                                    .map(video => (

                                        <video
                                            key={video.socketId}
                                            autoPlay
                                            playsInline
                                            ref={element => {

                                                if (element) {
                                                    element.srcObject =
                                                        video.stream;
                                                }
                                            }}
                                        />

                                    ))}

                            </div>

                        </div>

                    ) : (

                        <div
                            className={`
                ${styles.conferenceGrid}
                ${participantCount <= 1
                                    ? styles.singleParticipant
                                    : ""}
            `}
                            style={{
                                "--columns": columns,
                                "--rows": rows,
                                "--mobile-columns": mobileColumns,
                                "--mobile-rows": mobileRows
                            }}
                        >

                            <video
                                className={
                                    participantCount === 0
                                        ? styles.soloVideo
                                        : styles.meetUserVideo
                                }
                                autoPlay
                                muted
                                playsInline
                                ref={element => {

                                    if (element) {

                                        localVideoRef.current = element;

                                        element.srcObject =
                                            window.localStream;
                                    }
                                }}
                            />

                            {videos.map(video => (

                                <video
                                    key={video.socketId}
                                    className={styles.conferenceView}
                                    data-socket={video.socketId}
                                    autoPlay
                                    playsInline
                                    ref={element => {

                                        if (element) {
                                            element.srcObject =
                                                video.stream;
                                        }
                                    }}
                                />

                            ))}

                        </div>

                    )}

                    {showModal ?
                        <div className={stylesChat.chatRoom}>

                            <div className={stylesChat.ChatContainer}>
                                <h1>
                                    Chat Room
                                </h1>

                                <div className={stylesChat.ChattingDisplay}>
                                    {messages.length > 0 ? (
                                        messages.map((item, index) => (
                                            <div key={index} style={{ marginBottom: "20px" }}>
                                                <p style={{ fontWeight: "bold" }}>{item.sender}</p>
                                                <p>{item.data}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p>No messages yet</p>
                                    )}
                                </div>
                                <div className={stylesChat.ChattingArea}>

                                    <TextField id="outlined-basic" label="Enter your message" variant="outlined"
                                        onChange={(e) => setMessage(e.target.value)} value={message} />
                                    <Button variant="contained" onClick={SendMessage}>
                                        Send
                                    </Button>
                                </div>
                            </div>
                        </div>
                        : <></>}


                    <div className={styles.ButtonContainer}>

                        <IconButton
                            onClick={handleVideo}
                            style={{ color: "white" }}
                        >
                            {video
                                ? <VideocamIcon />
                                : <VideocamOffIcon />}
                        </IconButton>

                        <IconButton
                            onClick={handleAudio}
                            style={{ color: "white" }}
                        >
                            {audio
                                ? <MicrophoneIcon />
                                : <MicrophoneOffIcon />}
                        </IconButton>

                        <IconButton onClick={handleEndCall} style={{ color: "red" }}>
                            <CallEnd />
                        </IconButton>

                        {screenAvailble && (

                            <IconButton
                                onClick={handleScreenShare}
                                style={{
                                    color: screen ? "#60a5fa" : "white"
                                }}
                            >
                                {screen
                                    ? <ScreenShareOffIcon />
                                    : <ScreenShareIcon />}
                            </IconButton>

                        )}

                        <Badge
                            badgeContent={newMessage}
                            max={999}
                            color="secondary"
                            onClick={() => {
                                setShowModal(!showModal);
                                setNewMessage(0);
                            }}
                        >
                            <IconButton style={{ color: "white" }}>
                                <ChatIcon />
                            </IconButton>
                        </Badge>

                    </div>

                </div>
            }
        </div>
    );
}