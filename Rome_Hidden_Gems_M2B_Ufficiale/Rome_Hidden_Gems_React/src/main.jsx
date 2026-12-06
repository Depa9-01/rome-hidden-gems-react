// File di avvio: dice a React di disegnare il componente App dentro <div id="root"> di index.html
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(<App />);
