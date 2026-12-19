
const knowledgeBase = [
  {
    keywords: ["hello", "hi", "হ্যালো", "হাই", "assalamu", "আসসালামু"],
    reply: "হ্যালো! BloodBondhu-তে স্বাগতম। ❤️ আমি তোমাকে রক্তদাতা খোঁজা, রক্তদান এবং ওয়েবসাইট ব্যবহারে সাহায্য করতে পারি।"
  },
  {
    keywords: ["bloodbondhu", "blood bondhu", "কি", "what is", "about"],
    reply: "BloodBondhu হলো একটি Blood Donation Platform। এখানে রক্তদাতা খোঁজা, রক্তের অনুরোধ তৈরি করা এবং রক্তদানে সহযোগিতা করা যায়।"
  },
  {
    keywords: ["donor", "রক্তদাতা", "খুঁজ", "search", "find blood"],
    reply: "রক্তদাতা খুঁজতে Find Donors অথবা /search পেজে যাও। Blood Group, Division, District এবং Upazila নির্বাচন করে Search করো।"
  },
  {
    keywords: ["request", "অনুরোধ", "রক্তের আবেদন", "donation request"],
    reply: "রক্তের অনুরোধ তৈরি করতে Login করে Dashboard থেকে Create Donation Request নির্বাচন করো। প্রয়োজনীয় তথ্য দিয়ে Request Submit করো।"
  },
  {
    keywords: ["donate", "রক্তদান", "রক্ত দিতে", "রক্ত দেব"],
    reply: "রক্তদান একটি মহৎ কাজ। রক্তদানের আগে নিজের স্বাস্থ্য ও যোগ্যতা সম্পর্কে চিকিৎসক বা অনুমোদিত রক্তদান কেন্দ্রের পরামর্শ নাও।"
  },
  {
    keywords: ["login", "লগইন", "sign in"],
    reply: "ওয়েবসাইটের Login অপশন থেকে তোমার Email ও Password দিয়ে Login করতে পারবে।"
  },
  {
    keywords: ["register", "registration", "রেজিস্টার", "নিবন্ধন", "account"],
    reply: "নতুন Account তৈরি করতে Register নির্বাচন করো। Name, Email, Avatar, Blood Group, District, Upazila এবং Password দিয়ে Registration সম্পন্ন করো।"
  },
  {
    keywords: ["dashboard", "ড্যাশবোর্ড"],
    reply: "Login করার পর Dashboard থেকে নিজের Profile, Donation Requests এবং অন্যান্য Account কার্যক্রম পরিচালনা করতে পারবে।"
  },
  {
    keywords: ["volunteer", "ভলান্টিয়ার"],
    reply: "Volunteer-রা Donation Requests দেখতে এবং Request Status আপডেট করতে পারেন।"
  },
  {
    keywords: ["admin", "অ্যাডমিন"],
    reply: "Admin ব্যবহারকারীদের Role ও Status পরিচালনা করতে এবং Donation Requests Manage করতে পারেন।"
  },
  {
    keywords: ["fund", "funding", "donation money", "অর্থ", "ফান্ড"],
    reply: "BloodBondhu-তে Funding পেজ থেকে অর্থ প্রদান করা যায়। Dashboard-এর Funding History থেকে Payment Status দেখা যায়।"
  },
  {
    keywords: ["thank", "ধন্যবাদ", "thanks"],
    reply: "তোমাকে স্বাগতম! ❤️ BloodBondhu-এর মাধ্যমে মানুষের পাশে থাকার জন্য ধন্যবাদ।"
  },
  {
    keywords: ["bye", "বিদায়", "goodbye"],
    reply: "আবার দেখা হবে! ❤️ ভালো থেকো এবং মানুষের পাশে থেকো।"
  }
];

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[?!.,।]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

exports.chatWithAI = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please send a message."
      });
    }

    const lastMessage = messages[messages.length - 1];

    if (
      !lastMessage ||
      lastMessage.role !== "user" ||
      typeof lastMessage.content !== "string" ||
      !lastMessage.content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message."
      });
    }

    const question = normalize(lastMessage.content);

    if (question.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message is too long."
      });
    }

    const matchedItem = knowledgeBase.find((item) =>
      item.keywords.some((keyword) =>
        question.includes(normalize(keyword))
      )
    );

    const reply = matchedItem
      ? matchedItem.reply
      : "দুঃখিত, তোমার প্রশ্নটি এখনো বুঝতে পারিনি। তুমি রক্তদাতা খোঁজা, রক্তের অনুরোধ, Login, Registration অথবা Dashboard সম্পর্কে জানতে চাইতে পারো।";

    return res.status(200).json({
      success: true,
      reply
    });
  } catch (error) {
    console.error("Chatbot Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again."
    });
  }
};
