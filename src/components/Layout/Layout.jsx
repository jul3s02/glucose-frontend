import { Outlet } from "react-router-dom";
import Header from "../Header/Header";
import { ApiContext } from "../../Context/ApiContext";
import { useState, useEffect } from "react";
import "./layout.css"
function Layout() {

  const [history, setHistory] = useState([]);
  //const [latest, setLatest] = useState(null);

  useEffect(() => {
    async function getData() {
      try {
        const res = await fetch("https://glucose-api.elliotlarsson.com/api/glucose", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Api error ${res.status}`);
        
        const data = await res.json();

        if (data) {
          if (data.all) {
            const formattedData = data.all.map((item) => {
              return {
                ...item,
                mean: (Number(item.mean)/18.016).toFixed(1),
                time: new Date(item.mills).toLocaleTimeString()
              }              
            })
            setHistory(formattedData);
          } 

          // if (data.latest) {
          //   console.log("lat", data.latest)
          //   const formattedLatest = {
          //     ...data.latest,
          //     mean: (Number(data.latest.mean)/18.016).toFixed(1),
          //     time: new Date(data.latest.mills).toLocaleTimeString()
          //   }
          //   setLatest(formattedLatest);
          // }

        }
      } catch (er) {
        console.log("fel:", er.message);
      }
    }
    
    getData();
    const interval = setInterval(getData, 30000);

    return () => clearInterval(interval);
  }, []);


  return (
    <>
      <ApiContext.Provider value={{ history }}> 
        <Header/>
        <main>
          <Outlet />
        </main>
      </ApiContext.Provider>
    </>
  )
}

export default Layout