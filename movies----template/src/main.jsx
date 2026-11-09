import React from "react";
import { createRoot } from "react-dom/client";
import { useState } from "react";

function StarRating({ rating, onRate }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div>
      {stars.map((n) => (
        <button
          key={n}
          onClick={() => onRate(n === rating ? 0 : n)}
          style={{
            background: "none",
            border: "none",
            fontSize: "24px",
            cursor: "pointer",
            opacity: n <= rating ? 1 : 0.25,
          }}
        >
          ⭐
        </button>
      ))}
      <span style={{ fontSize: "14px", color: "#666" }}>
        {rating === 0 ? "Not rated" : "⭐".repeat(rating) + " (" + rating + "/5)"}
      </span>
    </div>
  );
}

function MovieCard({ movie, onRate, onReview, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(movie.review);

  function handleSave() {
    onReview(movie.id, draft.trim());
    setEditing(false);
  }

  function handleCancel() {
    setDraft(movie.review);
    setEditing(false);
  }

  return (
    <li
      style={{
        listStyle: "none",
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "16px",
        marginBottom: "12px",
        backgroundColor: "white",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>{movie.title}</h3>
        <button
          onClick={() => onRemove(movie.id)}
          style={{
            backgroundColor: "tomato",
            color: "white",
            border: "none",
            borderRadius: "4px",
            padding: "4px 10px",
            cursor: "pointer",
          }}
        >
          Remove
        </button>
      </div>

      <StarRating rating={movie.rating} onRate={(r) => onRate(movie.id, r)} />

      {editing ? (
        <div style={{ marginTop: "8px" }}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder="Write your review..."
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
          />
          <button onClick={handleSave} style={{ marginRight: "8px" }}>
            Save review
          </button>
          <button onClick={handleCancel}>Cancel</button>
        </div>
      ) : (
        <div style={{ marginTop: "8px" }}>
          {movie.review ? (
            <p style={{ margin: "0 0 8px 0" }}>{movie.review}</p>
          ) : null}
          <button onClick={() => setEditing(true)}>
            {movie.review ? "Edit review" : "Add review"}
          </button>
        </div>
      )}
    </li>
  );
}

function App() {
  const [movies, setMovies] = useState([]);
  const [title, setTitle] = useState("");

  function handleAdd() {
    if (title.trim() === "") return;
    const newMovie = { id: Date.now(), title: title.trim(), rating: 0, review: "" };
    setMovies([newMovie, ...movies]);
    setTitle("");
  }

  function handleRemove(id) {
    setMovies(movies.filter((m) => m.id !== id));
  }

  function handleRate(id, rating) {
    setMovies(movies.map((m) => (m.id === id ? { ...m, rating: rating } : m)));
  }

  function handleReview(id, review) {
    setMovies(movies.map((m) => (m.id === id ? { ...m, review: review } : m)));
  }

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "0 auto",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>🎬 My Movies Watch List</h1>

      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Movie title"
          style={{ flex: 1, padding: "8px" }}
        />
        <button
          onClick={handleAdd}
          style={{
            backgroundColor: "#4f46e5",
            color: "white",
            border: "none",
            borderRadius: "4px",
            padding: "8px 16px",
            cursor: "pointer",
          }}
        >
          Add movie
        </button>
      </div>

      {movies.length === 0 ? (
        <p>No movies yet. Add the first one you watched.</p>
      ) : (
        <ul style={{ padding: 0 }}>
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onRate={handleRate}
              onReview={handleReview}
              onRemove={handleRemove}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

const rootElement = document.getElementById("root");
createRoot(rootElement).render(<App />);