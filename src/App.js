import React, { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Dashboard from "./pages/Dashboard";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Chat from "./pages/Chat";
import Signup from "./components/Signup";
import Login from "./components/Login";
import EditProfile from "./components/EditProfile";

function App() {
  const [modalType, setModalType] = useState(null); // "login" | "signup" | "editProfile" | null
  const [user, setUser] = useState(null); // <-- login user state
  const [currentPage, setCurrentPage] = useState('home'); // "home" | "blog" | "contact" | "about"
  // Load persisted user once on app start
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mc_user");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id && parsed.email) {
          setUser(parsed);
        }
      }
    } catch (_) {}
  }, []);

  // Persist or clear on change
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("mc_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("mc_user");
      }
    } catch (_) {}
  }, [user]);

  const openLogin = () => setModalType("login");
  const openSignup = () => setModalType("signup");
  const openEditProfile = () => setModalType("editProfile");
  const closeModal = () => setModalType(null);

  return (
    <>
      <Navbar 
        openLogin={openLogin} 
        openSignup={openSignup} 
        user={user}
        setUser={setUser}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        openEditProfile={openEditProfile}
      />

      {currentPage === 'blog' ? (
        <Blog user={user} />
      ) : currentPage === 'contact' ? (
        <Contact />
      ) : currentPage === 'about' ? (
        <About />
      ) : currentPage === 'chat' ? (
        <Chat user={user} setCurrentPage={setCurrentPage} />
      ) : user ? (
        <Dashboard user={user} setUser={setUser} openEditProfile={openEditProfile} setCurrentPage={setCurrentPage} />
      ) : (
        <Hero openSignup={openSignup} openLogin={openLogin} />
      )}

      {modalType && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {modalType === "login" && <Login closeModal={closeModal} setUser={setUser} />}
            {modalType === "signup" && <Signup closeModal={closeModal} setUser={setUser} />}
            {modalType === "editProfile" && user && <EditProfile user={user} setUser={setUser} closeModal={closeModal} />}
          </div>
        </div>
      )}

      {/* Modal CSS */}
      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        .modal {
          background: white;
          padding: 2rem;
          border-radius: 8px;
          width: 90%;
          max-width: 500px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        }
      `}</style>
    </>
  );
}

export default App;
