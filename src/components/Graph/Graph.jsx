import { useContext, useState } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Label, ReferenceLine } from "recharts"
import { ApiContext } from "../../Context/ApiContext"

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MAX_DATA_POINTS = 36;

const TIMERANGES = [
    { label: "1h", mills: 1 * HOUR},
    { label: "3h", mills: 3 * HOUR},
    { label: "12h", mills: 12 * HOUR},
    { label: "1d", mills: 1 * DAY},
    { label: "3d", mills: 3 * DAY},
    { label: "6d", mills: 6 * DAY},
];

export default function Graph( { count = 24}) {
    const { history } = useContext(ApiContext)
    const [selectedRange, setSelectedRange] = useState(TIMERANGES[1])
    const isMultiDay = selectedRange.mills > DAY;

    const latestMills = 
    history && history.length > 0
     ? Number(history[history.length - 1].mills)
     : Date.now();

    function sampleMeanPoints(data) {
        if (data.length <= MAX_DATA_POINTS) {
            return data.map((item) => ({
                ...item,
                isAverage: false,
                startTime: item.time.slice(0,5),
                endTime: item.time.slice(0,5),
            }));
        }

        const results = [];
        const bucketSize = data.length / MAX_DATA_POINTS;

        for (let i = 0; i< MAX_DATA_POINTS; i++) {
            const start = Math.floor(i * bucketSize);
            const end = Math.floor((i + 1) * bucketSize);
            const slice = data.slice(start, end)

            const sumMean = slice.reduce((sum, item) => sum + Number(item.mean), 0)
            const avgMean = Number((sumMean / slice.length).toFixed(1));
            const midItem = slice[Math.floor(slice.length / 2)];
            const firstItem = slice[0];
            const lastItem = slice[slice.length -1];
            results.push({
                ...midItem,
                mean: avgMean,
                isAverage: slice.length > 1,
                startTime: firstItem.time.slice(0,5),
                endTime: lastItem.time.slice(0,5),
            });
        }
        return results;
    }

    const cutOffMills = latestMills - selectedRange.mills;

    const filteredHistory = (history || []).filter(
        (item) => Number(item.mills) >= cutOffMills
    ) 

    const step = Math.max(1, Math.ceil(filteredHistory.length / MAX_DATA_POINTS));

    const sampledData = sampleMeanPoints(filteredHistory)

    const chartData = sampledData.map((item, idx) => {
        const date = new Date(Number(item.mills));
        const hhmm = date.toLocaleTimeString("sv-SE", {
            hour: "2-digit",
            minute: "2-digit",
        });
        const weekdayShort = date.toLocaleDateString("sv-SE", {
            weekday: "short",
        });

        const prevWeekday = 
            idx > 0
             ? new Date( Number(sampledData[idx - 1].mills)).toLocaleDateString("sv-SE", {
                weekday: "short",
             })
             : null;

        const isNewDay = idx > 0 && weekdayShort !== prevWeekday

        const tooltipLabel = item.isAverage
         ? `${item.startTime} - ${item.endTime}`
         : item.startTime

        return {
            xKey: `${weekdayShort}_${hhmm}_${idx}`,
            hhmm,
            weekdayShort,
            isNewDay,
            isAverage: item.isAverage,
            tooltipLabel,
            mean:Number(item.mean),
        };
    });

    const dayBoundaryKeys = chartData
        .filter((d) => d.isNewDay)
        .map((d) => d.xKey);
    
    function renderCustomTick({ x, y, payload }) {
        const point = chartData[payload.index];
        if (!point) return null;

        if (!isMultiDay) {
            if (chartData.length > 12 && payload.index % 3 !== 0) return null;

            return (
            <text
                x={x}
                y={y}
                dy={14}
                textAnchor="middle"
                fill="#666"
                fontSize={12}
            >
                {point.hhmm}
            </text>
            );
        }

        const showDayLabel = payload.index === 0 || point.isNewDay;
        if (!showDayLabel) return null;

        return (
            <text
            x={x}
            y={y}
            dy={14}
            textAnchor="start"
            fill="#555"
            fontSize={12}
            fontWeight={600}
            >
            {point.weekdayShort}
            </text>
        );
    }


    return (
        <>
            {console.log("history:", history)}
            <div style={{width:"90dvw", minWidth:0}}>
                <div
                    style={{
                        display:"flex",
                        gap:"8px",
                        marginBottom:"16px",
                        flexWrap: "wrap",
                    }}
                >
                    {TIMERANGES.map((range) =>(
                        <button
                            key={range.label}
                            onClick={() => setSelectedRange(range)}
                            style={{
                                padding: "6px 12px",
                                borderRadius: "6px",
                                border: "1px solid #ccc",
                                cursor: "pointer",
                                backgroundColor:
                                    selectedRange.label === range.label ? "#8884d8" : "#f5f5f5",
                                color: selectedRange.label === range.label ? "#fff" : "#333",
                                fontWeight:
                                    selectedRange.label === range.label ? "bold" : "normal",
                            }}
                        >
                            {range.label}
                        </button>
                    ))}
                </div>



                <div style={{ width: "100%", height:350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={chartData}
                            margin={{ top: 50, right: 20, left: 0, bottom: 10 }}
                        >
                            <CartesianGrid vertical={false} strokeDasharray="3 3" />
                            <XAxis dataKey="xKey" interval={0} tick={renderCustomTick} />
                            <YAxis allowDataOverflow={false} domain={[0, 24]} >
                                <Label
                                   value="mmol/L"
                                    position="top"
                                    offset={15}
                                    style={{ textAnchor: "middle", fill: "#666", fontSize: 12 }}
                                />
                            </YAxis>
                            {isMultiDay &&
                            dayBoundaryKeys.map((key) => (
                                <ReferenceLine
                                    key={key}
                                    x={key}
                                    stroke="#999"
                                    strokeDasharray="4 4"
                                />    
                                ))}
                            <Tooltip
                                position={{ y: 0 }}
                                contentStyle={{ backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #ccc" }}
                                labelStyle={{ color: "#333", fontWeight: "bold", marginBottom: "4px" }}
                                labelFormatter={(_, payload) => {
                                    const p = payload?.[0]?.payload;
                                    return p ? p.tooltipLabel : "";
                                }}
                                formatter={(value, _, item) => [
                                    `${value} mmol/L`,
                                    item?.payload?.isAverage ? "Snitt" : "Värde",
                                ]}
                            />
                            <Line
                                type="monotone"
                                dataKey="mean"
                                stroke="#8884d8"
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 7 }}
                                isAnimationActive={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

            </div>
        </>
    )
}