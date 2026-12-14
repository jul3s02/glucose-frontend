import { NavLink, Outlet } from "react-router-dom"
import styles from "./NotFound.module.css"

function NotFound() {
  return (
    <>
      <h1 className={styles.number}>Error 404</h1>
      <h3 className={styles.text}>Page not found</h3>
      <NavLink className={styles.link} to={"/"}>Tillbaka till startsidan</NavLink>
    </>
  )
}

export default NotFound