import Account from "../models/Account.js";

const ensureInvestmentEarningsExcludedFromBalance = async (
  account,
  session,
) => {
  if (account.investmentEarningsBalanceAdjusted) return account;

  let accountToAdjust = account;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (accountToAdjust.investmentEarningsBalanceAdjusted) {
      return accountToAdjust;
    }

    const balanceCents = accountToAdjust.balanceCents || 0;
    const earningsCents = accountToAdjust.earningsCents || 0;
    const legacyEarningsCents = Math.min(balanceCents, earningsCents);
    const options = { new: true, runValidators: true };
    if (session) options.session = session;

    const adjustedAccount = await Account.findOneAndUpdate(
      {
        _id: accountToAdjust._id,
        investmentEarningsBalanceAdjusted: { $ne: true },
        $expr: {
          $and: [
            { $eq: ["$balanceCents", balanceCents] },
            { $eq: [{ $ifNull: ["$earningsCents", 0] }, earningsCents] },
          ],
        },
      },
      {
        $inc: { balanceCents: -legacyEarningsCents },
        $set: { investmentEarningsBalanceAdjusted: true },
      },
      options,
    );
    if (adjustedAccount) return adjustedAccount;

    const currentAccountQuery = Account.findById(accountToAdjust._id);
    if (session) currentAccountQuery.session(session);
    accountToAdjust = await currentAccountQuery;
    if (!accountToAdjust) {
      throw new Error("Account not found while correcting its balance.");
    }
  }

  throw new Error("Account balance changed repeatedly during correction.");
};

export default ensureInvestmentEarningsExcludedFromBalance;
