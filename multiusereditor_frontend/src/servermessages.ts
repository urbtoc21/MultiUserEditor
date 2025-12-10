export type getDocumentStateMessage = {
    type: "get-document-state";
    text: string;
}

export type UserGetUsers = {
    type: "get-users";
    users: string[];
}

export type ServerMessage = getDocumentStateMessage | UserGetUsers;