import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Nav = () => {
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const handleSearch = (event) => {
        event.preventDefault();
        const searchTerm = query.trim();

        if (searchTerm) {
            navigate(`/${encodeURIComponent(searchTerm)}`);
        }
    };

    return(
        <>
        <nav className="nav">
            <div className="logo">
                <img alt="" className="logo__img" src="/assets/fes-logo-CA3sE636.png"/>
                <div className="logo__title"><span>Simplified</span> Flix</div>
            </div>
            <form className="search-form" id="searchForm" name="searchForm" onSubmit={handleSearch}>
                <div className="search-form__group">
                    <input
                        aria-label="Search movies"
                        className="search-form__input"
                        id="searchInput"
                        name="searchInput"
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search movies..."
                        required
                        type="text"
                        value={query}
                    />
                    <button className="search-form__button" type="submit" aria-label="Search">
                        <svg className="search-form__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="7"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </button>
                </div>
            </form>
        </nav>
        </>
    )
}

export default Nav;