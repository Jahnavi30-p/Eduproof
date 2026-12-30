const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const SERP_API_KEY = process.env.SERP_API_KEY;

app.get("/serp/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        error: "Missing search query"
      });
    }

    if (!SERP_API_KEY) {
      return res.status(500).json({
        error: "SERP API key not configured"
      });
    }

    console.log("🔍 SERP Search:", q);

    const url =
      "https://serpapi.com/search.json" +
      "?engine=google" +
      "&q=" +
      encodeURIComponent(q) +
      "&api_key=" +
      SERP_API_KEY +
      "&num=5";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `SERP API returned ${response.status}`
      );
    }

    const data = await response.json();

    const results =
      (data.organic_results || [])
        .slice(0, 5)
        .map((result) => ({
          title:
            result.title || "Unknown Source",

          link:
            result.link || "",

          displayLink:
            result.displayed_link ||
            result.link ||
            "",

          snippet:
            result.snippet || ""
        }));

    console.log(
      "✅ SERP Results:",
      results.length
    );

      res.json({
    organic_results: results
  });

} catch (error) {

  console.error(
    "❌ SERP API error:",
    error
  );

  res.status(500).json({
    error: "Source search failed",
    details: error.message
  });

}

});   // closes /serp/search

// =========================
// START SERVER
// =========================

app.listen(5000, () => {
  console.log(
    "✅ Backend server running on http://localhost:5000"
  );
});