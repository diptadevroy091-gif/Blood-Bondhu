
const Stripe = require("stripe");
const Funding = require("../models/Funding");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// Create Stripe Checkout Session
const createCheckoutSession = async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount < 1 || amount > 1000000) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid funding amount.",
      });
    }

    const user = req.user;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "bdt",
            product_data: {
              name: "BloodBondhu Organization Funding",
              description: "Donation to support blood donation services.",
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
      },
      success_url: `${CLIENT_URL}/dashboard/funding/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/dashboard/funding?payment=cancelled`,
    });

    return res.status(200).json({
      success: true,
      url: session.url,
    });
  } catch (error) {
    console.error("Stripe Checkout Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to create payment session.",
    });
  }
};

// Verify Payment and Save Funding
const verifyFundingPayment = async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Payment session ID is required.",
      });
    }

    // Retrieve Stripe Checkout Session
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    // Verify payment owner
    if (session.metadata?.userId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot verify another user's payment.",
      });
    }

    // Verify payment status
    if (session.payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment has not been completed.",
      });
    }

    // Verify Payment Intent
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?._id?.toString();

    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: "Payment reference not found.",
      });
    }

    // Atomic upsert prevents duplicate funding records
    let funding;

    try {
      funding = await Funding.findOneAndUpdate(
        { paymentIntentId },
        {
          $setOnInsert: {
            user: req.user._id,
            name: session.metadata.name || req.user.name,
            email: session.metadata.email || req.user.email,
            amount: session.amount_total / 100,
            currency: session.currency,
            paymentIntentId,
            paymentStatus: "paid",
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );
    } catch (dbError) {
      // Another simultaneous request may have inserted the same payment
      if (dbError.code === 11000) {
        funding = await Funding.findOne({ paymentIntentId });

        if (!funding) {
          throw dbError;
        }
      } else {
        throw dbError;
      }
    }

    // Ensure this payment record belongs to the logged-in user
    if (funding.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "This payment belongs to another user.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Funding payment verified successfully.",
      funding,
    });
  } catch (error) {
    console.error("Funding Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify funding payment.",
    });
  }
};

// Get Total Funding Only
const getTotalFunding = async (req, res) => {
  try {
    const result = await Funding.aggregate([
      {
        $match: {
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      totalFunding: result[0]?.total || 0,
    });
  } catch (error) {
    console.error("Get Total Funding Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load total funding.",
    });
  }
};

// Get All Funding Records
const getAllFundings = async (req, res) => {
  try {
    const fundings = await Funding.find()
      .populate("user", "name email avatar")
      .sort({ createdAt: -1 });

    const totalFunding = await Funding.aggregate([
      {
        $match: {
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      fundings,
      totalFunding: totalFunding[0]?.total || 0,
    });
  } catch (error) {
    console.error("Get Fundings Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load funding records.",
    });
  }
};

module.exports = {
  createCheckoutSession,
  verifyFundingPayment,
  getAllFundings,
  getTotalFunding,
};
