import { NextResponse } from "next/server";

const AGE_GROUPS = new Set(["U6-U9", "U10-U13", "U14-U17", "Pro Pathway"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+0-9][0-9\s-]{6,}$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field, bots often do.
  const companyWebsite = typeof body.companyWebsite === "string" ? body.companyWebsite.trim() : "";
  if (companyWebsite) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const ageGroup = typeof body.ageGroup === "string" ? body.ageGroup.trim() : "";
  const club = typeof body.club === "string" ? body.club.trim() : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";

  if (!name || name.length > 120) {
    return NextResponse.json({ error: "Please enter the parent or guardian's name." }, { status: 400 });
  }
  if (!AGE_GROUPS.has(ageGroup)) {
    return NextResponse.json({ error: "Please select the player's age group." }, { status: 400 });
  }
  if (club.length > 120) {
    return NextResponse.json({ error: "Club name is too long." }, { status: 400 });
  }
  if (!contact || contact.length > 200 || !(EMAIL_PATTERN.test(contact) || PHONE_PATTERN.test(contact))) {
    return NextResponse.json({ error: "Enter a valid email address or phone number." }, { status: 400 });
  }

  // TODO: forward to a real email/CRM provider (e.g. Resend, a webhook) once one is chosen.
  console.log("New MFI trial-session request:", { name, ageGroup, club, contact });

  return NextResponse.json({ ok: true });
}
