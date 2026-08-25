import React, { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import InventoryTable from "./components/InventoryTable";

import "./App.css";

const API_URL =
  `${import.meta.env.VITE_API_URL}/api/inventory`;
function App() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });

    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Fetch inventory from Node.js backend
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch inventory");
        }

        const data = await response.json();

        setInventory(data);
      } catch (error) {
        console.error(error);

        showNotification(
          "Unable to connect to backend. Make sure Node.js server is running.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, []);

  // AI Recommendation
  const handleAIRecommendation = async (item) => {
    showNotification(
      "Generating AI recommendation...",
      "info"
    );

    try {
      const response = await fetch(
        `${API_URL}/ai-recommendation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(item)
        }
      );

      const data = await response.json();

      showNotification(
        `🤖 ${data.recommendation}`,
        "ai"
      );
    } catch (error) {
      console.error(error);

      showNotification(
        "Unable to generate AI recommendation.",
        "error"
      );
    }
  };

  // Mock Reorder
  const handleReorder = async (item) => {
    const confirmed = window.confirm(
      `Place reorder for ${item.reorderQty} units of ${item.sku}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/reorder`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            sku: item.sku,
            quantity: item.reorderQty
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Reorder failed"
        );
      }

      showNotification(
        `✓ ${data.message}`,
        "success"
      );
    } catch (error) {
      console.error(error);

      showNotification(
        error.message || "Unable to place reorder.",
        "error"
      );
    }
  };

  return (
    <div className="app">

      <Navbar />

      <main>

        {/* Hero Section */}
        <section className="hero">

          <div className="hero-tag">
            BJ7 • AUTOMATED REPLENISHMENT
          </div>

          <h2>
            Inventory Control Center
          </h2>

          <p>
            Prevent production stoppages by
            identifying low-stock brake pads,
            calculating replenishment quantities,
            and providing AI-assisted recommendations.
          </p>

        </section>


        {/* Loading */}
        {loading ? (

          <div className="loading">
            Loading inventory...
          </div>

        ) : (

          <>

            {/* Dashboard Cards */}
            <Dashboard
              inventory={inventory}
            />


            {/* Inventory Table */}
            <InventoryTable
              inventory={inventory}
              onAIRecommendation={handleAIRecommendation}
              onReorder={handleReorder}
            />


            {/* Information */}
            <section className="info-section">

              <div className="info-card">

                <h3>
                  Reorder Calculation
                </h3>

                <p>
                  A 20% safety buffer is added
                  to the reorder point.
                </p>

                <div className="formula">
                  Reorder Qty =
                  (ROP × 1.2) − Current Qty
                </div>

              </div>


              <div className="info-card">

                <h3>
                  Data Fields
                </h3>

                <div className="fields">

                  <div>
                    <strong>SKU</strong>
                    <span>
                      Unique brake pad identifier
                    </span>
                  </div>

                  <div>
                    <strong>Description</strong>
                    <span>
                      Brake pad name and size
                    </span>
                  </div>

                  <div>
                    <strong>ROP</strong>
                    <span>
                      Reorder Point threshold
                    </span>
                  </div>

                  <div>
                    <strong>Qty</strong>
                    <span>
                      Current available stock
                    </span>
                  </div>

                </div>

              </div>

            </section>

          </>

        )}

      </main>


      <footer>
        Bright Motors • SAP GSI BJ7
        • Automated Replenishment
      </footer>


      {/* Notification */}
      {notification && (

        <div
          className={`notification ${notification.type}`}
        >
          {notification.message}
        </div>

      )}

    </div>
  );
}

export default App;