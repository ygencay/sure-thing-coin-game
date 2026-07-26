"use client";

import { useMemo, useState } from "react";

type Outcome = "idle" | "safe" | "won" | "lost";

const stakes = Array.from({ length: 10 }, (_, index) => {
  const coins = index + 1;
  const denominator = 2 ** coins;
  return { coins, denominator, percent: 100 / denominator, expectedValue: 1_000_000 / denominator };
});

const money = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});

function probabilityLabel(percent: number) {
  return percent >= 1
    ? `${percent.toLocaleString("en-US", { maximumFractionDigits: 4 })}%`
    : `${percent.toLocaleString("en-US", { maximumFractionDigits: 8 })}%`;
}

export default function Home() {
  const [coinCount, setCoinCount] = useState(1);
  const [outcome, setOutcome] = useState<Outcome>("idle");
  const [flips, setFlips] = useState<boolean[]>([]);
  const [isFlipping, setIsFlipping] = useState(false);
  const [shareLabel, setShareLabel] = useState("Share");
  const current = stakes[coinCount - 1];
  const mathChoice = current.expectedValue > 50_000 ? "the million-dollar bet" : "the guaranteed $50K";

  const selectCoins = (value: number) => {
    setCoinCount(value); setOutcome("idle"); setFlips([]); setIsFlipping(false);
  };

  const takeSafe = () => {
    setIsFlipping(false); setFlips([]); setOutcome("safe");
  };

  const tossCoins = () => {
    const nextFlips = Array.from({ length: coinCount }, () => Math.random() < 0.5);
    setOutcome("idle"); setFlips([]); setIsFlipping(true);
    window.setTimeout(() => {
      setFlips(nextFlips);
      setOutcome(nextFlips.every(Boolean) ? "won" : "lost");
      setIsFlipping(false);
    }, 850);
  };

  const shareGame = async () => {
    const shareData = {
      title: "Sure Thing?",
      text: "Would you take $50K now or toss coins for $1M?",
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareLabel("Link copied");
        window.setTimeout(() => setShareLabel("Share"), 1800);
      }
    } catch {
      // Closing the native share sheet should leave the game uninterrupted.
    }
  };

  const resultCopy = useMemo(() => {
    if (outcome === "safe") return { eyebrow: "Locked in", title: "You take home $50,000.", body: "No variance. No regrets. A sure thing is a sure thing." };
    if (outcome === "won") return { eyebrow: "All heads", title: "You won $1,000,000!", body: `Every one of your ${coinCount} ${coinCount === 1 ? "coin landed" : "coins landed"} heads.` };
    if (outcome === "lost") return { eyebrow: "Not this time", title: "The million is gone.", body: "At least one coin landed tails. Reset and test your nerve again." };
    return null;
  }, [outcome, coinCount]);

  return (
    <main>
      <div className="noise" aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Sure Thing home">
          <span className="brand-mark">$</span><span>SURE THING?</span>
        </a>
        <div className="header-actions">
          <a className="odds-link" href="#odds">See all odds <span>↓</span></a>
          <button className="share-button" type="button" onClick={shareGame} aria-label="Share this game">
            {shareLabel} <span>↗</span>
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker">A tiny experiment in risk</p>
          <h1>How lucky<br />do you feel?</h1>
          <p className="intro">Take a guaranteed <strong>$50,000</strong> right now—or bet on every coin landing heads for <strong>$1 million.</strong></p>
        </div>

        <div className="decision-card">
          <div className="stake-control">
            <div><span className="control-label">Set the risk</span><strong>{coinCount} {coinCount === 1 ? "coin" : "coins"}</strong></div>
            <div className="probability-badge"><span>Win chance</span><strong>1 in {current.denominator.toLocaleString("en-US")}</strong></div>
          </div>

          <input aria-label="Number of coins" className="range" type="range" min="1" max="10" step="1" value={coinCount} onChange={(event) => selectCoins(Number(event.target.value))} />
          <div className="range-labels" aria-hidden="true"><span>1 coin</span><span>10 coins</span></div>

          <div className="coin-stage" aria-live="polite">
            {isFlipping ? (
              Array.from({ length: coinCount }, (_, index) => <span className="coin flipping" key={index}>?</span>)
            ) : flips.length ? (
              flips.map((isHeads, index) => <span className={`coin ${isHeads ? "heads" : "tails"}`} key={index}>{isHeads ? "H" : "T"}</span>)
            ) : (
              <div className="coin-placeholder"><span className="big-odds">{probabilityLabel(current.percent)}</span><span>chance of winning</span></div>
            )}
          </div>

          {resultCopy ? (
            <div className={`result result-${outcome}`} role="status">
              <span>{resultCopy.eyebrow}</span><h2>{resultCopy.title}</h2><p>{resultCopy.body}</p>
              <button className="reset-button" onClick={() => { setOutcome("idle"); setFlips([]); }}>Play again</button>
            </div>
          ) : (
            <div className="actions">
              <button className="choice safe-choice" onClick={takeSafe} disabled={isFlipping}>
                <span className="button-number">01</span><span><small>Take the money</small><strong>$50K now</strong></span><span className="arrow">↗</span>
              </button>
              <div className="or"><span>OR</span></div>
              <button className="choice risk-choice" onClick={tossCoins} disabled={isFlipping}>
                <span className="button-number">02</span><span><small>Risk it all</small><strong>{isFlipping ? "Flipping…" : `Toss ${coinCount}`}</strong></span><span className="arrow">↗</span>
              </button>
            </div>
          )}

          <p className="ev-note">Expected value: <strong>{money.format(current.expectedValue)}</strong>. Purely by the math, {mathChoice} has the higher value.</p>
        </div>
      </section>

      <section className="odds-section" id="odds">
        <div className="section-heading">
          <p className="kicker">The probability ladder</p>
          <h2>Every extra coin<br />cuts your chance in half.</h2>
          <p>To win, every coin must land heads. One tail and the bet is over.</p>
        </div>

        <div className="odds-table">
          <div className="table-row table-head"><span>Coins</span><span>Fraction</span><span>Win chance</span><span>Expected value</span></div>
          {stakes.map((stake) => (
            <button className={`table-row ${stake.coins === coinCount ? "active" : ""}`} key={stake.coins}
              onClick={() => { selectCoins(stake.coins); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              aria-label={`Select ${stake.coins} coins, one in ${stake.denominator} chance`}>
              <span><b>{stake.coins.toString().padStart(2, "0")}</b> {stake.coins === 1 ? "coin" : "coins"}</span>
              <span>1 / {stake.denominator.toLocaleString("en-US")}</span>
              <span>{probabilityLabel(stake.percent)}</span><span>{money.format(stake.expectedValue)}</span>
            </button>
          ))}
        </div>

        <aside className="takeaway"><span>The crossover</span><p>At <strong>4 coins</strong>, the bet is worth $62,500 on average. At <strong>5 coins</strong>, it falls to $31,250—below the guaranteed $50K.</p></aside>
      </section>

      <footer><span>SURE THING?</span><p>A probability experiment. No real money involved.</p><a href="#top">Back to decision ↑</a></footer>
    </main>
  );
}
