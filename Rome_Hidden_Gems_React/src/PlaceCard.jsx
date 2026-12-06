// Card riutilizzabile: viene usata una volta per ognuno dei 23 luoghi.
// Props = i dati che App.jsx passa a questo componente:
//   place       - un luogo preso da places.json
//   inItinerary - true se il luogo è già in "My itinerary"
//   onAdd       - funzione da chiamare quando si clicca "Add to itinerary"
//   onRemove    - funzione da chiamare quando si clicca "Remove"
function PlaceCard({ place, inItinerary, onAdd, onRemove }) {
  // Scelgo il pulsante: se il luogo è già nell'itinerario mostro "Remove", altrimenti "Add to itinerary"
  let button;
  if (inItinerary) {
    button = (
      <button className="btn btn-remove" onClick={onRemove}>
        Remove
      </button>
    );
  } else {
    button = (
      <button className="btn" onClick={onAdd}>
        Add to itinerary
      </button>
    );
  }

  // Disegno la card con i dati del luogo
  return (
    <article className="place-card">
      <img src={place.image} alt={place.name} loading="lazy" />

      <div className="place-content">
        <span className="place-category">{place.category}</span>
        <h3>{place.name}</h3>
        <p className="place-location">📍 {place.location}</p>
        <p>{place.description.en}</p>

        <details>
          <summary>Discover More</summary>
          <p>{place.details.en}</p>
        </details>

        {button}
      </div>
    </article>
  );
}

export default PlaceCard;
