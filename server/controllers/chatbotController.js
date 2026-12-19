
const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `
You are BloodBondhu Assistant, a friendly and intelligent AI chatbot.

Your responsibilities:

1. Answer general questions naturally, like a helpful AI assistant.
2. Understand Bengali, English, and Banglish.
3. Help users understand BloodBondhu, a Bangladesh-based blood donation platform.
4. Explain how to register, login, find donors, create donation requests,
   donate blood, use dashboards, and use funding features.
5. Give clear, practical, step-by-step instructions when needed.
6. Be friendly, polite, and conversational.
7. If you do not know a BloodBondhu-specific detail, say so honestly.
8. Never invent donor availability, contact details, payment status,
   or medical facts.
9. Never claim that you have personally registered a user or created
   a donation request.
10. For medical questions, provide general information and recommend
    consulting qualified healthcare professionals.

BloodBondhu information:

- BloodBondhu is a blood donation platform.
- Users can register and log in.
- Users can search donors by blood group and location.
- Donors can create donation requests.
- Users can view and manage their donation requests.
- Volunteers can view donation requests and update their status.
- Admins can manage users and donation requests.
- Users can access funding features.

Always respond in the language used by the user whenever possible.
`;

exports.chatWithAI = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured.",
      });
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please send a message.",
      });
    }

    const validMessages = messages
      .filter(
        (message) =>
          message &&
          ["user", "assistant"].includes(message.role) &&
          typeof message.content === "string" &&
          message.content.trim()
      )
      .slice(-12)
      .map((message) => ({
        role: message.role,
        content: message.content.trim().slice(0, 3000),
      }));

    if (
      validMessages.length === 0 ||
      validMessages[validMessages.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message.",
      });
    }

    const response = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        ...validMessages,
      ],
      max_completion_tokens: 1200,
    });

    const reply = response.choices?.[0]?.message?.content;

    if (!reply || typeof reply !== "string") {
      throw new Error("AI returned an empty response.");
    }

    return res.status(200).json({
      success: true,
      reply: reply.trim(),
    });
  } catch (error) {
    console.error("Groq Chatbot Error:", error.message);

    return res.status(500).json({
      success: false,
      message:
        "দুঃখিত! AI Assistant এখন উত্তর দিতে পারছে না। একটু পরে আবার চেষ্টা করো।",
    });
  }
};
