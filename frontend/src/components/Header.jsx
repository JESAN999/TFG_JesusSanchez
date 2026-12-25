import { NavLink } from "react-router-dom";

import logo from '../assets/logo.png'
import settings from '../assets/icons/settings_filled.png'

import "../styles/CSS/stylesComponentes/header.css";

export default function Header() {

    return (

        <header className="header">

        <div className="header-logo">
            <img src={logo} alt="Logo Emergencias" className="logo-img" />
        </div>


            <nav className="header-nav">

                <NavLink
                    to="/menu-principal"
                    className={({ isActive }) =>
                        isActive ? "activo" : ""
                    }
                >
                    Dashboard
                </NavLink>


                <NavLink
                    to="/usuarios"
                    className={({ isActive }) =>
                        isActive ? "activo" : ""
                    }
                >
                    Usuarios
                </NavLink>

            </nav>


            <div className="header-actions">

                <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                        isActive ? "activo" : ""
                    }
                >
                    <div className="header-logo">
                        <img src={settings} alt="Logo Emergencias" className="logo-img" />
                    </div>
                </NavLink>

            </div>

        </header>

    );
}