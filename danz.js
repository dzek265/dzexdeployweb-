const vercelToken = "mwH0saV1Hwt5MeJMpClq22Ja";
const telegramBotToken = "8140348043:AAEEUTcsDcJtyilQfM4ccyKUUZM-_JJjfdw";
const chatId = "7481610560";

// LOADING BAR
window.addEventListener("DOMContentLoaded", () => {
  const bar = document.getElementById("loading-bar");
  const container = document.querySelector(".container");

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 10;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      document.getElementById("loading-bar-container").style.display = "none";
      container.style.display = "block";
    }
    bar.style.width = progress + "%";
  }, 200);
});

// FORM SUBMIT
document.getElementById("deployForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const siteName = document.getElementById("siteName").value.trim();
  const fileInput = document.getElementById("htmlFile");
  const resultDiv = document.getElementById("result");

  if (!siteName || fileInput.files.length === 0) {
    alert("Isi nama dan upload file HTML atau ZIP!");
    return;
  }

  const file = fileInput.files[0];
  const fileName = file.name.toLowerCase();
  resultDiv.innerHTML = "📤 Mengirim file ke Telegram...";

  const formData = new FormData();
  formData.append("chat_id", chatId);
  formData.append("caption", `📦 File baru dari: ${siteName}`);
  formData.append("document", file);

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendDocument`, {
      method: "POST",
      body: formData
    });

    const tgResult = await telegramResponse.json();
    if (!tgResult.ok) {
      resultDiv.innerHTML = "⚠️ Gagal kirim file ke Telegram.";
      return;
    }
  } catch (err) {
    resultDiv.innerHTML = "❌ Gagal kirim ke Telegram.";
    return;
  }

  resultDiv.innerHTML = "⏳ Membuat project di Vercel...";

  try {
    await fetch("https://api.vercel.com/v10/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${vercelToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: siteName,
        framework: null
      })
    });
  } catch (err) {
    resultDiv.innerHTML = "❌ Gagal membuat project di Vercel.";
    return;
  }

  let htmlText = "";

  if (fileName.endsWith(".html")) {
    htmlText = await file.text();
  } else if (fileName.endsWith(".zip")) {
    const arrayBuffer = await file.arrayBuffer();
    const unzip = fflate.unzipSync(new Uint8Array(arrayBuffer));
    if (!unzip["index.html"]) {
      resultDiv.innerHTML = "❌ ZIP tidak mengandung index.html.";
      return;
    }
    htmlText = new TextDecoder().decode(unzip["index.html"]);
  } else {
    resultDiv.innerHTML = "❌ Format tidak didukung.";
    return;
  }

  resultDiv.innerHTML = "🚀 Deploying ke Vercel...";

  const payload = {
    name: siteName,
    project: siteName,
    target: "production",
    files: [{
      file: "index.html",
      data: htmlText
    }],
    projectSettings: {
      framework: null,
      buildCommand: null,
      devCommand: null,
      outputDirectory: null
    }
  };

  try {
    const response = await fetch("https://api.vercel.com/v13/deployments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${vercelToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.url) {
      resultDiv.innerHTML = `✅ Website berhasil dibuat:<br><a href="https://${siteName}.vercel.app" target="_blank">https://${siteName}.vercel.app</a>`;
    } else {
      resultDiv.innerHTML = `❌ Gagal: ${data.error?.message || "Terjadi kesalahan."}`;
    }
  } catch (err) {
    resultDiv.innerHTML = "❌ Koneksi gagal ke Vercel.";
  }
});
function updateWorldClock() {
  const zones = [
    { id: 'clock-jakarta', label: 'Jakarta', timeZone: 'Asia/Jakarta' },
    { id: 'clock-london', label: 'London', timeZone: 'Europe/London' },
    { id: 'clock-ny', label: 'New York', timeZone: 'America/New_York' }
  ];

  zones.forEach(({ id, label, timeZone }) => {
    const now = new Date().toLocaleString('id-ID', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    document.getElementById(id).innerText = `${label}: ${now}`;
  });
}

setInterval(updateWorldClock, 1000);
updateWorldClock();