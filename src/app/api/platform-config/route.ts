import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const [settings, paymentMethods] = await Promise.all([
      db.systemSetting.findMany(),
      db.paymentMethod.findMany(),
    ]);

    const rateStr = settings.find((s: any) => s.key === "DAILY_EARNINGS_RATE")?.value || "0.15";
    const dailyRate = parseFloat(rateStr) || 0.15;
    const maintenanceMode =
      settings.find((s: any) => s.key === "MAINTENANCE_MODE")?.value === "true";

    const activePm = paymentMethods[0] || {
      upiId: "instaintrest@okhdfcbank",
      accountName: "Insta Interest Private Limited",
      qrCodeUrl:
        "https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=8&data=upi://pay?pa=instaintrest@okhdfcbank&pn=InstaInterest",
      instructions:
        "Pay via any UPI app, enter the exact 12-digit UTR, and upload the confirmation screenshot.",
    };

    const upiId = activePm.upiId || "instaintrest@okhdfcbank";
    const accountName = activePm.accountName || activePm.beneficiaryName || "Insta Interest";
    const rawQr =
      activePm.qrCodeUrl ||
      activePm.qrImageUrl ||
      `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=8&data=${encodeURIComponent(
        `upi://pay?pa=${upiId}&pn=${accountName}`
      )}`;
    const qrCodeUrl = rawQr.replace(/size=\d+x\d+/i, "size=400x400&margin=8");

    return NextResponse.json(
      {
        dailyRate,
        maintenanceMode,
        paymentMethod: {
          upiId,
          accountName,
          qrCodeUrl,
          instructions: activePm.instructions || "",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Platform config error:", err);
    return NextResponse.json(
      {
        dailyRate: 0.15,
        maintenanceMode: false,
        paymentMethod: {
          upiId: "instaintrest@okhdfcbank",
          accountName: "Insta Interest Private Limited",
          qrCodeUrl:
            "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=instaintrest@okhdfcbank&pn=InstaInterest",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
