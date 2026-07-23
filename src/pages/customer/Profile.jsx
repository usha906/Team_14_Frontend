import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./customer.css";
import "./profile.css";

export default function Profile() {
  const { user } = useAuth();
  const [tab, setTab] = useState("info");
  const [addresses, setAddresses] = useState([
    { id: 1, label: "Home", line1: "", city: "", pincode: "" },
  ]);

  return (
    <div>
      <Navbar />
      <div className="container qc-page">
        <h1 className="qc-page-title">Your account</h1>

        <div className="qc-profile-tabs">
          <button className={tab === "info" ? "active" : ""} onClick={() => setTab("info")}>
            Profile
          </button>
          <button className={tab === "address" ? "active" : ""} onClick={() => setTab("address")}>
            Addresses
          </button>
          <button onClick={() => window.location.assign("/orders")}>
            Orders
          </button>
          <button onClick={() => window.location.assign("/wishlist")}>
            Wishlist
          </button>
          <button onClick={() => window.location.assign("/cart")}>
            Cart
          </button>
        </div>

        {tab === "info" ? (
          <div className="card qc-checkout-section" style={{ maxWidth: 480 }}>
            <h2>Personal information</h2>
            <div className="field">
              <label>Full name</label>
              <input defaultValue={user?.fullName || ""} />
            </div>
            <div className="field">
              <label>Email address</label>
              <input defaultValue={user?.email || ""} disabled />
            </div>
            <div className="field">
              <label>Phone number</label>
              <input placeholder="98765 43210" />
            </div>
            <button className="btn btn-primary">Save changes</button>
          </div>
        ) : (
          <div className="qc-address-list">
            {addresses.map((addr, i) => (
              <div className="card qc-checkout-section" key={addr.id}>
                <h2>{addr.label}</h2>
                <div className="qc-field-grid">
                  <div className="field">
                    <label>Address line</label>
                    <input
                      value={addr.line1}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[i].line1 = e.target.value;
                        setAddresses(next);
                      }}
                      placeholder="Flat / House no, Street"
                    />
                  </div>
                  <div className="field">
                    <label>City</label>
                    <input
                      value={addr.city}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[i].city = e.target.value;
                        setAddresses(next);
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>Pincode</label>
                    <input
                      value={addr.pincode}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[i].pincode = e.target.value;
                        setAddresses(next);
                      }}
                      maxLength={6}
                    />
                  </div>
                </div>
                <button
                  className="btn btn-outline"
                  onClick={() => setAddresses((prev) => prev.filter((a) => a.id !== addr.id))}
                >
                  Remove address
                </button>
              </div>
            ))}
            <button
              className="btn btn-primary"
              onClick={() =>
                setAddresses((prev) => [
                  ...prev,
                  { id: Date.now(), label: `Address ${prev.length + 1}`, line1: "", city: "", pincode: "" },
                ])
              }
            >
              + Add new address
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
