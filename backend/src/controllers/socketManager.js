import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnLine = {};


export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {

        console.log("Something Connected...")

        socket.on("join-call", (path) => {

            if (connections[path] === undefined) {
                connections[path] = [];
            }

            if (!connections[path].includes(socket.id)) {
                connections[path].push(socket.id);
            }
            timeOnLine[socket.id] = new Date();

            for (let a = 0; a < connections[path].length; ++a) {
                io.to(connections[path][a]).emit("user-joined",
                    socket.id,
                    connections[path]);
            }

            if (messages[path] !== undefined) {
                for (let a = 0; a < messages[path].length; ++a) {
                    io.to(socket.id).emit("chat-message",
                        messages[path][a]['data'],
                        messages[path][a]['sender'],
                        messages[path][a]['socket-id-sender']);
                }
            }

        })


        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        })


        socket.on("chat-message", (data, sender) => {
            let matchingRoom = null;
            for (const room in connections) {
                if (connections[room].includes(socket.id)) {
                    matchingRoom = room;
                    break;
                }
            }

            if (matchingRoom !== null) {

                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }

                messages[matchingRoom].push({
                    "sender": sender,
                    "data": data,
                    "socket-id-sender": socket.id
                });
                console.log("messages", matchingRoom, ":", sender, data);

                connections[matchingRoom].forEach(e => {
                    io.to(e).emit("chat-message",
                        data,
                        sender,
                        socket.id);
                });
            }
        })



        socket.on("disconnect", () => {

            let diffTime = Math.abs(timeOnLine[socket.id] - new Date());

            for (const [k, v] of JSON.parse(JSON.stringify(Object.entries(connections)))) {
                if (v.includes(socket.id)) {
                    let key = k;

                    for (let a = 0; a < connections[key].length; ++a) {
                        io.to(connections[key][a]).emit("User-left", socket.id);
                    }

                    let index = connections[key].indexOf(socket.id);
                    if (index !== -1) connections[key].splice(index, 1);

                    if (connections[key].length === 0) {
                        delete connections[key];
                    }
                }
            }
            delete timeOnLine[socket.id];
        })
    })

    return io;
}