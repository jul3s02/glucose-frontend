import List from "../../components/List/List";
import { useEffect, useState, useContext } from "react";
import styles from "./Home.module.css"
import { ApiContext } from "../../Context/ApiContext"
import Graph from "../../components/Graph/Graph";

function Home() {

    return (
    <>
      {/* <section>
        <Graph count={10} />
      </section> */}
      
      <section>
        <h2>Senaste värde</h2>
        <List count={1}/>
      </section>
    

      <section>
        <h2>Historik</h2>
        <List count={10} />
      </section>
      
    </>
  )
}

export default Home