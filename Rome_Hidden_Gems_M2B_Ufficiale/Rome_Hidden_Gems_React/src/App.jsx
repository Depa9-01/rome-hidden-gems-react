import { useState } from "react";
// I 23 luoghi originali: sono nel file locale places.json (non serve internet)
import places from "./places.json";
import PlaceCard from "./PlaceCard.jsx";
import NearbyPlaces from "./NearbyPlaces.jsx";

// Pulsanti del filtro: testo mostrato e categoria corrispondente in places.json
const categories = [
  { label: "All Places", value: "All" },
  { label: "Restaurants", value: "Food & Restaurants" },
  { label: "Hidden Places", value: "Hidden Places" },
  { label: "Neighborhoods", value: "Neighborhoods" },
  { label: "Experiences", value: "Experiences" },
];

function App() {
  // Stato = dati che React ricorda. Quando cambiano, React ridisegna la pagina.
  const [searchText, setSearchText] = useState("");  // testo scritto nella ricerca
  const [category, setCategory] = useState("All");   // categoria attiva
  const [itinerary, setItinerary] = useState([]);    // tappe scelte (a ogni ricarica riparte vuoto)

  // 1. EXPLORE THE CITY: tengo solo i luoghi che rispettano ricerca e categoria
  const visiblePlaces = places.filter((place) => {
    const placeName = place.name.toLowerCase();
    const searchedName = searchText.trim().toLowerCase();
    const matchesName = placeName.includes(searchedName);

    let matchesCategory = false;
    if (category === "All" || place.category === category) {
      matchesCategory = true;
    }

    if (matchesName && matchesCategory) {
      return true;
    }
    return false;
  });

  // 2. MY ITINERARY: controllare, aggiungere e togliere una tappa.
  // Gli id sono "guide-4" (places.json) oppure "wiki-12345" (Wikipedia),
  // così un luogo della guida e un articolo di Wikipedia non si confondono mai.
  function isInItinerary(stopId) {
    return itinerary.some((stop) => stop.id === stopId);
  }

  function addStop(stop) {
    if (isInItinerary(stop.id)) {
      return; // c'è già: non lo aggiungo due volte
    }
    setItinerary([...itinerary, stop]); // nuova lista = tappe di prima + la nuova
  }

  function removeStop(stopId) {
    setItinerary(itinerary.filter((stop) => stop.id !== stopId)); // tengo tutte tranne questa
  }

  // Trasforma un luogo di places.json in una tappa dell'itinerario
  function addGuidePlace(place) {
    addStop({
      id: "guide-" + place.id,
      name: place.name,
      source: "Original guide",
      info: place.location,
    });
  }

  // Pulsanti delle categorie: quello attivo ha anche la classe "active"
  const categoryButtons = categories.map((item) => {
    let buttonClass = "filter-btn";
    if (category === item.value) {
      buttonClass = "filter-btn active";
    }
    return (
      <button key={item.value} className={buttonClass} onClick={() => setCategory(item.value)}>
        {item.label}
      </button>
    );
  });

  // Una card per ogni luogo visibile
  const placeCards = visiblePlaces.map((place) => (
    <PlaceCard
      key={place.id}
      place={place}
      inItinerary={isInItinerary("guide-" + place.id)}
      onAdd={() => addGuidePlace(place)}
      onRemove={() => removeStop("guide-" + place.id)}
    />
  ));

  // Messaggio se la ricerca non trova nessun luogo
  let noResultsMessage = null;
  if (visiblePlaces.length === 0) {
    noResultsMessage = (
      <p className="message">No places match your search. Try another name or category.</p>
    );
  }

  // Righe dell'itinerario: ogni tappa ha il suo pulsante Remove
  const stopRows = itinerary.map((stop) => {
    // Gli articoli di Wikipedia hanno un link, i luoghi della guida no
    let stopName;
    if (stop.link) {
      stopName = (
        <a href={stop.link} target="_blank" rel="noopener noreferrer">
          {stop.name}
        </a>
      );
    } else {
      stopName = <strong>{stop.name}</strong>;
    }

    return (
      <li key={stop.id} className="nearby-item">
        <div>
          {stopName}
          <span className="distance">
            {stop.source} · {stop.info}
          </span>
        </div>
        <button className="btn btn-remove" onClick={() => removeStop(stop.id)}>
          Remove
        </button>
      </li>
    );
  });

  // Contenuto della sezione itinerario: messaggio se è vuoto, altrimenti la lista
  let itineraryContent;
  if (itinerary.length === 0) {
    itineraryContent = (
      <p className="message">
        Your itinerary is empty. Add a place from the guide or from the Wikipedia results.
      </p>
    );
  } else {
    itineraryContent = <ol className="itinerary-list">{stopRows}</ol>;
  }

  return (
    <>
      {/* Barra di navigazione */}
      <nav className="navbar">
        <a href="#home" className="logo">ROME HIDDEN GEMS</a>
        <div className="nav-links">
          <a href="#discover">Explore</a>
          <a href="#nearby">Discover nearby</a>
          <a href="#itinerary">My itinerary</a>
        </div>
      </nav>

      {/* Parte iniziale della pagina */}
      <header className="hero">
        <p className="hero-eyebrow">✦ THE ETERNAL CITY ✦</p>
        <h1 id="home">ROME HIDDEN GEMS</h1>
        <h2 className="hero-subtitle">Discover the Secret Side of Rome</h2>
        <p className="hero-description">
          Discover hidden places, authentic restaurants, unique neighborhoods
          and unforgettable experiences in the Eternal City.
        </p>
        <a href="#discover" className="explore-button">Explore Rome ↓</a>
      </header>

      {/* Sezione 1: Explore the city (dati da places.json) */}
      <section id="discover" className="panel">
        <h2>Explore the Hidden City</h2>
        <p className="section-intro">
          Discover {places.length} extraordinary places and experiences beyond
          Rome's most famous attractions.
        </p>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search hidden gems by name..."
            aria-label="Search places by name"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="category-filters">{categoryButtons}</div>

        <div className="places-grid">{placeCards}</div>
        {noResultsMessage}
      </section>

      {/* Sezione 2: Discover nearby (dati dall'API di Wikipedia) */}
      <NearbyPlaces
        isInItinerary={isInItinerary}
        onAdd={addStop}
        onRemove={removeStop}
      />

      {/* Sezione 3: My itinerary (dati creati dall'utente) */}
      <section id="itinerary" className="panel">
        <h2>My Itinerary</h2>
        <p className="section-intro">
          Stops: <strong className="counter big">{itinerary.length}</strong>
        </p>
        {itineraryContent}
      </section>
    </>
  );
}

export default App;
