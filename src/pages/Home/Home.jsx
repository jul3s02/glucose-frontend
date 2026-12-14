

import { useEffect, useState } from "react";
import styles from "./Home.module.css"

function Home() {
  
  const [history, setHistory] = useState([]);
  const [latest, setLatest] = useState(null);

 

    useEffect(() => {
    async function getData() {
      try {
        const res = await fetch("http://192.168.1.241:5000/api/glucose", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Api error ${res.status}`);
        
        const data = await res.json();
        
        // Utifrån din HTML-kod verkar API:et skicka ett objekt 
        // som innehåller både "latest" och "all" (eller liknande)
        if (data) {
          if (data.all) setHistory(data.all);
          if (data.latest) setLatest(data.latest);
        }
      } catch (er) {
        console.log("fel:", er.message);
      }
    }

    // Hämta direkt när sidan laddas
    getData();

    // Sätt en intervall på 30 sekunder (precis som i din HTML-kod)
    const interval = setInterval(getData, 30000);

    // Städa upp intervallet när komponenten tas bort
    return () => clearInterval(interval);
  }, []);

    return (
    <>
      <section className={styles.textContainer}>

        <h1 className={styles.welcome}>Välkommen kai monitorn</h1>
        <p className={styles.text}>Lorem ipsum dolor sit amet consectetur adipisicing elit. Vitae consequuntur incidunt reiciendis corrupti commodi voluptatem ullam maiores nemo. Maiores ipsum necessitatibus iste expedita, neque libero quaerat consequuntur reprehenderit omnis facilis.</p>
      </section>
      <section>
        <h2>Senaste värde</h2>
        {latest ? (
          <p>{latest.mean} mg/dL ({latest.mills})</p>
        ) : (
          <p>Laddar...</p>
        )}

        <h2>Historik</h2>
        <ul>
          {history.reverse().map((item, index) => (
            <li key={index}>
              {item.mean} mg/dL - {item.mills}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default Home