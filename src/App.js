import React, { useState, useEffect } from "react";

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
  const [bgGradient, setBgGradient] = useState(
    "linear-gradient(135deg, #6a11cb, #2575fc)"
  );

  const gradients = [
    "linear-gradient(135deg, #ff6a00, #ee0979)",
    "linear-gradient(135deg, #6a11cb, #2575fc)",
    "linear-gradient(135deg, #43cea2, #185a9d)",
    "linear-gradient(135deg, #ff512f, #dd2476)",
    "linear-gradient(135deg, #00b09b, #96c93d)",
  ];

  // Background gradient change
  useEffect(() => {
    const interval = setInterval(() => {
      const randomGradient =
        gradients[Math.floor(Math.random() * gradients.length)];
      setBgGradient(randomGradient);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Handle form input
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

  // Shorten URL via TinyURL API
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
      className="min-h-screen flex flex-col transition-all duration-1000"
      style={{ background: bgGradient }}
    >
      {/* NAVBAR */}
      <nav className="bg-black bg-opacity-30 backdrop-blur-md text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-lg font-bold tracking-wide">UTM Builder</h1>
          <ul className="flex gap-6 text-sm font-medium">
            <li className="hover:text-gray-300 cursor-pointer">Home</li>
            <li className="hover:text-gray-300 cursor-pointer">Docs</li>
            <li className="hover:text-gray-300 cursor-pointer">About</li>
          </ul>
        </div>
      </nav>

      {/* MAIN FORM */}
      <main className="flex-grow flex items-center justify-center p-6">
        <div className="relative p-[3px] rounded-lg bg-gradient-to-r from-pink-500 via-yellow-500 to-blue-500 animate-rainbow">
          <div className="bg-white shadow-lg rounded-lg p-6 w-full max-w-md">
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

            {/* Generated URL */}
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
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-black bg-opacity-30 backdrop-blur-md text-gray-200 p-4 text-center text-sm">
        <p>
          © {new Date().getFullYear()} UTM Builder | Built with ❤️ using React
          & Tailwind CSS
        </p>
      </footer>

      {/* Rainbow Animation */}
      <style>{`
        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
        .animate-rainbow {
          animation: rainbow 4s linear infinite;
        }
      `}</style>
    </div>
  );
}