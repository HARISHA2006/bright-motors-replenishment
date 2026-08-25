import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;


/*
|--------------------------------------------------------------------------
| Middleware
|--------------------------------------------------------------------------
*/

app.use(cors());

app.use(express.json());


/*
|--------------------------------------------------------------------------
| OpenAI Client
|--------------------------------------------------------------------------
*/

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  : null;


/*
|--------------------------------------------------------------------------
| Sample Inventory Data
|--------------------------------------------------------------------------
|
| sku         = Unique product identifier
| description = Product description
| rop         = Reorder Point
| qty         = Current stock quantity
|
*/

const inventory = [
  {
    sku: "PAD-X200",
    description: "Brake Pad 200mm",
    rop: 500,
    qty: 380
  },

  {
    sku: "PAD-X250",
    description: "Brake Pad 250mm",
    rop: 400,
    qty: 420
  },

  {
    sku: "PAD-X300",
    description: "Brake Pad 300mm",
    rop: 600,
    qty: 450
  },

  {
    sku: "PAD-X350",
    description: "Brake Pad 350mm",
    rop: 700,
    qty: 720
  },

  {
    sku: "PAD-X400",
    description: "Brake Pad 400mm",
    rop: 800,
    qty: 550
  },

  {
    sku: "PAD-X450",
    description: "Brake Pad 450mm",
    rop: 900,
    qty: 650
  }
];


/*
|--------------------------------------------------------------------------
| Health Check
|--------------------------------------------------------------------------
*/

app.get("/", (req, res) => {

  res.json({
    message:
      "Bright Motors Automated Replenishment API is running."
  });

});


/*
|--------------------------------------------------------------------------
| GET INVENTORY
|--------------------------------------------------------------------------
|
| URL:
| GET http://localhost:5000/api/inventory
|
*/

app.get("/api/inventory", (req, res) => {

  try {

    const result = inventory.map((item) => {

      /*
       * Check whether stock is below ROP
       */

      const lowStock =
        item.qty < item.rop;


      /*
       * Reorder formula:
       *
       * Reorder Qty =
       * (ROP × 1.2) - Current Qty
       */

      const reorderQty = lowStock
        ? Math.ceil(
            (item.rop * 1.2) -
            item.qty
          )
        : 0;


      return {
        ...item,
        lowStock,
        reorderQty
      };

    });


    res.status(200).json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message:
        "Unable to fetch inventory."
    });

  }

});


/*
|--------------------------------------------------------------------------
| AI RECOMMENDATION
|--------------------------------------------------------------------------
|
| URL:
| POST /api/inventory/ai-recommendation
|
*/

app.post(
  "/api/inventory/ai-recommendation",
  async (req, res) => {

    try {

      const {
        sku,
        description,
        rop,
        qty,
        reorderQty
      } = req.body;


      /*
       * Validate input
       */

      if (
        !sku ||
        !description ||
        rop === undefined ||
        qty === undefined ||
        reorderQty === undefined
      ) {

        return res.status(400).json({
          message:
            "Incomplete inventory information."
        });

      }


      /*
       * If OpenAI API key is not configured,
       * return a fallback recommendation.
       */

      if (!openai) {

        return res.json({

          recommendation:
            `Order ${reorderQty} pads of ${sku} to restore the safety stock level.`

        });

      }


      /*
       * Prompt
       */

      const prompt = `
You are an inventory assistant for Bright Motors.

SKU: ${sku}
Description: ${description}
Reorder Point: ${rop}
Current Quantity: ${qty}
Calculated Reorder Quantity: ${reorderQty}

Give ONE short recommendation to the storekeeper.

Rules:
- Mention exactly ${reorderQty} units.
- Do not change the calculated quantity.
- Do not invent information.
- Maximum 20 words.
- Use simple business language.
`;


      /*
       * OpenAI Responses API
       */

      const response =
        await openai.responses.create({

          model: "gpt-5.6-luna",

          instructions:
            "You are a concise inventory replenishment assistant.",

          input: prompt,

          max_output_tokens: 50

        });


      const recommendation =
        response.output_text?.trim();


      res.json({

        recommendation:
          recommendation ||
          `Order ${reorderQty} units of ${sku} to maintain safety stock.`

      });


    } catch (error) {

      console.error(
        "AI Error:",
        error
      );


      /*
       * Fallback if AI service fails
       */

      const {
        sku,
        reorderQty
      } = req.body;


      res.json({

        recommendation:
          `Order ${reorderQty} units of ${sku} to maintain the required safety stock.`

      });

    }

  }
);


/*
|--------------------------------------------------------------------------
| MOCK REORDER
|--------------------------------------------------------------------------
|
| No actual SAP/procurement transaction.
|
*/

app.post(
  "/api/inventory/reorder",
  (req, res) => {

    try {

      const {
        sku,
        quantity
      } = req.body;


      if (
        !sku ||
        !quantity ||
        quantity <= 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Valid SKU and reorder quantity are required."

        });

      }


      /*
       * Simulate procurement action
       */

      console.log(
        `[MOCK REORDER] ${quantity} units of ${sku}`
      );


      res.json({

        success: true,

        message:
          `Mock reorder placed for ${quantity} units of ${sku}.`

      });


    } catch (error) {

      console.error(error);

      res.status(500).json({

        success: false,

        message:
          "Unable to place reorder."

      });

    }

  }
);


/*
|--------------------------------------------------------------------------
| Start Server
|--------------------------------------------------------------------------
*/

app.listen(
  PORT,
  () => {

    console.log(
      `Bright Motors backend running at http://localhost:${PORT}`
    );

  }
);