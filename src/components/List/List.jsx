
import { useContext } from "react"
import { ApiContext } from "../../Context/ApiContext"
export default function List({count = 10}) {

    const { history } = useContext(ApiContext)
    
    return(
        <>
            <ul>
                {[...history]
                    .reverse()
                    .slice(0, (count + 1))
                    .map((item, index, arr) => {
                        if(index === count) return null
                        const prevItem = arr[index + 1]; 
                        let diffText = "";

                        if (prevItem) {
                        const diff = Number(item.mean) - Number(prevItem.mean);
                        const sign = diff > 0 ? "+" : "";
                        diffText = ` (${sign}${diff.toFixed(1)})`;
                        }
                        
                        return (
                        <li key={index}>
                            {item.mean} mmol/L{diffText} - {item.time.slice(0, 5)}
                        </li>
                        );
                    })}
            </ul>
        </>
    )
}