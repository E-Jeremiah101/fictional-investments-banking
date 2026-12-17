export default function TradingViewChart({ height = 480 }) {
  return (
    <div
      style={{ height }}
      className="w-full overflow-hidden rounded-xl"
      dangerouslySetInnerHTML={{
        __html: `<tv-advanced-chart allow-symbol-change style="width:100%;height:100%;display:block"></tv-advanced-chart>`,
      }}
    />
  );
}
