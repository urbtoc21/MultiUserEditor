import * as http from "node:http";
import app from "./app.js";
import {WebSocketServer, WebSocket} from "ws";
import {ClientMessage} from "./types/clientmessages";
import {getDocumentStateMessage} from "./types/servermessages";

interface ClientWebSocket extends WebSocket {
    clientId: string;
}

const port: number = 9995;

const server = http.createServer(app);

server.listen(port, () => {
   console.log("HTTP- und WebSocket-Server läuft auf Port ", port);
});


const wss = new WebSocketServer({ server });
const clientsById = new Map<string, ClientWebSocket>();
let sharedDocument : string = "";
const names = new Map<string, string>();

let nextId = 1;

wss.on("close", () => {
    console.log("connection closed");
})

wss.on("error", (err) => {
    console.log("error");
    console.log(err.message);
})

wss.on("connection", (socket: ClientWebSocket) => {
   socket.clientId = `c${nextId++}`;
    clientsById.set(socket.clientId, socket);
    console.log("connection established to", socket.clientId);

    console.log("New user gets shared document!");
    const json: getDocumentStateMessage = JSON.stringify({
        type: "get-document-state",
        text: sharedDocument
    });
    socket.send(json);

    const defaultName = `Guest-${socket.clientId.slice(1)}`;
    names.set(socket.clientId, defaultName);


    socket.on("message", (data: WebSocket.RawData) => {
        console.log("New state of shared document received from", socket.clientId);
        let msg = JSON.parse(String(data));
        const clientId = socket.clientId;
        try {
           msg = JSON.parse(String(data)) as ClientMessage;
           console.log("msg", msg);
        }
        catch {
            console.warn("Ungültige Nachricht erhalten (kein JSON): ", String(data));
            return;
        }
        switch (msg.type){
            case "change-document-state": {
                sharedDocument = msg.text;
                const payload: getDocumentStateMessage = {
                    type: "get-document-state",
                    text: sharedDocument
                }
                const json = JSON.stringify(payload);
                for (const client of wss.clients) {
                    const ws = client as ClientWebSocket;
                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(json);
                    }
                }
                break;
            }
            case "get-users": {
                const valuesArray : string[] = [...names.values()];
                const payload = {
                    type: "get-users",
                    users: valuesArray
                }
                const json = JSON.stringify(payload);
                socket.send(json);
                break;
                }
            }
        });


    socket.on("close", () => {
        const id = socket.clientId;
        console.log("connection closed for", id);
        clientsById.delete(id);
        names.delete(id);
    })
});
