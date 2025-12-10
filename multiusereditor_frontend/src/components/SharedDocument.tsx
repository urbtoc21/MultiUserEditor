import {useEffect, useRef, useState} from "react";
import type {ServerMessage} from "../servermessages.ts";
import {Container, Typography} from "@mui/material";

const ws_PATH = "ws://localhost:9995";

function SharedDocument() {

    const wsRef = useRef<WebSocket | null>(null);
    const [text, setText] = useState<string>("");
    const [users, setUsers] = useState<string[]>([]);

    useEffect(() => {
        const ws = new WebSocket(ws_PATH);
        wsRef.current = ws;
        ws.onopen = () => {
            console.log("WebSocket connected");
            const getUserMessage = JSON.stringify({
                type: "get-users"
            });
            ws.send(getUserMessage);
        }
        ws.onmessage = (e) => {
            const raw = String(e.data);
            console.log("raw message:", raw);

            let msg : ServerMessage;
            try {
                msg = JSON.parse(raw);
                console.log("parsed message:", msg);
            }
            catch {
                console.warn("Nachricht konnte nicht geparsed werden.");
                return;
            }
            switch (msg.type){
                case "get-document-state":
                    console.log("Shared document state received:", msg.text);
                    setText(msg.text);
                    break;
                case "get-users":
                    console.log("Users received:", msg.users);
                    setUsers(msg.users);
                    break;
            }
        }
    }, []);

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        e.preventDefault();
        const ws = wsRef.current;
        if(!e.target.value.trim() || !ws || ws.readyState !== WebSocket.OPEN)return;
        console.log("handleTextChange", e.target.value);
        setText(e.target.value);

        const message = JSON.stringify({
            type: "change-document-state",
            text: e.target.value
        });
        ws.send(message);
    }

    return (
        <Container sx={{flex: 2, display: "flex", flexDirection: "column", margin: "5rem auto", fontFamily: "system-ui, sans-serif"}}>
            <Typography variant={"h3"}>Shared Document</Typography>
            <form>
                <textarea style={{width: '80rem', height: '50rem', margin: '2rem auto'}} value={text} onChange={(e) => handleTextChange(e)}></textarea>
            </form>
            <ul>
                {users.map((user, index) => (
                    <li key={index}>{user}</li>
                ))}
            </ul>
        </Container>
    );
}

export default SharedDocument;