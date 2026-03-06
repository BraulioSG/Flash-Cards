import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import UserContext from './context/UserContext'
import './App.scss'

import Home from './views/home/Home'
import Subject from './views/subject/Subject'
import Login from './views/login/Login'
import Signup from './views/signup/Signup'
import NotFound from './views/not-found/NotFound'
import Practice from './views/practice/Practice'

function App() {
  const [user, setUser] = useState(null);
  return (
    <>
      <UserContext.Provider value={[user, setUser]}>
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/subject/:subjectId" element={<Subject />} />
            <Route path="/subject/:subjectId/practice" element={<Practice />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </UserContext.Provider>
    </>
  )
}

export default App
