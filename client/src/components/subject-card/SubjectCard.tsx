import { useNavigate } from 'react-router-dom';
import './SubjectCard.scss';

interface SubjectCardProps {
  title: string;
  description: string;
  cardsCount: number;
  subjectId: string;
}

export default function SubjectCard({ title, description, cardsCount, subjectId }: SubjectCardProps) {
  const navigate = useNavigate();
  return (
    <div className="subject-card">
      <div className="card-header">
        <h3>{title}</h3>
        <button className="more-options">
          <span className="material-icons">more_vert</span>
        </button>
      </div>
      <p className="description">{description}</p>
      <div className="card-footer">
        <div className="stat">
          <span className="material-icons">style</span>
          <span>{cardsCount} cards</span>
        </div>
      </div>
      <button className="study-btn" onClick={() => navigate(`/subject/${subjectId}`)}>Study Now</button>
    </div>
  );
}
