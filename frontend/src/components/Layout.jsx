import { Outlet } from "react-router-dom";
import Header from "./Header";
import "../styles/CSS/stylesComponentes/layout.css";

export default function Layout() {

    return (
        <div className="layout">

            <Header />

            <div className="layout-contenido">
                <Outlet />
            </div>

        </div>
    );

}