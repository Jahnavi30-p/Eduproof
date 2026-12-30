import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";

import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
const findPossibleSource = async (sentence) => {

  try {

    const cleanSentence = sentence
      .replace(/\s+/g, " ")
      .replace(/\s*-\s*/g, "-")
      .trim();

    // Remove very short / useless searches
    if (cleanSentence.length < 30) {
      return null;
    }

    const query = cleanSentence
      .slice(0, 180);

    console.log(
      "🔍 Searching source:",
      query
    );

    const response = await fetch(
      `http://localhost:5000/serp/search?q=${encodeURIComponent(query)}`
    );

    if (!response.ok) {

      throw new Error(
        `Source search failed: ${response.status}`
      );

    }

    const data = await response.json();

    console.log(
      "SERP RESULT:",
      data
    );

    if (
      data &&
      data.organic_results &&
      data.organic_results.length > 0
    ) {

      const result =
        data.organic_results[0];

      return {

        title:
          result.title ||
          "Unknown Source",

        link:
          result.link ||
          "",

        displayLink:
          result.displayLink ||
          result.displayed_link ||
          result.link ||
          "",

        snippet:
          result.snippet ||
          ""

      };

    }

    return null;

  } catch (error) {

    console.error(
      "❌ Source lookup failed:",
      error
    );

    return null;

  }

};

export const analyzeAssignmentAI = async (
  fileURL,
  fileName
) => {
  try {
    console.log("Scanning file:", fileURL);

    const response = await fetch(fileURL);

    if (!response.ok) {
      throw new Error("File fetch failed");
    }

    const blob = await response.blob();

    let textContent = "";

    const type = fileName
      .split(".")
      .pop()
      .toLowerCase();

    if (type === "txt") {
      textContent = await blob.text();
    }

    else if (type === "docx") {
      const arrayBuffer =
        await blob.arrayBuffer();

      const result =
        await mammoth.extractRawText({
          arrayBuffer,
        });

      textContent = result.value;
    }

    else if (type === "pdf") {

  const arrayBuffer = await blob.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    disableWorker: true,
  }).promise;

  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {

    const page = await pdf.getPage(i);

    const content = await page.getTextContent();

    const pageText = content.items
      .map((item) => item.str)
      .join(" ");

    fullText += pageText + "\n";
  }

  textContent = fullText;
}

    else {
      throw new Error(
        "Unsupported file type"
      );
    }

    if (
      !textContent ||
      textContent.length < 20
    ) {
      throw new Error(
        "No readable text found"
      );
    }

    textContent = textContent
      .split(/\s+/)
      .slice(0, 3000)
      .join(" ");

    const sentences = textContent
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 5);

    const words = textContent
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter(Boolean);

    const lengths = sentences.map(
      (s) => s.split(/\s+/).length
    );

    const avg =
      lengths.length > 0
        ? lengths.reduce(
            (a, b) => a + b,
            0
          ) / lengths.length
        : 0;

    const variance =
      lengths.length > 0
        ? lengths.reduce(
            (sum, l) =>
              sum +
              Math.pow(l - avg, 2),
            0
          ) / lengths.length
        : 0;

    const consistency =
      Math.max(
        0,
        100 - variance
      );

    const consistencyScore =
      Math.min(
        consistency * 0.4,
        40
      );

    const uniqueWords =
      new Set(words);

    const uniquenessRatio =
      words.length > 0
        ? uniqueWords.size /
          words.length
        : 0;

    const uniquenessScore =
      Math.max(
        0,
        (0.6 -
          uniquenessRatio) *
          100
      );

    const uniquenessScaled =
      Math.min(
        uniquenessScore * 0.4,
        30
      );

    const freq = {};

    words.forEach((word) => {
      freq[word] =
        (freq[word] || 0) + 1;
    });

    const repeatedWords =
      Object.values(freq).filter(
        (value) => value > 6
      ).length;

    const repetitionScore =
      Math.min(
        repeatedWords * 2,
        30
      );

    let finalScore =
      consistencyScore +
      uniquenessScaled +
      repetitionScore;

    finalScore = Math.round(
      Math.min(
        finalScore,
        100
      )
    );

    const highlights =
      sentences
        .map((sentence, index) => {
          const length =
            sentence.split(
              /\s+/
            ).length;

          if (length <= 18) {
            return null;
          }

          let sentenceScore =
            20;

          if (length > 25) {
            sentenceScore += 20;
          }

          if (length > 35) {
            sentenceScore += 20;
          }

          sentenceScore +=
            Math.round(
              uniquenessScore *
                0.3
            );

          sentenceScore =
            Math.min(
              sentenceScore,
              100
            );

          return {
            lineNumber:
              index + 1,

            text: sentence,

            aiProbability:
              sentenceScore,

            source: null,
          };
        })
        .filter(Boolean);

    const topHighlights =
      highlights.slice(0, 4);

    const updatedHighlights = [];

    for (
      const highlight of topHighlights
    ) {
      console.log(
        "Searching source for:",
        highlight.text
      );

      const source =
        await findPossibleSource(
          highlight.text
        );

      updatedHighlights.push({
        ...highlight,
        source,
      });
    }

    return {
      label:
        `${finalScore}% AI Probability`,

      aiProbability:
        finalScore,

      highlights:
        updatedHighlights,

      fullContent:
        textContent,

      message:
        finalScore > 70
          ? "High AI generated pattern detected"
          : "Low AI generated pattern detected",
    };
  } catch (error) {
    console.error(
      "AI Scan Error:",
      error
    );

    return {
      label:
        "AI Scan Failed",

      aiProbability: 0,

      highlights: [],

      fullContent: "",

      message:
        "Please try again later.",
    };
  }
};