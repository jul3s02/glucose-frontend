import { NavLink } from "react-router-dom";
import styles from "./Header.module.css"
export default function Header () {

    return (
        <header>
            <h1 className={styles.logo}>The Kai-Monitor</h1>

        </header>
    )
}