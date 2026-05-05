
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Function to prompt user for input
function promptUser(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Function to count words in text
function countWords(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

// Function to get word frequency
function getWordFrequency(text) {
  const words = text
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .map((word) => word.replace(/[^\w]/g, ""));

  const frequency = {};
  words.forEach((word) => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  return frequency;
}

// Function to get text statistics
function getStatistics(text) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  const lines = text.split("\n");
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;

  const wordLengths = words.map((word) => word.length);
  const avgWordLength =
    words.length > 0
      ? (wordLengths.reduce((a, b) => a + b, 0) / words.length).toFixed(2)
      : 0;

  return {
    totalWords: words.length,
    totalLines: lines.length,
    totalSentences: sentences.length,
    totalCharacters: characters,
    totalCharactersNoSpaces: charactersNoSpaces,
    averageWordLength: parseFloat(avgWordLength),
    uniqueWords: Object.keys(getWordFrequency(text)).length,
  };
}

// Function to analyze text with Claude
async function analyzeTextWithClaude(text) {
  const stats = getStatistics(text);

  const prompt = `Analyze the following text and provide insights. Here are the basic statistics:
- Total words: ${stats.totalWords}
- Total lines: ${stats.totalLines}
- Total sentences: ${stats.totalSentences}
- Unique words: ${stats.uniqueWords}
- Average word length: ${stats.averageWordLength}

Text to analyze:
"${text}"

Please provide:
1. Content summary (1-2 sentences)
2. Key themes or topics
3. Writing style assessment
4. Readability assessment
5. Any interesting linguistic patterns`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return message.content[0].type === "text" ? message.content[0].text : "";
}

// Main function
async function main() {
  console.log("====================================");
  console.log("   TEXT ANALYZER WITH STATISTICS   ");
  console.log("====================================\n");

  let continueAnalyzing = true;

  while (continueAnalyzing) {
    console.log("\nOptions:");
    console.log("1. Analyze text from input");
    console.log("2. Analyze a sample text");
    console.log("3. Exit");

    const choice = await promptUser("\nEnter your choice (1-3): ");

    if (choice === "1") {
      const text = await promptUser(
        "\nEnter the text you want to analyze (press Enter twice to finish):\n"
      );

      if (!text.trim()) {
        console.log("No text provided. Please try again.");
        continue;
      }

      // Calculate and display statistics
      const stats = getStatistics(text);
      console.log("\n--- TEXT STATISTICS ---");
      console.log(`Total Words: ${stats.totalWords}`);
      console.log(`Total Lines: ${stats.totalLines}`);
      console.log(`Total Sentences: ${stats.totalSentences}`);
      console.log(`Total Characters: ${stats.totalCharacters}`);
      console.log(`Characters (no spaces): ${stats.totalCharactersNoSpaces}`);
      console.log(`Average Word Length: ${stats.averageWordLength}`);
      console.log(`Unique Words: ${stats.uniqueWords}`);

      // Get and display top 10 most frequent words
      const frequency = getWordFrequency(text);
      const sortedWords = Object.entries(frequency)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10);

      console.log("\n--- TOP 10 MOST FREQUENT WORDS ---");
      sortedWords.forEach(([word, count], index) => {
        console.log(`${index + 1}. "${word}": ${count} times`);
      });

      // Analyze with Claude
      console.log("\n--- CLAUDE AI ANALYSIS ---");
      console.log("Analyzing with Claude...\n");
      const analysis = await analyzeTextWithClaude(text);
      console.log(analysis);
    } else if (choice === "2") {
      const sampleText = `The quick brown fox jumps over the lazy dog. This pangram contains every letter of the alphabet. 
      Technology is advancing rapidly, changing how we work and communicate. Artificial intelligence has become increasingly important in modern society.
      People around the world are discovering new ways to collaborate and innovate using digital tools and platforms.