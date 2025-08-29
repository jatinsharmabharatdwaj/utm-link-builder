import React, { useState, useEffect, useMemo } from "react";

export default function App() {
  const [formData, setFormData] = useState({
    base: "",
    source: "",
    medium: "",
    campaign: "",
    term: "",
    content: "",
  });
  const [utmUrl, setUtmUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [bgGradient, setBgGradient] = useState("");
  const [borderColor, setBorderColor] = useState("red");

  // Memoized gradients and border colors
  const gradients = useMemo(
    () => [
      "linear-gradient(to right, #ff7e5f, #feb47b)",
      "linear-gradient(to right, #6a11cb, #2575fc)",
      "linear-gradient(to right, #00c6ff, #0072ff)",
      "linear-gradient(to right, #f7971e, #ffd200)",
      "linear-gradient(to right, #43cea2, #185a9d)",
    ],
    []
  );

  const borderColors = useMemo(
    () => ["#ff0000", "#00ff00", "#0000ff", "#ff00ff", "#00ffff", "#ffff00"],
    []
  );

  // Animate background gradient and border color every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const randomGradient =
        gradients[Math.floor(Math.random() * gradients.length)];
      const randomBorder =
        borderColors[Math.floor(Math.random() * borderColors.length)];

      setBgGradient(randomGradient);
      setBorderColor(randomBorder);
    }, 4000);

    return () => clearInterval(interval);
  }, [gradients, borderColors]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Generate UTM URL
  const generateUTM = () => {
    if (!formData.base) {
      alert("Base URL is required!");
      return;
    }
    const params = new URLSearchParams({
      utm_source: formData.source,
      utm_medium: formData.medium,
      utm_campaign: formData.campaign,
      utm_term: formData.term,
      utm_content: formData.content,
    });
    const finalUrl = `${formData.base}?${params.toString()}`;
    setUtmUrl(finalUrl);
    setShortUrl("");
  };

  // Shorten URL using TinyURL API
  const shortenURL = async () => {
    if (!utmUrl) return alert("Generate a UTM URL first!");
    try {
      const response = await fetch("https://api.tinyurl.com/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.REACT_APP_TINYURL_API_KEY}`,
        },
        body: JSON.stringify({ url: utmUrl }),
      });

      const data = await response.json();
      if (data.data?.tiny_url) {
        setShortUrl(data.data.tiny_url);
      } else {
        alert("Failed to shorten URL. Check API key or request limits.");
      }
    } catch (error) {
      alert("Error while shortening the URL.");
      console.error(error);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: bgGradient, transition: "background 1s ease-in-out" }}
    >
      {/* NAVIGATION */}
      <nav className="bg-black/50 text-white shadow-md p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">UTM Link Builder</h1>
          <ul className="flex space-x-6 text-sm font-medium">
            <li className="hover:text-gray-300 cursor-pointer">Home</li>
            <li className="hover:text-gray-300 cursor-pointer">Docs</li>
            <li className="hover:text-gray-300 cursor-pointer">About</li>
          </ul>
        </div>
      </nav>

      {/* MAIN SECTION */}
      <main className="flex-grow flex items-center justify-center p-6">
        <div
          className="bg-white shadow-lg rounded-lg p-6 w-full max-w-md"
          style={{
            border: `4px solid ${borderColor}`,
            transition: "border-color 1s ease-in-out",
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
            Build Your UTM Link
          </h2>
          <form className="flex flex-col space-y-4">
            {["base", "source", "medium", "campaign", "term", "content"].map(
              (field) => (
                <input
                  key={field}
                  name={field}
                  placeholder={`Enter ${field}`}
                  value={formData[field]}
                  onChange={handleChange}
                  className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              )
            )}

            <button
              type="button"
              onClick={generateUTM}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition"
            >
              Generate UTM URL
            </button>
          </form>

          {/* Generated UTM URL */}
          {utmUrl && (
            <div className="mt-6">
              <p className="font-semibold text-gray-800">Generated URL:</p>
              <p className="text-sm break-words text-blue-600">{utmUrl}</p>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(utmUrl);
                    alert("Copied to clipboard!");
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition"
                >
                  Copy
                </button>
                <button
                  onClick={shortenURL}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded transition"
                >
                  Shorten
                </button>
              </div>
            </div>
          )}

          {/* Shortened URL */}
          {shortUrl && (
            <div className="mt-4">
              <p className="font-semibold text-gray-800">Shortened URL:</p>
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 underline"
              >
                {shortUrl}
              </a>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-black/50 text-gray-200 p-4 text-center text-sm">
        <p>
          © {new Date().getFullYear()} UTM Builder. Built with ❤️ using React &
          Tailwind CSS.
        </p>
      </footer>
    </div>
  );
}