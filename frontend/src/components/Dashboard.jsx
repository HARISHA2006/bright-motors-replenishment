import React from "react";

function Dashboard({ inventory }) {

  const totalSKUs = inventory.length;

  const lowStock = inventory.filter(
    (item) => item.lowStock
  ).length;

  const available = inventory.filter(
    (item) => !item.lowStock
  ).length;

  const totalReorder = inventory.reduce(
    (total, item) =>
      total + item.reorderQty,
    0
  );

  return (
    <section className="dashboard">

      <div className="stat-card blue">
        <span>Total SKUs</span>
        <strong>{totalSKUs}</strong>
      </div>

      <div className="stat-card red">
        <span>Low Stock</span>
        <strong>{lowStock}</strong>
      </div>

      <div className="stat-card green">
        <span>Available</span>
        <strong>{available}</strong>
      </div>

      <div className="stat-card orange">
        <span>Total Reorder Qty</span>
        <strong>{totalReorder}</strong>
      </div>

    </section>
  );
}

export default Dashboard;