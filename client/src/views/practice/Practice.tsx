import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import "./Practice.scss";
import UserContext from "../../context/UserContext";
import useAuth from "../../hooks/useAuth";
import { API_URL } from "../../connection";
import type { Item, Subject } from "../../types/flashcards-types";

export default function Practice() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [user] = useContext(UserContext);
  useAuth();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [completedCards, setCompletedCards] = useState<Record<string, boolean>>({});
  const [similarityScores, setSimilarityScores] = useState<Record<string, number>>({});
  const [checking, setChecking] = useState<boolean>(false);

  useEffect(() => {
    if (!user || !subjectId) return;

    const fetchData = async () => {
      try {
        const [subjectRes, itemsRes] = await Promise.all([
          axios.get(`${API_URL}/subject/${subjectId}`, { withCredentials: true }),
          axios.get(`${API_URL}/subject/${subjectId}/items`, { withCredentials: true })
        ]);
        setSubject(subjectRes.data.subject);
        setItems(itemsRes.data.items);
        setLoading(false);
      } catch (error) {
        console.log(error);
        setLoading(false);
      }
    };
    fetchData();
  }, [user, subjectId]);

  if (loading) {
    return <div className="practice-loading">Loading...</div>;
  }

  if (!items || items.length === 0) {
    return (
      <div className="practice-empty">
        <h2>No items to practice!</h2>
        <button onClick={() => navigate(`/subject/${subjectId}`)}>Go back</button>
      </div>
    );
  }

  const currentItem = items[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleAnswerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserAnswers(prev => ({ ...prev, [currentItem.id]: e.target.value }));
  };

  const handleMarkDone = async () => {
    const answer = userAnswers[currentItem.id] || "";
    if (answer.trim() === "") return;

    setChecking(true);
    try {
      const response = await axios.post(`${API_URL}/subject/${subjectId}/items/${currentItem.id}/check`, {
        answer
      }, {
        withCredentials: true
      });
      setSimilarityScores(prev => ({ ...prev, [currentItem.id]: response.data.score }));
    } catch (error) {
      console.log(error);
    } finally {
      setChecking(false);
      setCompletedCards(prev => ({ ...prev, [currentItem.id]: true }));
      setIsFlipped(true); // Flip to show the real answer
    }
  };

  return (
    <div id="practice-page-layout">
      <aside className="practice-sidebar">
        <button className="back-btn" onClick={() => navigate(`/subject/${subjectId}`)}>
          &larr; Back to Subject
        </button>
        <div className="sidebar-header">
          <h3>Cards</h3>
        </div>
        <ul className="card-list">
          {items.map((item, idx) => (
            <li
              key={item.id}
              className={`card-list-item ${idx === currentIndex ? "active" : ""} ${completedCards[item.id] ? "completed" : "pending"}`}
              onClick={() => {
                setCurrentIndex(idx);
                setIsFlipped(false);
              }}
            >
              <span className="status-icon">{completedCards[item.id] ? "✅" : "⏳"}</span>
              <span className="card-question-preview">{item.question}</span>
            </li>
          ))}
        </ul>
      </aside>

      <section className="practice-main">
        <div className="practice-header">
          <h2>Practice: {subject?.title}</h2>
          <span className="progress">
            {currentIndex + 1} / {items.length}
          </span>
        </div>

        <div className="practice-card-container">
          <div className={`practice-card ${isFlipped ? "flipped" : ""}`} onClick={() => setIsFlipped(!isFlipped)}>
            <div className="front-side">
              <h3>Question</h3>
              <p>{currentItem.question}</p>
              <div className="hint-text">Click to flip</div>
            </div>
            <div className="back-side">
              <h3>Answer</h3>
              <p>{currentItem.answer}</p>
            </div>
          </div>
        </div>

        <div className="practice-answer-container">
          {currentItem.type === "open" && (
            <div className="answer-box">
              <label>Your Answer:</label>
              <textarea
                value={userAnswers[currentItem.id] || ""}
                onChange={handleAnswerChange}
                placeholder="Type your answer here..."
                disabled={completedCards[currentItem.id]}
              />
              {!completedCards[currentItem.id] ? (
                <button className="check-answer-btn" onClick={handleMarkDone} disabled={checking || !userAnswers[currentItem.id]?.trim()}>
                  {checking ? "Checking..." : "Check Answer"}
                </button>
              ) : (
                <div className="similarity-score" style={{ marginTop: '0.5rem', fontWeight: 600, color: similarityScores[currentItem.id] > 0.8 ? '#10b981' : (similarityScores[currentItem.id] > 0.6 ? '#f59e0b' : '#ef4444') }}>
                  AI Similarity Score: {similarityScores[currentItem.id] !== undefined ? `${(similarityScores[currentItem.id] * 100).toFixed(1)}%` : "N/A"}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="practice-controls">
          <button disabled={currentIndex === 0} onClick={handlePrev}>
            Previous
          </button>
          <button onClick={() => setIsFlipped(!isFlipped)} className="flip-btn">
            Flip
          </button>
          <button disabled={currentIndex === items.length - 1} onClick={handleNext}>
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
