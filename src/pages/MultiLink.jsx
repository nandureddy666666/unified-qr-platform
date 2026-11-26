
import { useState, useRef } from "react";
import { supabase } from "../services/supabase";
import QRCode from "react-qr-code";

function MultiLink() {
  const [title, setTitle] = useState("");
  const [website, setWebsite] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [instagram, setInstagram] = useState("");
  const [linkId, setLinkId] = useState("");

  const qrRef = useRef(null);

  async function saveMultiLink() {
    if (!title.trim()) {
      alert("Please enter a title!");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first!");
      return;
    }

    const { data, error } = await supabase
      .from("multilinks")
      .insert([{
        user_id: user.id,
        title,
        website,
        linkedin,
        github,
        instagram,
      }])
      .select()
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    alert("Multi-Link Saved Successfully!");

    setLinkId(data.id);
    setTitle("");
    setWebsite("");
    setLinkedin("");
    setGithub("");
    setInstagram("");
  }

  function downloadQR() {
    if (!qrRef.current) return;

    const svg = qrRef.current.querySelector("svg");

    if (!svg) {
      alert("QR Code not found!");
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = function () {
      const canvas = document.createElement("canvas");
      canvas.width = 500;
      canvas.height = 500;

      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 500, 500);
      ctx.drawImage(img, 0, 0, 500, 500);

      canvas.toBlob(function (pngBlob) {
        if (!pngBlob) {
          alert("Download failed!");
          URL.revokeObjectURL(url);
          return;
        }

        const downloadUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement("a");

        a.href = downloadUrl;
        a.download = "MultiLink-QR.png";
        a.click();

        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        URL.revokeObjectURL(url);
      }, "image/png");
    };

    img.onerror = function () {
      alert("Unable to download QR Code!");
      URL.revokeObjectURL(url);
    };

    img.src = url;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex justify-center">
      <div className="w-full max-w-xl p-8">

        <h1 className="text-4xl font-bold text-center mb-8">
          Multi-Link QR
        </h1>

        <input
          className="w-full p-3 rounded-lg mb-4 bg-white text-black"
          placeholder="Title (Example: My Social Links)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          className="w-full p-3 rounded-lg mb-4 bg-white text-black"
          placeholder="Website URL"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />

        <input
          className="w-full p-3 rounded-lg mb-4 bg-white text-black"
          placeholder="LinkedIn URL"
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
        />

        <input
          className="w-full p-3 rounded-lg mb-4 bg-white text-black"
          placeholder="GitHub URL"
          value={github}
          onChange={(e) => setGithub(e.target.value)}
        />

        <input
          className="w-full p-3 rounded-lg mb-6 bg-white text-black"
          placeholder="Instagram URL"
          value={instagram}
          onChange={(e) => setInstagram(e.target.value)}
        />

        <button
          onClick={saveMultiLink}
          className="w-full bg-orange-600 hover:bg-orange-700 p-3 rounded-lg text-lg font-semibold"
        >
          Save Multi-Link
        </button>

        {linkId && (
          <div className="mt-10 flex flex-col items-center">

            <div
              ref={qrRef}
              className="bg-white p-4 rounded-lg"
            >
              <QRCode
                value={`${window.location.origin}/links/${linkId}`}
                size={220}
              />
            </div>

            <p className="mt-4 text-center text-gray-300">
              Scan this QR to view all your links
            </p>

            <button
              onClick={downloadQR}
              className="mt-5 bg-green-600 hover:bg-green-700 p-3 rounded-lg font-semibold"
            >
              Download QR Code
            </button>

            <p className="mt-3 text-xs text-center break-all text-gray-400">
              {`${window.location.origin}/links/${linkId}`}
            </p>

          </div>
        )}

      </div>
    </div>
  );
}

export default MultiLink;
