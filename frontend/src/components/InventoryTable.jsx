import React, { useState } from "react";

function InventoryTable({
  inventory,
  onAIRecommendation,
  onReorder
}) {

  const [search, setSearch] = useState("");

  const filteredInventory =
    inventory.filter((item) => {

      const searchText =
        search.toLowerCase();

      return (
        item.sku
          .toLowerCase()
          .includes(searchText) ||
        item.description
          .toLowerCase()
          .includes(searchText)
      );
    });

  return (
    <section className="inventory-section">

      <div className="section-header">

        <div>

          <h2>
            Brake Pad Inventory
          </h2>

          <p>
            Monitor stock levels against
            reorder points.
          </p>

        </div>

        <input
          type="text"
          placeholder="Search SKU or description..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

      </div>


      <div className="table-container">

        <table>

          <thead>

            <tr>
              <th>SKU</th>
              <th>Description</th>
              <th>ROP</th>
              <th>Current Qty</th>
              <th>Status</th>
              <th>Reorder Qty</th>
              <th>Action</th>
            </tr>

          </thead>


          <tbody>

            {filteredInventory.map(
              (item) => (

                <tr
                  key={item.sku}
                  className={
                    item.lowStock
                      ? "low-stock"
                      : ""
                  }
                >

                  <td>
                    <strong>
                      {item.sku}
                    </strong>
                  </td>

                  <td>
                    {item.description}
                  </td>

                  <td>
                    {item.rop}
                  </td>

                  <td>
                    <strong>
                      {item.qty}
                    </strong>
                  </td>

                  <td>

                    {item.lowStock ? (

                      <span className="status low">
                        LOW STOCK
                      </span>

                    ) : (

                      <span className="status available">
                        AVAILABLE
                      </span>

                    )}

                  </td>

                  <td>

                    {item.lowStock
                      ? item.reorderQty
                      : "—"}

                  </td>

                  <td>

                    {item.lowStock && (

                      <div className="actions">

                        <button
                          className="ai-button"
                          onClick={() =>
                            onAIRecommendation(item)
                          }
                        >
                          ✨ AI Tip
                        </button>

                        <button
                          className="reorder-button"
                          onClick={() =>
                            onReorder(item)
                          }
                        >
                          Reorder
                        </button>

                      </div>

                    )}

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>


      {filteredInventory.length === 0 && (

        <p className="no-results">
          No matching inventory found.
        </p>

      )}

    </section>
  );
}

export default InventoryTable;