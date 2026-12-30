import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        email: email,
        role: role,
        batchId: null, // ← ADDED: faculty will assign this later
        createdAt: new Date()
      });

      alert("Account created successfully!");
      navigate('/login');
    } catch (error) {
      alert("Signup Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <div className="glass" style={{ padding: '50px', width: '100%', maxWidth: '450px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '10px' }}>Create Account</h2>
        <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Join the EduProof network</p>

        <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input
            type="email"
            placeholder="Email Address"
            className="glass-input"
            required
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Create Password"
            className="glass-input"
            required
            onChange={(e) => setPassword(e.target.value)}
          />

          <select
            className="glass-input"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ color: 'white', background: 'transparent' }}
          >
            <option value="student" style={{ background: '#0f172a' }}>Register as Student</option>
            <option value="faculty" style={{ background: '#0f172a' }}>Register as Faculty</option>
          </select>

          <button type="submit" className="glass-btn" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p style={{ marginTop: '20px', fontSize: '13px', color: '#94a3b8' }}>
          Already have an account?{' '}
          <span style={{ color: '#60a5fa', cursor: 'pointer' }} onClick={() => navigate('/login')}>
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
