import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

const Movie = () => {
    const { imdbID = "tt0848228" } = useParams();
    const location = useLocation();
    const [movie, setMovie] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isCurrentRequest = true;

        async function fetchMovie() {
            setIsLoading(true);
            setError("");

            try {
                const { data } = await axios.get("https://www.omdbapi.com/", {
                    params: { i: imdbID, apikey: "ffcac64e" },
                });

                if (!isCurrentRequest) {
                    return;
                }

                if (data.Response === "False") {
                    setMovie(null);
                    setError(data.Error || "Movie not found.");
                } else {
                    setMovie(data);
                }
            } catch (requestError) {
                if (isCurrentRequest) {
                    console.error("Unable to load movie details.", requestError);
                    setMovie(null);
                    setError("Unable to load movie details. Please try again.");
                }
            } finally {
                if (isCurrentRequest) {
                    setIsLoading(false);
                }
            }
        }

        fetchMovie();

        return () => {
            isCurrentRequest = false;
        };
    }, [imdbID]);

    return (
        <div className="movie-details__container">
            <div className="movie-details__back">
                <Link className="movie-details__back-link" to={location.state?.from || "/"}>← Back</Link>
            </div>
            {isLoading ? (
                <div className="movie-details__content" aria-busy="true" aria-label="Loading movie details" role="status">
                    <div className="movie-details__poster--wrapper">
                        <div className="movie-details__poster--skeleton"></div>
                        <div className="movie-details__info--skeleton">
                            <div className="movie-details__title--skeleton"></div>
                            <div className="movie-details__info-line--skeleton"></div>
                            <div className="movie-details__info-line--skeleton"></div>
                            <div className="movie-details__info-line--skeleton"></div>
                        </div>
                    </div>
                    <div className="movie-details__text--wrapper">
                        {Array.from({ length: 6 }, (_, index) => (
                            <div className="movie-details__detail--skeleton" key={index}>
                                <div className="movie-details__detail-title--skeleton"></div>
                                <div className="movie-details__detail-text--skeleton"></div>
                                <div className="movie-details__detail-text--skeleton"></div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : error ? (
                <h1>{error}</h1>
            ) : movie && (
                <div className="movie-details__content">
                    <div className="movie-details__poster--wrapper">
                        <img alt={movie.Title} className="movie-details__poster" src={movie.Poster} />
                        <div className="movie-details__info">
                            <h1 className="movie-details__title">{movie.Title}</h1>
                            <p className="movie-details__year"><strong>Year:</strong> {movie.Year}</p>
                            <p className="movie-details__rating"><strong>Rating:</strong> {movie.imdbRating}/10</p>
                            <p className="movie-details__released"><strong>Released:</strong> {movie.Released}</p>
                        </div>
                    </div>
                    <div className="movie-details__text--wrapper">
                        <div className="movie-details__detail"><h3>Genre</h3><p>{movie.Genre}</p></div>
                        <div className="movie-details__detail"><h3>Writer</h3><p>{movie.Writer}</p></div>
                        <div className="movie-details__detail"><h3>Actors</h3><p>{movie.Actors}</p></div>
                        <div className="movie-details__detail"><h3>Plot</h3><p>{movie.Plot}</p></div>
                        <div className="movie-details__detail"><h3>Language</h3><p>{movie.Language}</p></div>
                        <div className="movie-details__detail"><h3>Awards</h3><p>{movie.Awards}</p></div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Movie;
