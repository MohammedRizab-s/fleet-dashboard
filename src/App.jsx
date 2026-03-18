import React, { useState } from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";

const center = { lat: 11.0168, lng: 76.9558 };

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [drivers, setDrivers] = useState([]);
  const [entries, setEntries] = useState([]);

  const addDriver = (d) => setDrivers([...drivers, d]);
  const addEntry = (e) => setEntries([...entries, e]);

  const deleteDriver = (i) => setDrivers(drivers.filter((_,x)=>x!==i));
  const deleteEntry = (i) => setEntries(entries.filter((_,x)=>x!==i));

  return (
    <div style={app}>
      {/* SIDEBAR */}
      <div style={sidebar}>
        <h2 style={{color: "purple"}}>FleetX</h2>
        {["Dashboard","Drivers","Add Driver","Add Entry","Map"].map(p=>(
          <div key={p} style={menu} onClick={()=>setPage(p)}>{p}</div>
        ))}
      </div>

      {/* MAIN */}
      <div style={main}>
        {page==="Dashboard" && <Dashboard entries={entries}/>}
        {page==="Drivers" && <Drivers drivers={drivers} deleteDriver={deleteDriver}/>}
        {page==="Add Driver" && <AddDriver addDriver={addDriver} setPage={setPage}/>}
        {page==="Add Entry" && <AddEntry drivers={drivers} addEntry={addEntry} setPage={setPage}/>}
        {page==="Map" && <MapPage/>}
      </div>
    </div>
  );
}

/* DASHBOARD */
const Dashboard = ({ entries }) => {
  const totalRevenue = entries.reduce((a,b)=>a+Number(b.earnings||0),0);
  const totalTrips = entries.reduce((a,b)=>a+Number(b.trips||0),0);
  const completed = Math.round(totalTrips*0.9);
  const cancelled = Math.round(totalTrips*0.1);

  return (
    <div style={container}>
      <h2 style={title}>UBER DATA ANALYTICS DASHBOARD</h2>

      <div style={cardRow}>
        <Card title="Total Revenue" value={`₹${totalRevenue}`}/>
        <Card title="Cancelled" value={cancelled}/>
        <Card title="Completed" value={completed}/>
        <Card title="Total Rides" value={totalTrips}/>
      </div>

      <div style={{...grid, marginTop: "20px"}}>
        <div style={box}><h4>Vehicles</h4><BarChart/></div>
        <div style={box}><h4>Status</h4><PieChart completed={completed} cancelled={cancelled}/></div>
        <div style={box}><h4>Payments</h4><PaymentChart/></div>
        <div style={box}><h4>Bookings</h4><LineChart/></div>
      </div>
    </div>
  );
};

/* DRIVERS */
const Drivers = ({drivers,deleteDriver}) => (
  <div style={box}>
    <h2>Drivers</h2>
    {drivers.map((d,i)=>(
      <div key={i} style={row}>
        <span>{d.name}</span>
        <span>{d.vehicle}</span>
        <span>{d.phone}</span>
        <span style={{color: d.rent === "Paid" ? "green" : "red"}}>{d.rent}</span>
        <button style={delBtn} onClick={()=>deleteDriver(i)}>Delete</button>
      </div>
    ))}
  </div>
);

/* ADD DRIVER */
const AddDriver = ({addDriver,setPage})=>{
  const [f,setF]=useState({name:"",phone:"",vehicle:"",rent:""});

  const submit=()=>{
    if(!f.name||!f.phone||!f.vehicle||!f.rent) return alert("Fill all fields");
    addDriver(f);
    alert("Driver Added");
    setPage("Drivers");
  };

  return (
    <div style={box}>
      <h2>Add Driver</h2>
      <input style={input} placeholder="Name" onChange={e=>setF({...f,name:e.target.value})}/>
      <input style={input} placeholder="Phone" onChange={e=>setF({...f,phone:e.target.value})}/>
      <input style={input} placeholder="Vehicle" onChange={e=>setF({...f,vehicle:e.target.value})}/>
      <select style={input} onChange={e=>setF({...f,rent:e.target.value})}>
        <option value="">Rent Status</option>
        <option>Paid</option>
        <option>Pending</option>
      </select>
      <button style={btn} onClick={submit}>Add Driver</button>
    </div>
  );
};

/* ADD ENTRY */
const AddEntry = ({drivers,addEntry,setPage})=>{
  const now=new Date();
  const [f,setF]=useState({
    date:now.toISOString().split("T")[0],
    time:now.toTimeString().slice(0,5),
    driver: "",
    trips: 0,
    earnings: 0
  });

  const submit=()=>{
    addEntry(f);
    alert("Entry Saved");
    setPage("Dashboard");
  };

  return (
    <div style={box}>
      <h2>Add Entry</h2>
      <input type="date" style={input} value={f.date} onChange={e=>setF({...f,date:e.target.value})}/>
      <input type="time" style={input} value={f.time} onChange={e=>setF({...f,time:e.target.value})}/>
      <select style={input} onChange={e=>setF({...f,driver:e.target.value})}>
        <option>Select Driver</option>
        {drivers.map((d,i)=><option key={i}>{d.name}</option>)}
      </select>
      <input style={input} placeholder="Trips" onChange={e=>setF({...f,trips:e.target.value})}/>
      <input style={input} placeholder="Earnings" onChange={e=>setF({...f,earnings:e.target.value})}/>
      <button style={btn} onClick={submit}>Save Entry</button>
    </div>
  );
};

/* MAP */
const MapPage = ()=>(
  <div style={box}>
    <h2>Live Tracking Map</h2>
    <LoadScript googleMapsApiKey="AIzaSyCIeJT6UcxhZ01aAFhrFQn9MEHhn8UyV0A">
      <GoogleMap mapContainerStyle={{width:"100%",height:"400px", borderRadius: "10px"}} center={center} zoom={12}>
        <Marker position={center}/>
      </GoogleMap>
    </LoadScript>
  </div>
);

/* CHARTS (CSS-BASED VISUALS) */
const BarChart=()=>(
  <div style={{display:"flex", alignItems: "flex-end", height: "100px"}}>
    {[80,60,90,50].map((v,i)=>(
      <div key={i} style={{height:`${v}%`,width:"20px",background:"#3b82f6",margin:"5px"}}/>
    ))}
  </div>
);

const PieChart=({completed,cancelled})=>{
  const total = (completed + cancelled) || 1;
  const c = (completed / total) * 360;
  return (
    <div style={{display: "flex", flexDirection: "column", alignItems: "center"}}>
      <div style={{width:"120px",height:"120px",borderRadius:"50%",background:`conic-gradient(#10b981 ${c}deg, #ef4444 0deg)`}}/>
      <div style={{marginTop: "10px", fontSize: "12px"}}>
        <span style={{color: "#10b981"}}>● Done</span> <span style={{color: "#ef4444"}}>● Cancel</span>
      </div>
    </div>
  );
};

const PaymentChart=()=>(
  <div style={{marginTop: "10px"}}>
    <Bar label="UPI" value={80}/>
    <Bar label="Card" value={50}/>
    <Bar label="Cash" value={60}/>
  </div>
);

const Bar=({label,value})=>(
  <div style={{marginBottom: "10px"}}>
    <p style={{margin: "0 0 5px 0", fontSize: "12px"}}>{label}</p>
    <div style={{height:"8px",width:`${value}%`,background:"#6366f1", borderRadius: "4px"}}/>
  </div>
);

const LineChart=()=>(
  <div style={{display:"flex", alignItems: "flex-end", height: "100px"}}>
    {[20,40,60,30,70].map((v,i)=>(
      <div key={i} style={{height:`${v}%`,width:"10px",background:"#10b981",margin:"5px", borderRadius: "5px 5px 0 0"}}/>
    ))}
  </div>
);

/* UI STYLES */
const app={display:"flex",minHeight:"100vh", background: "#f3f4f6", fontFamily: "sans-serif"};
const sidebar={width:"200px",background:"#fff",padding:"20px", boxShadow: "2px 0 5px rgba(0,0,0,0.05)"};
const main={flex:1,padding:"20px"};
const menu={padding:"12px",margin:"8px 0",background:"#f9fafb",borderRadius: "8px", cursor:"pointer", fontWeight: "500"};

const container={background:"#f3f4f6"};
const title={textAlign:"center", color: "#1f2937", marginBottom: "20px"};
const cardRow={display:"flex",gap:"10px"};
const grid={display:"grid",gridTemplateColumns:"1fr 1fr",gap:"15px"};

const box={background:"#fff",padding:"20px",borderRadius:"10px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)"};
const row={display:"flex",justifyContent:"space-between",alignItems: "center", marginTop:"10px", padding: "10px", borderBottom: "1px solid #eee"};
const input={width:"100%",marginTop:"10px",padding:"12px", borderRadius: "6px", border: "1px solid #ddd", boxSizing: "border-box"};
const btn={marginTop:"15px",padding:"12px",background:"purple",color:"#fff",border:"none", borderRadius: "6px", cursor: "pointer", width: "100%", fontWeight: "bold"};
const delBtn={background:"#ef4444",color:"#fff",border:"none",padding:"5px 10px", borderRadius: "4px", cursor: "pointer"};

const Card=({title,value})=>(
  <div style={{flex:1,background:"#fff",padding:"15px",borderRadius:"10px",textAlign:"center", boxShadow: "0 2px 4px rgba(0,0,0,0.05)"}}>
    <p style={{margin: "0", color: "#6b7280", fontSize: "14px"}}>{title}</p>
    <h2 style={{margin: "5px 0 0 0", color: "#111827"}}>{value}</h2>
  </div>
);