import React, { useState, useEffect } from 'react';
import './index.css';

const API_KEY = "66ae70ca";
const BASE_URL = "https://www.omdbapi.com/";

const requests = [
    { title: "Trending Now", url: `?apikey=${API_KEY}&s=action&type=movie` },
    { title: "Top Rated", url: `?apikey=${API_KEY}&s=batman&type=movie` },
    { title: "Action Thrillers", url: `?apikey=${API_KEY}&s=fast&type=movie` },
    { title: "Sci-Fi & Fantasy", url: `?apikey=${API_KEY}&s=star wars&type=movie` },
    { title: "Comedies", url: `?apikey=${API_KEY}&s=comedy&type=movie` },
    { title: "Animated Adventures", url: `?apikey=${API_KEY}&s=toy story&type=movie` },
];

function Nav() {
    const [show, handleShow] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                handleShow(true);
            } else {
                handleShow(false);
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className={`nav ${show ? "nav_black" : ""}`}>
            <div className="nav_contents">
                <h1 className="nav_logo">KODFLIX</h1>
                <div className="nav_right">
                    <i className="fa-solid fa-search nav_icon"></i>
                    <i className="fa-regular fa-bell nav_icon"></i>
                    <img
                        className="nav_avatar"
                        src="https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png"
                        alt="Avatar"
                    />
                </div>
            </div>
        </div>
    );
}

function Banner() {
    const [movie, setMovie] = useState(null);
    const [movieDetails, setMovieDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const request = await fetch(BASE_URL + `?apikey=${API_KEY}&s=avengers&type=movie`);
                const data = await request.json();
                if (data.Search && data.Search.length > 0) {
                    const movies = data.Search.filter(m => m.Poster !== 'N/A');
                    const randomMovie = movies[Math.floor(Math.random() * movies.length)];
                    setMovie(randomMovie);

                    if (randomMovie && randomMovie.imdbID) {
                        const detailsReq = await fetch(BASE_URL + `?apikey=${API_KEY}&i=${randomMovie.imdbID}&plot=full`);
                        const detailsData = await detailsReq.json();
                        setMovieDetails(detailsData);
                    }
                }
            } catch (err) {
                console.error("Banner error", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    function truncate(string, n) {
        return string?.length > n ? string.substr(0, n - 1) + '...' : string;
    }

    const backgroundStyle = {
        backgroundImage: `url("${movie?.Poster}")`,
    };

    return (
        <header className="banner">
            <div className="banner_bg" style={backgroundStyle} />
            <div className="banner_content_wrapper">
                <div className="banner_contents">
                    <h1 className="banner_title">
                        {movie?.Title || "Loading..."}
                    </h1>
                    <div className="banner_buttons">
                        <button className="banner_button"><i className="fa-solid fa-play"></i> Play</button>
                        <button className="banner_button banner_button_gray"><i className="fa-solid fa-circle-info"></i> More Info</button>
                    </div>
                    <p className="banner_description">
                        {truncate(movieDetails?.Plot || "Fetching data from OMDB...", 250)}
                    </p>
                </div>
                <div className="banner_poster_container">
                    {movie?.Poster && <img src={movie?.Poster} alt="Banner Poster" className="banner_poster_img" />}
                </div>
            </div>
            <div className="banner_fadeBottom" />
        </header>
    );
}

function Row({ title, fetchUrl, isLargeRow = false }) {
    const [movies, setMovies] = useState([]);

    useEffect(() => {
        async function fetchData() {
            try {
                const request = await fetch(BASE_URL + fetchUrl);
                const data = await request.json();
                if (data.Search) {
                    setMovies(data.Search.filter(m => m.Poster !== 'N/A'));
                }
            } catch (err) {
                console.error("Row Error", err);
            }
        }
        fetchData();
    }, [fetchUrl]);

    return (
        <div className="row">
            <h2>{title}</h2>

            <div className="row_posters">
                {movies.map(
                    (m) =>
                        m.Poster && (
                            <img
                                key={m.imdbID}
                                className={`row_poster ${isLargeRow ? "row_posterLarge" : ""}`}
                                src={m.Poster}
                                alt={m.Title}
                            />
                        )
                )}
            </div>
        </div>
    );
}

function App() {
    return (
        <div className="app">
            <Nav />
            <Banner />
            <div className="rows-container">
                {requests.map((request, index) => (
                    <Row
                        key={index}
                        title={request.title}
                        fetchUrl={request.url}
                        isLargeRow={index === 0}
                    />
                ))}
            </div>
            <footer className="footer">
                <p>Kodflix © 2026. Data strictly provided by OMDB API.</p>
            </footer>
        </div>
    );
}

export default App;
