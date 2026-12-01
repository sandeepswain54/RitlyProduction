import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const session = await getOrgSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured." },
        { status: 500 }
      );
    }

    const { sessionId } = await request.json();
    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing Stripe sessionId." },
        { status: 400 }
      );
    }

    const stripe = new Stripe(secretKey);
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);

    if (checkoutSession.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment has not been completed yet." },
        { status: 400 }
      );
    }

    const orgId = checkoutSession.metadata?.orgId || session.orgId;
    const planName = checkoutSession.metadata?.planName || "Subscribed Plan";
    const amountInr = Number(checkoutSession.metadata?.amountInr || 0);

    const supabase = await createClient();
    const { data: updated, error } = await supabase
      .from("organizations")
      .update({
        payment_status: "paid",
        selected_plan: planName,
        stripe_session_id: sessionId,
        amount_paid: amountInr,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orgId)
      .select(
        "id, application_id, org_type, org_name, registration_no, org_level, state, district, address, focus_areas, contact_person, phone, email, status, payment_status, selected_plan, stripe_session_id, amount_paid, created_at, updated_at"
      )
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Failed to update payment status." },
        { status: 500 }
      );
    }

    return NextResponse.json({ organization: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to verify Stripe payment.",
      },
      { status: 500 }
    );
  }
}

