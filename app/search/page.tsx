"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type RecruitmentPost = {
  id: number;
  equipe: string;
  role_recherche: string;
  niveau_minimum: string;
  description: string;
  horaires: string;
  places: number;
};

export default function SearchPage() {
  const [posts, setPosts] = useState<RecruitmentPost[]>([]);
  const [message, setMessage] = useState("Chargement des annonces...");

  useEffect(() => {
    async function loadPosts() {
      try {
        const response = await fetch("/api/recruitment");
        const result = await response.json();

        if (!response.ok) {
          setMessage(
            result.message || "Impossible de charger les annonces."
          );
          return;
        }

        setPosts(result);
        setMessage(
          result.length === 0
            ? "Aucune annonce n'est encore publiée."
            : ""
        );
      } catch {
        setMessage("Impossible de joindre le serveur.");
      }
    }

    loadPosts();
  }, []);

  return (
    <main style={pageStyle}>
      <section style={containerStyle}>
        <p style={eyebrowStyle}>LEAGUE TEAM HUB</p>

        <h1>Rechercher une équipe</h1>

        <p style={mutedStyle}>
          Consulte les annonces et postule à l’équipe qui te correspond.
        </p>

        {message && <p style={mutedStyle}>{message}</p>}

        <div style={listStyle}>
          {posts.map((post) => (
            <article key={post.id} style={cardStyle}>
              <p style={tagStyle}>{post.role_recherche}</p>

              <h2>{post.equipe}</h2>

              <p style={mutedStyle}>
                Niveau minimum : {post.niveau_minimum}
              </p>

              <p>{post.description}</p>

              <p style={mutedStyle}>
                Horaires : {post.horaires}
              </p>

              <p style={mutedStyle}>
                Places disponibles : {post.places}
              </p>

              <Link
                href={`/apply?postId=${post.id}`}
                style={buttonStyle}
              >
                Postuler
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

const pageStyle = {
  minHeight: "100vh",
  padding: "40px 20px",
  background: "#0d0b18",
  color: "white",
  fontFamily: "Arial, sans-serif",
};

const containerStyle = {
  maxWidth: "900px",
  margin: "0 auto",
};

const listStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "20px",
  marginTop: "30px",
};

const cardStyle = {
  padding: "24px",
  borderRadius: "16px",
  background: "#19152b",
  border: "1px solid #40395d",
};

const eyebrowStyle = {
  color: "#a98cff",
  fontWeight: "bold",
  letterSpacing: "2px",
};

const tagStyle = {
  color: "#a98cff",
  fontWeight: "bold",
};

const mutedStyle = {
  color: "#bdb7cf",
  lineHeight: 1.6,
};

const buttonStyle = {
  display: "inline-block",
  marginTop: "14px",
  padding: "12px 18px",
  borderRadius: "8px",
  background: "#8d62f5",
  color: "white",
  textDecoration: "none",
  fontWeight: "bold",
};

