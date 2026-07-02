import Invoice from "@/src/models/Invoice";
import User from "@/src/models/User";

export async function processPaidInvoice(invoiceId: string) {
  const invoice = await Invoice.findOneAndUpdate(
    {
      invoiceId,
      proGranted: { $ne: true },
    },
    {
      $set: {
        paid: true,
        paidAt: new Date(),
        proGranted: true,
        proGrantedAt: new Date(),
      },
    },
    {
      new: true,
    }
  );

  if (!invoice) {
    return {
      success: true,
      alreadyProcessed: true,
    };
  }

  const user = await User.findById(invoice.userId);

  if (!user) {
    return {
      success: false,
      error: "User not found",
    };
  }

  const now = new Date();

  const base =
    user.proExpires && user.proExpires > now
      ? new Date(user.proExpires)
      : now;

  const next = new Date(base);

  next.setMonth(next.getMonth() + (invoice.months || 1));

  user.proExpires = next;

  await user.save();

  return {
    success: true,
    alreadyProcessed: false,
  };
}