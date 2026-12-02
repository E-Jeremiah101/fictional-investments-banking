const CRYPTO_ASSETS = ["BTC", "ETH", "USDT", "USDC", "SOL"];

export default function AdjustmentReceiptFields({
  direction,
  values,
  onChange,
}) {
  const isCredit = direction === "credit";
  const isCrypto =
    /crypto|wallet|blockchain|\b(btc|eth|usdt|usdc|sol)\b/i.test(
      values.paymentMethodLabel || "",
    );
  const update = (field) => (event) => onChange(field, event.target.value);
  const inputClass =
    "mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm";

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <h3 className="text-sm font-bold text-slate-800">
        Receipt information
      </h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Payment method
          <input
            type="text"
            maxLength={80}
            required
            value={values.paymentMethodLabel}
            onChange={update("paymentMethodLabel")}
            className={inputClass}
            placeholder="e.g. Bank transfer or Cryptocurrency"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Transaction type
          <input
            type="text"
            maxLength={100}
            required
            value={values.transactionTypeLabel}
            onChange={update("transactionTypeLabel")}
            className={inputClass}
            placeholder="Transaction type shown on receipt"
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Description
        <textarea
          maxLength={200}
          required
          rows={2}
          value={values.description}
          onChange={update("description")}
          className={inputClass}
          placeholder="Description shown on receipt"
        />
      </label>

      {isCrypto && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Crypto asset
            <select
              required
              value={values.cryptoAsset}
              onChange={update("cryptoAsset")}
              className={inputClass}
            >
              {CRYPTO_ASSETS.map((asset) => (
                <option key={asset} value={asset}>
                  {asset}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {isCredit ? (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Sender name
            <input
              type="text"
              maxLength={100}
              required
              value={values.senderName}
              onChange={update("senderName")}
              className={inputClass}
              placeholder="Sender's full name"
            />
          </label>
          {isCrypto ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Sender wallet name
                <input
                  type="text"
                  maxLength={100}
                  value={values.senderWalletName}
                  onChange={update("senderWalletName")}
                  className={inputClass}
                  placeholder="Optional"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Sender wallet address
                <input
                  type="text"
                  maxLength={200}
                  value={values.senderWalletAddress}
                  onChange={update("senderWalletAddress")}
                  className={inputClass}
                  placeholder="Enter wallet address or wallet name above"
                />
              </label>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Sender bank name
                <input
                  type="text"
                  maxLength={100}
                  required
                  value={values.senderBankName}
                  onChange={update("senderBankName")}
                  className={inputClass}
                  placeholder="Bank name"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Sender account number
                <input
                  type="text"
                  maxLength={64}
                  required
                  value={values.senderAccountNumber}
                  onChange={update("senderAccountNumber")}
                  className={inputClass}
                  placeholder="Full number; receipt masks all but last four"
                />
              </label>
            </div>
          )}
        </>
      ) : (
        <>
          <label className="block text-sm font-medium text-slate-700">
            Recipient name
            <input
              type="text"
              maxLength={100}
              required
              value={values.recipientName}
              onChange={update("recipientName")}
              className={inputClass}
              placeholder="Recipient's full name"
            />
          </label>
          {isCrypto ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Recipient wallet name
                <input
                  type="text"
                  maxLength={100}
                  value={values.recipientWalletName}
                  onChange={update("recipientWalletName")}
                  className={inputClass}
                  placeholder="Optional"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Recipient wallet address
                <input
                  type="text"
                  maxLength={200}
                  value={values.recipientWalletAddress}
                  onChange={update("recipientWalletAddress")}
                  className={inputClass}
                  placeholder="Enter wallet address or wallet name above"
                />
              </label>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Recipient account number
                <input
                  type="text"
                  maxLength={64}
                  required
                  value={values.recipientAccountNumber}
                  onChange={update("recipientAccountNumber")}
                  className={inputClass}
                  placeholder="Full number; receipt masks all but last four"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Recipient bank name
                <input
                  type="text"
                  maxLength={100}
                  required
                  value={values.recipientBankName}
                  onChange={update("recipientBankName")}
                  className={inputClass}
                  placeholder="Bank name"
                />
              </label>
            </div>
          )}
        </>
      )}
    </div>
  );
}
