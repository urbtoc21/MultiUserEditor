export type changeDocumentStateMessage = {
    type: "change-document-state";
    text: string;
}

export type GetUsersMessage = {
    type: "get-users";
    users: string[];
}

export type ClientMessage = changeDocumentStateMessage;