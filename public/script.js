function appendMessage(text, sender) {
    const box = document.getElementById("chatbox");
    const div = document.createElement("div");

    div.className = sender;
    div.innerText = text;

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}

async function sendMessage() {
    const input = document.getElementById("userInput");
    const text = input.value;

    appendMessage(text, "user");
    input.value = "";

    const response = await fetch("http://localhost:3000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text })
    });

    const data = await response.json();

    appendMessage(data.answer, "bot");

    if (data.needLearning) {
        setTimeout(() => {
            const jawaban = prompt("Chatbot belum tahu. Berikan jawaban yang benar:");
            if (jawaban) {
                fetch("http://localhost:3000/learn", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ question: text, answer: jawaban })
                });
                alert("Terima kasih! Bot sudah belajar hal baru.");
            }
        }, 500);
    }
}
