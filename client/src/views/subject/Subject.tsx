import { useParams, useNavigate, Link } from "react-router-dom";
import "./Subject.scss";
import { useContext, useEffect, useState, useRef } from "react";
import UserContext from "../../context/UserContext";
import useAuth from "../../hooks/useAuth";
import axios from "axios";
import { API_URL } from "../../connection";
import type { Subject, Item } from "../../types/flashcards-types";
import NewItemModal from "../../components/new-item-modal/NewItemModal";

import { FaChevronRight, FaCaretRight, FaPlus, FaUpload } from "react-icons/fa6";
import { TbClockPlus } from "react-icons/tb";
import { GoStack } from "react-icons/go";
import DragDropInput from "../../components/drag-drop-input/DragDropInput";


export default function Subject() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [user, _user] = useContext(UserContext);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [showNewItemModal, setShowNewItemModal] = useState<boolean>(false);
  const [itemToEdit, setItemToEdit] = useState<Item | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  useAuth();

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

        console.log(itemsRes)
      } catch (error) {
        console.log(error);
      }
    };

    fetchData();
  }, [user, subjectId]);

  const deleteItem = (item: Item) => {
    axios.delete(`${API_URL}/subject/${subjectId}/items/${item.id}`, {
      withCredentials: true
    }).then((response) => {
      setItems(response.data.items);
    }).catch((error) => {
      console.log(error);
    });
  }

  const handleModalSubmit = (item: Partial<Item>) => {
    if (itemToEdit) {
      axios.put(`${API_URL}/subject/${subjectId}/items/${itemToEdit.id}`, {
        question: item.question,
        answer: item.answer,
        type: item.type,
      }, {
        withCredentials: true
      }).then((response) => {
        setItems(response.data.items);
        closeModal();
      }).catch((error) => {
        console.log(error);
      });
    } else {
      axios.post(`${API_URL}/subject/${subjectId}/items`, {
        question: item.question,
        answer: item.answer,
        type: item.type,
      }, {
        withCredentials: true
      }).then((response) => {
        setItems(response.data.items);
        closeModal();
      }).catch((error) => {
        console.log(error);
      });
    }
  }

  const closeModal = () => {
    setShowNewItemModal(false);
    setItemToEdit(null);
  }

  const openNewModal = () => {
    setItemToEdit(null);
    setShowNewItemModal(true);
  }

  const openEditModal = (item: Item) => {
    setItemToEdit(item);
    setShowNewItemModal(true);
  }

  const changeTimer = useRef<number | undefined>(undefined);

  const changeSubjectTitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!subject) {
      return;
    }
    setSubject((prev) => { return ({ ...prev, title: e.target.value } as Subject) });
    if (changeTimer.current) {
      clearTimeout(changeTimer.current);
    }

    changeTimer.current = setTimeout(() => {
      axios.put(`${API_URL}/subject/${subjectId}`, {
        title: e.target.value
      }, {
        withCredentials: true
      }).then((response) => {
        console.log(response.data);
      }).catch((error) => {
        console.log(error);
      });
    }, 1000);
  }

  const changeSubjectDescription = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!subject) {
      return;
    }
    setSubject((prev) => { return ({ ...prev, description: e.target.value } as Subject) });
    if (changeTimer.current) {
      clearTimeout(changeTimer.current);
    }

    changeTimer.current = setTimeout(() => {
      axios.put(`${API_URL}/subject/${subjectId}`, {
        description: e.target.value
      }, {
        withCredentials: true
      }).then((response) => {
        console.log(response.data);
      }).catch((error) => {
        console.log(error);
      });
    }, 1000);
  }

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<boolean>(false);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  }

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      const response = await axios.post(`${API_URL}/subject/${subjectId}/upload`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (response.data.items) {
        setItems(response.data.items);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setUploading(false);
      // Reset the file input so the same file can be re-uploaded if needed
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <>
      <section id="subject-page">
        <div className="bread-crumb">
          <Link to="/">Subjects</Link> <FaChevronRight />
          <span>{subject?.title ?? ""}</span>
        </div>

        <header className="subject-header">
          <div className="left-side">
            <input role="heading" aria-level={1} className="subject-title" type="text" value={subject?.title ?? ""} onChange={changeSubjectTitle} />
            <input role="textbox" aria-multiline={true} className="subject-description" type="text" value={subject?.description ?? ""} onChange={changeSubjectDescription} />
            <div className="subject-info">
              <span><GoStack />  {items ? items.length : 0} cards</span>
            </div>
          </div>
          <div className="right-side">
            <button className={`${items.length === 0 ? "tertiary" : "primary glowing"}`} onClick={() => navigate(`/subject/${subjectId}/practice`)} disabled={items.length === 0}><FaCaretRight />Start Practice</button>
            <button className="tertiary" disabled={items.length === 0}><TbClockPlus />Start Practice</button>

          </div>
        </header>
        <section className="subject-content">
          <header>
            <div className="tabs">
              <button className="active">All Cards</button>
            </div>

            <div className="add-btns">
              <input type="file" ref={fileInputRef} onChange={(e) => handleFileSelect(e.target.files)} accept=".pdf,.txt,.docx" />
              <button className="open-file-btn tertiary" onClick={openFilePicker} disabled={uploading} title="Upload file to generate cards">
                <FaUpload /> {uploading ? "Generating..." : "Upload"}
              </button>
              <button className={`${items.length === 0 ? "primary glowing" : "secondary"}`} onClick={openNewModal} disabled={uploading}>
                <FaPlus />Add Card
              </button>
            </div>

          </header>
          <hr />
          {items.length === 0 ? (
            <div className="empty-subject">Create a card or upload a file to get started</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Content</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(items).map((item: Item) => (
                  <tr key={item.id} onClick={() => openEditModal(item)} style={{ cursor: "pointer" }}>
                    <td>
                      <p><strong>Q: </strong> {item.question}</p>
                      <p><strong>A: </strong>{item.answer}</p>
                    </td>
                    <td>{item.type}</td>
                    <td className="item-action-buttons">
                      <button className="danger" onClick={(e) => { e.stopPropagation(); deleteItem(item); }}>delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}
        </section>
      </section>
      {showNewItemModal && subjectId && <NewItemModal onClose={closeModal} onSubmit={handleModalSubmit} itemToEdit={itemToEdit ?? undefined} />}
    </>
  );
}