import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ORG_PLANS_BY_TYPE, type OrgType } from "@/types/organization";

export async function POST(request: Request) {
  try {
    const session = await getOrgSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured in .env.local" },
        { status: 500 }
      );
    }

    const { planId } = await request.json();
    const supabase = await createClient();

    const { data: org, error } = await supabase
      .from("organizations")
      .select("id, org_type, org_name, email, status, application_id")
      .eq("id", session.orgId)
      .single();

    if (error || !org) {
      return NextResponse.json(
        { error: "Organization not found." },
        { status: 404 }
      );
    }

    if (org.status !== "approved") {
      return NextResponse.json(
        { error: "Organization must be approved by Super Admin before payment." },
        { status: 403 }
      );
    }

    const plans = ORG_PLANS_BY_TYPE[org.org_type as OrgType] || [];
    const selectedPlan = plans.find((p) => p.id === planId);
    if (!selectedPlan) {
      return NextResponse.json(
        { error: "Invalid plan selected." },
        { status: 400 }
      );
    }

    const stripe = new Stripe(secretKey);
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: org.email,
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `${selectedPlan.name} (${org.org_type})`,
              description: `${selectedPlan.description} — App ID: ${org.application_id}`,
            },
            unit_amount: selectedPlan.priceInr * 100, // paise
          },
          quantity: 1,
        },
      ],
      metadata: {
        orgId: org.id,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amountInr: String(selectedPlan.priceInr),
      },
      success_url: `${origin}/portal?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/portal?payment=cancelled`,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to initialize Stripe Checkout.",
      },
      { status: 500 }
    );
  }
}
