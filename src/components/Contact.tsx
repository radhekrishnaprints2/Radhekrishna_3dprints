import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Check } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { sendEmail } from '../utils/email';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert("Please fill in your name, email, and message.");
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await addDoc(collection(db, 'contacts'), {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        createdAt: serverTimestamp()
      });

      // Send email alert via Resend
      const emailHtml = `
        <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #00f0ff; border-bottom: 2px solid #00f0ff; padding-bottom: 10px; margin-top: 0;">New Contact Query</h2>
          <p><strong>Name:</strong> ${name.trim()}</p>
          <p><strong>Email:</strong> ${email.trim()}</p>
          <p><strong>Phone:</strong> ${phone.trim() || 'N/A'}</p>
          <p><strong>Message:</strong></p>
          <blockquote style="background: #f9f9f9; padding: 15px; border-left: 4px solid #00f0ff; margin: 10px 0; border-radius: 0 4px 4px 0;">
            ${message.trim().replace(/\n/g, '<br/>')}
          </blockquote>
          <hr style="border: 0; border-top: 1px solid #eee; margin-top: 20px;" />
          <p style="font-size: 0.8rem; color: #666;">Submitted via Radhe Krishna Prints Contact Form.</p>
        </div>
      `;

      await sendEmail({
        subject: `New Contact Query: ${name.trim()}`,
        html: emailHtml
      });

      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setTimeout(() => {
        setSubmitted(false);
      }, 4000);
    } catch (err: any) {
      console.error("Error saving contact query:", err);
      setErrorMsg("Failed to send message. Please try again later or email us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const socials = [
    { 
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
      ), 
      url: "https://www.instagram.com/_radhekrishna_prints_?igsh=MTB0YWZzaDQyc3J6aQ==", 
      name: "Instagram",
      color: "rgba(225, 48, 108, 0.15)",
      hoverColor: "rgb(225, 48, 108)"
    },
    { 
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"></path>
          <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"></polygon>
        </svg>
      ), 
      url: "https://youtube.com/@radhekrishna_prints?si=8aPUTnTN1TUgf2LH", 
      name: "YouTube",
      color: "rgba(255, 0, 0, 0.15)",
      hoverColor: "rgb(255, 0, 0)"
    },
    { 
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
          <rect x="2" y="9" width="4" height="12"></rect>
          <circle cx="4" cy="4" r="2"></circle>
        </svg>
      ), 
      url: "https://linkedin.com", 
      name: "LinkedIn",
      color: "rgba(0, 119, 181, 0.15)",
      hoverColor: "rgb(0, 119, 181)"
    },
    { 
      icon: <Mail size={22} />, 
      url: "mailto:radhekrishnaprints2@gmail.com", 
      name: "Email",
      color: "rgba(0, 240, 255, 0.1)",
      hoverColor: "var(--accent-cyan)"
    }
  ];

  return (
    <section id="contact" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Glow Spot */}
      <div className="glow-spot-blue animate-pulse-glow" style={{ top: '10%', right: '15%', opacity: 0.2 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>CONNECT</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Get in Touch With Us
        </h2>
        <p>
          Have custom fabrication needs, bulk requests, or technical questions? Write to our Hyderabad office directly.
        </p>
      </div>

      {/* Layout Split */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '3rem',
          alignItems: 'start'
        }}
      >
        {/* Left Side: Contact details & Socials */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card Info Box */}
          <div className="glass-panel" style={{ padding: '2.2rem' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: 'white' }}>Office Details</h3>
            
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: 0, fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <MapPin size={20} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '0.1rem' }} />
                <span>OU Colony, Shaikpet, Hyderabad, Telangana, 500008, India</span>
              </li>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <Phone size={20} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                <a href="tel:9492729809" style={{ color: 'white', fontWeight: 600 }}>+91 9492729809</a>
              </li>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <Mail size={20} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                <a href="mailto:radhekrishnaprints2@gmail.com" style={{ color: 'white' }}>
                  radhekrishnaprints2@gmail.com
                </a>
              </li>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <Clock size={20} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '0.1rem' }} />
                <div>
                  <p style={{ color: 'white', fontWeight: 500 }}>Mon - Sat: 9:30 AM - 8:00 PM</p>
                  <p style={{ fontSize: '0.8rem' }}>Sunday: Closed</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Social Badges Row */}
          <div>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'white', fontFamily: 'var(--font-headings)' }}>Follow Our Builds</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              {socials.map((s, idx) => (
                <a
                  key={idx}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel social-card-badge"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '1rem',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '12px',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <div 
                    style={{
                      padding: '0.5rem',
                      borderRadius: '8px',
                      background: s.color,
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    className="social-icon-badge"
                  >
                    {s.icon}
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }} className="social-label">
                    {s.name}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Message Inbox Form */}
        <div className="glass-panel" style={{ padding: '2.5rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', fontWeight: 700 }}>Write something to us...</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Fill in your query details below. Our technical leads will get back to you shortly.
          </p>

          {submitted ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 0', gap: '1rem', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(16, 185, 129, 0.2)' }}>
                <Check size={32} />
              </div>
              <h4 style={{ fontSize: '1.3rem', color: '#10b981', fontWeight: 600 }}>Message Received!</h4>
              <p style={{ fontSize: '0.88rem' }}>Thank you for writing to us. We will respond to your email shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>YOUR FULL NAME</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1.1rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-light)',
                    color: 'white',
                    fontSize: '0.9rem',
                    transition: 'var(--transition-fast)'
                  }}
                  className="contact-input"
                  placeholder="Enter your name"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.85rem 1.1rem',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-light)',
                      color: 'white',
                      fontSize: '0.9rem',
                      transition: 'var(--transition-fast)'
                    }}
                    className="contact-input"
                    placeholder="name@example.com"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>CONTACT NUMBER (OPTIONAL)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.85rem 1.1rem',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-light)',
                      color: 'white',
                      fontSize: '0.9rem',
                      transition: 'var(--transition-fast)'
                    }}
                    className="contact-input"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>YOUR MESSAGE</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1.1rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-light)',
                    color: 'white',
                    fontSize: '0.9rem',
                    resize: 'vertical',
                    transition: 'var(--transition-fast)'
                  }}
                  className="contact-input"
                  placeholder="Describe your 3D printing requirements..."
                />
              </div>

              {errorMsg && (
                <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '0.5rem', textAlign: 'center' }}>
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-glow"
                style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem', marginTop: '0.5rem', opacity: isSubmitting ? 0.7 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
                <Send size={16} />
              </button>
            </form>
          )}
        </div>
      </div>

      <style>{`
        .contact-input:focus {
          border-color: var(--accent-cyan);
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.15);
          background-color: rgba(255, 255, 255, 0.05);
        }
        .social-card-badge:hover {
          border-color: var(--accent-cyan) !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 240, 255, 0.06);
        }
        .social-card-badge:hover .social-icon-badge {
          background-color: var(--accent-cyan) !important;
          color: black !important;
          transition: var(--transition-smooth);
        }
        .social-card-badge:hover .social-label {
          color: white !important;
        }
      `}</style>
    </section>
  );
};
