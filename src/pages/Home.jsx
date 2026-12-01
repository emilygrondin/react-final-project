import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";


const MoviePoster = ({ poster }) => {
    const [hasFailed, setHasFailed] = useState(false);

    if (!poster || poster === "N/A" || hasFailed) {
        return <div className="movie-card__poster-placeholder">Image unavailable</div>;
    }

    return <img alt="" className="movie-card__img" src={poster} onError={() => setHasFailed(true)} />;
};

const Home = () => {

    const { input = "Avengers" } = useParams();
    const location = useLocation();
    const [movies, setMovies] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [sortBy, setSortBy] = useState("default");

    useEffect(() => {
        let isCurrentRequest = true;

        async function getMovies() {
            setIsLoading(true);
            setError("");

            try {
                const { data } = await axios.get("https://www.omdbapi.com/", {
                    params: { s: input, apikey: "ffcac64e" },
                });

                if (!isCurrentRequest) {
                    return;
                }

                if (data.Response === "False") {
                    setMovies([]);
                    setError(data.Error || "No movies found.");
                    return;
                }

                setMovies(data.Search || []);
            } catch (requestError) {
                if (isCurrentRequest) {
                    console.error("Unable to search movies.", requestError);
                    setMovies([]);
                    setError("Unable to load movies. Please try again.");
                }
            } finally {
                if (isCurrentRequest) {
                    setIsLoading(false);
                }
            }
        }

        getMovies();

        return () => {
            isCurrentRequest = false;
        };
    }, [input]);


    if (isLoading) {
        return (
            <div aria-busy="true" aria-label="Loading movies" role="status">
                {Array.from({ length: 10 }, (_, index) => (
                    <div className="movie-card movie-card--skeleton" key={index}>
                        <div className="movie-card__img--skeleton"></div>
                        <div className="movie-card__title--skeleton"></div>
                        <div className="movie-card__year--skeleton"></div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return <h1>{error}</h1>;
    }

    const sortedMovies = [...movies];
    if (sortBy === "a-z" || sortBy === "z-a") {
        const direction = sortBy === "a-z" ? 1 : -1;
        sortedMovies.sort((a, b) => direction * a.Title.localeCompare(b.Title, undefined, { sensitivity: "base" }));
    } else if (sortBy === "newest" || sortBy === "oldest") {
        const direction = sortBy === "newest" ? 1 : -1;
        sortedMovies.sort((a, b) => {
            const yearA = Number.parseInt(a.Year, 10);
            const yearB = Number.parseInt(b.Year, 10);
            if (!Number.isFinite(yearA) || !Number.isFinite(yearB)) {
                return Number.isFinite(yearB) - Number.isFinite(yearA);
            }
            return direction * (yearB - yearA);
        });
    }

    return(
        <>
        <div className="controls">
            <div className="controls__sorting">
                <label htmlFor="sortSelect">Sort:</label>
                <select className="controls__select" id="sortSelect" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                    <option value="default">Default</option>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="a-z">A-Z</option>
                    <option value="z-a">Z-A</option>
                </select>
            </div>
        </div>
        <div>
            {sortedMovies.map((movie) => (
                <div className="movie-card" key={movie.imdbID}>
                    <Link to={`/movie/${encodeURIComponent(movie.imdbID)}`} state={{ from: location.pathname + location.search + location.hash }}>
                        <MoviePoster poster={movie.Poster} />
                        <h2 className="movie-card__title">{movie.Title}</h2>
                        <p className="movie-card__year">{movie.Year}</p>
                    </Link>
                </div>
            ))}
        </div>
        </>
        )
    }

export default Home;