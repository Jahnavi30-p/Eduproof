import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { auth, db } from "../firebase";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

export default function Navbar() {

  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");

  const navigate = useNavigate();

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {

        setUser(currentUser);

        if (currentUser) {

          try {

            const userDoc = await getDoc(
              doc(db, "users", currentUser.uid)
            );

            if (userDoc.exists()) {

              setRole(
                userDoc.data().role || ""
              );

            }

          } catch (err) {

            console.log(err);

          }

        } else {

          setRole("");

        }

      }
    );

    return () => unsubscribe();

  }, []);

  const handleLogout = async () => {

    try {

      await signOut(auth);

      navigate("/login");

    } catch (err) {

      console.log(err);

    }

  };

  return (

    <nav
      className="glass"
      style={{
        margin: "20px",
        padding: "15px 40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "sticky",
        top: "20px",
        zIndex: 1000,
      }}
    >

      <Link
        to="/"
        style={{
          textDecoration: "none",
        }}
      >
        <h2
          style={{
            color: "#60a5fa",
            margin: 0,
            fontWeight: "800",
          }}
        >
          EDUPROOF
        </h2>
      </Link>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >

        <Link
          to="/badge-verify"
          className="glass-btn"
          style={{
            borderColor: "#a78bfa",
            color: "#a78bfa",
          }}
        >
          🏆 Verify Badge
        </Link>

        {user && (

          <div
            style={{
              color: "white",
              textAlign: "right",
              marginRight: "10px",
            }}
          >

            <div
              style={{
                fontWeight: "600",
              }}
            >
              👤 {user.email}
            </div>

            <div
              style={{
                fontSize: "12px",
                color: "#94a3b8",
                textTransform: "capitalize",
              }}
            >
              {role}
            </div>

          </div>

        )}

        {user ? (

          <button
            onClick={handleLogout}
            className="glass-btn"
            style={{
              borderColor: "#ef4444",
              color: "#ef4444",
            }}
          >
            Logout
          </button>

        ) : (

          <Link
            to="/login"
            className="glass-btn"
          >
            Login
          </Link>

        )}

      </div>

    </nav>

  );

}