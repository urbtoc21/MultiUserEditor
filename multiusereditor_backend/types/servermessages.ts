export type getDocumentStateMessage = {
    type: "get-document-state";
    text: string;
}

export type ServerMessage = getDocumentStateMessage;