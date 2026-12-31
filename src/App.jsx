import { useEffect, useState } from "react";

import "./App.css";
import Card from "./components/Card";
import Footer from "./components/Footer";
import Header from "./components/Header";

function App() {
  const [animes, setAnimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnime() {
      try {
        const response = await fetch("https://graphql.anilist.co", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            query: `
              query {
                Page(perPage: 50) {
                  media(type: ANIME, sort: POPULARITY_DESC) {
                    id
                    title {
                      romaji
                      english
                    }
                    coverImage {
                      extraLarge
                    }
                    format
                    episodes
                    averageScore
                  }
                }
              }
            `,
          }),
        });

        if (!response.ok) {
          throw new Error(`Anime API request failed (${response.status})`);
        }

        const payload = await response.json();

        if (payload.errors?.length) {
          throw new Error(payload.errors[0].message || "Anime API returned an error");
        }

        if (!Array.isArray(payload.data?.Page?.media)) {
          throw new Error("Anime API returned an invalid response");
        }

        const catalog = payload.data.Page.media
          .filter(
            (anime) =>
              anime &&
              Number.isInteger(anime.id) &&
              anime.title &&
              anime.coverImage?.extraLarge
          )
          .map((anime) => ({
            id: anime.id,
            name: anime.title.english || anime.title.romaji || "Untitled",
            image: { original: anime.coverImage.extraLarge },
            kind: anime.format?.toLowerCase() || "unknown",
            episodes: anime.episodes,
            episodes_aired: anime.episodes,
            score: anime.averageScore ?? "N/A",
          }));

        if (payload.data.Page.media.length > 0 && catalog.length === 0) {
          throw new Error("Anime API returned records without usable catalog fields");
        }

        setAnimes(catalog);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load the anime catalog"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAnime();
  }, []);

  return (
    <main className="max-w-7xl mx-auto bg-[#0F1117]">
      <Header />
      <div className="sm:p-16 py-16 px-8 flex flex-col gap-10">
        <h2 className="text-3xl text-white font-bold">Explore Anime</h2>
        {loading && (
          <p className="text-white" role="status">
            Loading anime catalog...
          </p>
        )}
        {error && (
          <p className="text-[#FFAD49] font-bold" role="alert">
            Unable to load the anime catalog: {error}
          </p>
        )}
        <section className="grid lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-10">
          {animes.map((anime) => (
            <Card key={anime.id} anime={anime} />
          ))}
        </section>
      </div>
      <Footer />
    </main>
  );
}

export default App;
