const { useState } = React;

const SUITS = ['♥', '♦', '♣', '♠'];
const VALUES = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

// Deck Generation 
function createDeck() {
  const deck = [];
  for (let s of SUITS) {
    for (let v of VALUES) {
      deck.push({ id: `${v}${s}-${Math.random()}`, suit: s, value: v });
    }
  }
  return deck;
}

// --- Shuffle Helper ---
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// --- Card Component ---
function Card({ card, onClick, isPicked }) {
  const red = card.suit === '♥' || card.suit === '♦';
  return (
    <div
      className={`card ${isPicked ? "picked" : ""}`}
      style={{ color: red ? 'red' : 'black' }}
      onClick={() => onClick(card.id)}
    >
      {card.value}{card.suit}
    </div>
  );
}

// --- Deck Box Component ---
function DeckBox({ remaining, onDraw }) {
  return (
    <div
      className={`deckbox ${remaining === 0 ? 'empty' : ''}`}
      onClick={remaining > 0 ? onDraw : null}
    >
      {remaining > 0 ? `Deck (${remaining})` : "No Cards Remaining"}
    </div>
  );
}

// --- Controls Component ---
function Controls({ onDeal5, onDeal7, onReset, onToss, onRegroup, onWildcard }) {
  return (
    <div className="controls">
      <button onClick={onDeal5}>Deal 5</button>
      <button onClick={onDeal7}>Deal 7</button>
      <button onClick={onReset}>Reset</button>
      <button onClick={onToss}>Toss</button>
      <button onClick={onRegroup}>Regroup</button>
      <button onClick={onWildcard}>Wildcard</button>
    </div>
  );
}

// --- Main App ---
function App() {
  const [deck, setDeck] = useState(shuffle(createDeck()));
  const [hand, setHand] = useState([]);
  const [picked, setPicked] = useState(null);

  // Draw one random card
  function drawCard() {
    if (deck.length === 0) return;
    const index = Math.floor(Math.random() * deck.length);
    const card = deck[index];
    const newDeck = deck.filter((_, i) => i !== index);
    setDeck(newDeck);
    setHand([...hand, card]);
  }

  // Deal cards
  function deal(n) {
    const newDeck = shuffle(createDeck());
    setDeck(newDeck.slice(n));
    setHand(newDeck.slice(0, n));
    setPicked(null);
  }

  function resetAll() {
    setDeck(shuffle(createDeck()));
    setHand([]);
    setPicked(null);
  }

  // Pick/swap cards
  function onCardClick(id) {
    if (!picked) {
      setPicked(id);
    } else if (picked === id) {
      setPicked(null);
    } else {
      const idx1 = hand.findIndex(c => c.id === picked);
      const idx2 = hand.findIndex(c => c.id === id);
      if (idx1 === -1 || idx2 === -1) return;
      const newHand = [...hand];
      [newHand[idx1], newHand[idx2]] = [newHand[idx2], newHand[idx1]];
      setHand(newHand);
      setPicked(null);
    }
  }

  // Toss
  function tossPicked() {
    if (!picked) return;
    setHand(hand.filter(c => c.id !== picked));
    setPicked(null);
  }

  // Regroup (shuffle hand)
  function regroup() {
    setHand(shuffle(hand));
  }

  // Wildcard (add random card)
  function addWildcard() {
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    const value = VALUES[Math.floor(Math.random() * VALUES.length)];
    const newCard = { id: `${value}${suit}-${Math.random()}`, suit, value };
    setHand([...hand, newCard]);
  }

  return (
    <div className="app">
      <h1>Deck Manipulator</h1>

      <Controls
        onDeal5={() => deal(5)}
        onDeal7={() => deal(7)}
        onReset={resetAll}
        onToss={tossPicked}
        onRegroup={regroup}
        onWildcard={addWildcard}
      />

      <DeckBox remaining={deck.length} onDraw={drawCard} />

      <div className="hand">
        {hand.map(card => (
          <Card
            key={card.id}
            card={card}
            onClick={onCardClick}
            isPicked={picked === card.id}
          />
        ))}
      </div>

      <div className="status">
        Deck Remaining: {deck.length} | Cards in Hand: {hand.length}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
