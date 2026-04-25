import stripe from "../config/stripe.js";
import supabase from "../config/db.js";


export const createCheckoutSession = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user.userId || req.user.id;

    const finalAmount = Math.max(amount, 50); // minimum ₹50

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",

      metadata: {
  userId: userId,
},

      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: "API Usage Billing",
            },
            unit_amount: Math.round(finalAmount * 100),
          },
          quantity: 1,
        },
      ],

      metadata: {
        userId: userId.toString(),
      },

      success_url: `http://localhost:5173/success?amount=${finalAmount}`,
      cancel_url: "http://localhost:5173/billing",
    });

    res.json({ url: session.url });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};



export const handleWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body, // ⚠️ MUST be raw body
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.log("❌ Webhook signature failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    console.log("✅ Payment successful:", session.id);

    const { error } = await supabase.from("payments").insert([
      {
        user_id: session.metadata.userId,
        amount: session.amount_total / 100,
        status: "success",
        stripe_id: session.id,
      },
    ]);

    if (error) {
      console.log("❌ DB insert error:", error.message);
    }
  }

  res.json({ received: true });
};



export const savePayment = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { amount } = req.body;

    const { error } = await supabase
      .from("payments")
      .insert([
        {
          user_id: userId,
          amount,
          status: "success",
        },
      ]);

    if (error) throw error;

    res.json({ message: "Payment saved" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};



export const getPayments = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};