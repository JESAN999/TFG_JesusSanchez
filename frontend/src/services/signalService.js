import * as signalR from "@microsoft/signalr";
import { API_BASE } from "../config";

const connection = new signalR.HubConnectionBuilder()
    .withUrl(`${API_BASE}/incidenciasHub`)
    .withAutomaticReconnect()
    .build();

export const iniciarSignalR = async () => {

    if (connection.state === signalR.HubConnectionState.Disconnected) {
        await connection.start();
    }

};

export default connection;
