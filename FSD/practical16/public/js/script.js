// script.js
const form = document.getElementById("contactForm");
const responseMsg = document.getElementById("responseMsg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !message) {
    responseMsg.textContent = "Please fill in all fields.";
    responseMsg.style.color = "red";
    return;
  }

  try {
    const res = await fetch("/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    });

    const data = await res.json();

    if (data.success) {
      responseMsg.textContent = "✅ Message sent successfully!";
      responseMsg.style.color = "green";
      form.reset();
    } else {
      responseMsg.textContent = "❌ Failed to send. Try again.";
      responseMsg.style.color = "red";
    }
  } catch (err) {
    responseMsg.textContent = "⚠️ Something went wrong.";
    responseMsg.style.color = "red";
  }
});
