import './NewItemModal.scss';
import { useState } from 'react';
import type { Item } from '../../types/flashcards-types';

interface NewItemModalProps {
  onClose: () => void;
  onSubmit: (item: Partial<Item>) => void;
  itemToEdit?: Item;
}

export default function NewItemModal(props: NewItemModalProps) {
  const { onClose, onSubmit, itemToEdit } = props;
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [question, setQuestion] = useState(itemToEdit?.question || "");
  const [answer, setAnswer] = useState(itemToEdit?.answer || "");
  const [itemType, setItemType] = useState(itemToEdit?.type || "open");

  return (
    <div className="new-item-modal">
      <h4>{isFlipped ? 'Back' : 'Front'}</h4>
      <div className={`new-item-card ${isFlipped ? 'flipped' : ''}`}>
        <div className="front-side">
          <input id='item-question' type="text" placeholder="Question" onChange={(e) => setQuestion(e.target.value)} value={question} />
          <button onClick={() => setIsFlipped(true)} className='flip-btn'>Flip</button>
        </div>
        <div className="back-side">
          <div className="back-side-content">
            <div className="form-group">
              <label htmlFor="item-type">Card Type</label>
              <select name="item-type" id="item-type" onChange={(e) => setItemType(e.target.value)} value={itemType}>
                <option value="open">Open</option>
                <option value="multiple">Multiple</option>
                <option value="fill">Fill in the blank</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="item-answer">Answer</label>
              <textarea id="item-answer" placeholder="Your Answer goes here" onChange={(e) => setAnswer(e.target.value)} value={answer} />
            </div>
          </div>
          <button onClick={() => setIsFlipped(false)} className='flip-btn'>Flip</button>
        </div>
      </div>
      <div className="new-item-modal-action-btns">
        <button className='danger' onClick={() => onClose()}>Discard</button>
        <button className='primary' onClick={() => onSubmit({ ...(itemToEdit || {}), question, answer, type: itemType })}>{itemToEdit ? 'Save Changes' : 'Create'}</button>
      </div>
    </div>
  );
}