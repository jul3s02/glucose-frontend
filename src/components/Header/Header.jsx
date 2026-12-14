import { NavLink } from "react-router-dom";
import styles from "./Header.module.css"
export default function Header () {

    return (
        <header>
            <h2 className={styles.logo}>The Kai-Monitor</h2>
            <nav className={styles.linkBox}>
                <NavLink className={styles.link} to="/">Startsida</NavLink>
                <NavLink className={styles.link} to="/om">Om sidan</NavLink>
            </nav>
        </header>
    )
}