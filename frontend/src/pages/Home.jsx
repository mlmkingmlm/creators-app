import { useState } from "react";
import Navbar from "../components/Navbar";
import "../../public/styles/Home.css"
import Login from "../components/Login.jsx";
import Modal from "../components/Modal.jsx";
import ProfileCompletion from "../components/ProfileCompletion.jsx";
import { useNavigate } from "react-router-dom";

function Home() {
  const [showLogin, setShowLogin] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const navigate = useNavigate()

  const handleAuthSuccess = () => {
    setShowProfile(true);
  };
  const handleProfileContinue = (data) => {
    console.log("Profile Data:", data);

    navigate("/website-setup");
  };
  return (
    <div className="landing-page">

      <Navbar onSignIn={() => {
        setShowModal(true);
        setShowProfile(false);
      }} />

      <main className="container-fluid hero-section">
        <div className="row justify-content-center">
          <div className="col-12 text-center">

            <p className="eyebrow fw-400">
              PLACEHOLDER EYEBROW TEXT
            </p>

            <h1 className="hero-title">
              Lo-Fi Dummy Headline Goes
              <br />
              Here
            </h1>

            <p className="hero-description mx-auto fw-400">
              Placeholder supporting copy for the dummy landing page.
              This text stands in for real messaging until content is finalized.
            </p>

            <div className="d-flex justify-content-center gap-2 mt-3">
              <a href="/register" className="btn primary-btn fw-400">
                Get Started
              </a>

              <a href="#learn-more" className="btn learn-btn fw-400">
                Learn More
              </a>
            </div>

            <div className="hero-image mx-auto">
              <span>IMAGE PLACEHOLDER</span>
            </div>

          </div>
        </div>
        {showModal && (
          <Modal onClose={() => {
            setShowModal(false);
            setShowProfile(false);
          }}>

            {!showProfile ? (
              <Login
                onAuthSuccess={handleAuthSuccess}
              />
            ) : (
              <ProfileCompletion
                onContinue={handleProfileContinue}
              />
            )}

          </Modal>
        )}
      </main>

    </div>
  );
}

export default Home;
