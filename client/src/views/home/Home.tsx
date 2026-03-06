import { useEffect, useState } from "react";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../../context/UserContext";
import SubjectCard from "../../components/subject-card/SubjectCard";
import axios from "axios";
import "./Home.scss";
import type { Subject } from "../../types/flashcards-types";
import { API_URL } from "../../connection";
import useAuth from "../../hooks/useAuth";

export default function Home() {
	const [user, _setUser] = useContext(UserContext);
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const navigate = useNavigate();

	useAuth();

	useEffect(() => {
		if (!user) {
			return;
		}

		axios.get(`${API_URL}/subject`, {
			withCredentials: true
		}).then((response) => {
			setSubjects(response.data.subjects);
		});

	}, [user]);

	const createNewSubject = async () => {
		try {
			const response = await axios.post(`${API_URL}/subject/new`, {}, {
				withCredentials: true
			});
			const { error } = response.data;
			if (error) {
				console.log(error);
			}
			else {
				navigate(`/subject/${response.data.subject.id}`);
			}
		} catch (error) {
			console.log(error);
		}
	}

	return (
		<div className="home-view">
			<div className="top-bar">
				<h1>{user?.username}</h1>
				<button className="add-btn" onClick={() => createNewSubject()}>
					<span className="material-icons">add</span>
					Add New Subject
				</button>
			</div>

			<section className="subjects-gallery">
				{subjects.length === 0 && (
					<p>No subjects found</p>
				)}
				{subjects.map((subject) => (
					<SubjectCard
						key={subject.id}
						title={subject.title}
						description={subject.description}
						cardsCount={10}
						subjectId={subject.id}
					/>
				))}
			</section>
		</div>
	);
}