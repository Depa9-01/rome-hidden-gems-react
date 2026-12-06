import { useState } from "react";

// Quartieri tra cui scegliere: nome e coordinate del centro
const neighborhoods = [
  { name: "Testaccio", lat: 41.8789, lon: 12.4747 },
  { name: "Trastevere", lat: 41.8896, lon: 12.4699 },
  { name: "Garbatella", lat: 41.8583, lon: 12.4867 },
  { name: "Quadraro", lat: 41.8689, lon: 12.5463 },
  { name: "Quartiere Coppedè", lat: 41.9168, lon: 12.5008 },
  { name: "Monti", lat: 41.8957, lon: 12.4936 },
  { name: "Celio", lat: 41.886, lon: 12.4955 },
];

const SEARCH_RADIUS = 2000; // raggio di ricerca in metri attorno al quartiere
const MAX_RESULTS = 6;      // massimo sei articoli

// Trasforma i metri in testo: 350.4 diventa "350 m", 1234.5 diventa "1.2 km"
function formatDistance(metres) {
  if (metres < 1000) {
    return Math.round(metres) + " m";
  }
  return (metres / 1000).toFixed(1) + " km";
}

// Questi dati NON vengono da places.json: arrivano dall'API di Wikipedia
// ogni volta che l'utente preme "Find places".
function NearbyPlaces({ isInItinerary, onAdd, onRemove }) {
  // Quartiere scelto nel menu a tendina
  const [selectedName, setSelectedName] = useState("Testaccio");
  // Quartiere dell'ultima ricerca (serve per scrivere i messaggi)
  const [searchedName, setSearchedName] = useState("");
  // Articoli ricevuti da Wikipedia
  const [results, setResults] = useState([]);
  // Fase della richiesta: "idle" (niente), "loading" (attesa), "done" (risposta), "error" (errore)
  const [status, setStatus] = useState("idle");

  // Chiede a Wikipedia gli articoli vicini al quartiere scelto
  async function findPlaces() {
    const area = neighborhoods.find((n) => n.name === selectedName);

    // Parametri della richiesta "geosearch" (articoli vicini a una coordinata).
    // origin=* permette al browser di leggere la risposta di un altro sito.
    const params = new URLSearchParams({
      action: "query",
      list: "geosearch",
      gscoord: area.lat + "|" + area.lon,
      gsradius: SEARCH_RADIUS,
      gslimit: MAX_RESULTS,
      format: "json",
      origin: "*",
    });

    setStatus("loading");
    setSearchedName(area.name);

    try {
      const response = await fetch("https://en.wikipedia.org/w/api.php?" + params);
      if (!response.ok) {
        throw new Error("Wikipedia ha risposto con lo stato " + response.status);
      }
      const data = await response.json();
      if (!data.query) {
        throw new Error("Risposta di Wikipedia non valida");
      }
      setResults(data.query.geosearch); // lista di { pageid, title, dist, ... }
      setStatus("done");
    } catch (error) {
      setStatus("error");
    }
  }

  // Disegna una riga dell'elenco: titolo con link, distanza e pulsante Add / Remove
  function showArticle(article) {
    const stopId = "wiki-" + article.pageid;
    const link = "https://en.wikipedia.org/?curid=" + article.pageid;
    const distance = formatDistance(article.dist) + " from " + searchedName;

    // Se l'articolo è già nell'itinerario mostro "Remove", altrimenti "Add to itinerary"
    let button;
    if (isInItinerary(stopId)) {
      button = (
        <button className="btn btn-remove" onClick={() => onRemove(stopId)}>
          Remove
        </button>
      );
    } else {
      button = (
        <button
          className="btn"
          onClick={() =>
            onAdd({ id: stopId, name: article.title, source: "Wikipedia", info: distance, link: link })
          }
        >
          Add to itinerary
        </button>
      );
    }

    return (
      <li key={article.pageid} className="nearby-item">
        <div>
          <a href={link} target="_blank" rel="noopener noreferrer">
            {article.title}
          </a>
          <span className="distance">{distance}</span>
        </div>
        {button}
      </li>
    );
  }

  // Messaggio da mostrare: uno per ogni situazione (attesa, errore, nessun risultato)
  let message = null;
  if (status === "loading") {
    message = (
      <p className="message" role="status">
        Searching Wikipedia near {searchedName}...
      </p>
    );
  } else if (status === "error") {
    message = (
      <p className="message message-error" role="alert">
        Sorry, we could not reach Wikipedia. Please check your connection and try again.
      </p>
    );
  } else if (status === "done" && results.length === 0) {
    message = (
      <p className="message" role="status">
        No Wikipedia articles found near {searchedName}. Try another neighbourhood.
      </p>
    );
  }

  // Elenco degli articoli: compare solo quando la risposta è arrivata e ci sono risultati
  let articlesList = null;
  if (status === "done" && results.length > 0) {
    articlesList = (
      <div>
        <h3 className="results-title">Wikipedia articles near {searchedName}</h3>
        <ul className="nearby-list">{results.map(showArticle)}</ul>
      </div>
    );
  }

  return (
    <section id="nearby" className="panel">
      <h2>Discover Nearby</h2>
      <p className="section-intro">
        Choose a neighbourhood and find Wikipedia articles about places around it.
      </p>

      {/* Menu dei quartieri e pulsante di ricerca (disattivato mentre si aspetta la risposta) */}
      <div className="nearby-form">
        <select
          aria-label="Neighbourhood"
          value={selectedName}
          onChange={(event) => setSelectedName(event.target.value)}
        >
          {neighborhoods.map((n) => (
            <option key={n.name} value={n.name}>
              {n.name}
            </option>
          ))}
        </select>

        <button className="btn" onClick={findPlaces} disabled={status === "loading"}>
          Find places
        </button>
      </div>

      {message}
      {articlesList}
    </section>
  );
}

export default NearbyPlaces;
