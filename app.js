// <!-- "StAuth10244: I Geetanjali, 000931939 certify that this material is my original work. No other person's work has been used without due acknowledgement. I have not made my work available to anyone else."-->
// Import React’s useState hook so we can keep track of changing data inside the app
const { useState } = React;

// These are the four suits and all the card values in a standard deck
const SUITS = ['♥', '♦', '♣', '♠'];
const VALUES = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

// Function to create a full deck of 52 cards
// Each card gets a unique ID so React can track it easily
function createDeck() {
  const deck = [];
  for (let s of SUITS) {
    for (let v of VALUES) {
      deck.push({ id: `${v}${s}-${Math.random()}`, suit: s, value: v });
    }
  }
  return deck;
}

// Helper function to shuffle an array (Fisher–Yates shuffle)
// It makes sure cards appear in a random order every time
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Component that displays a single card on the screen
// It changes color based on the suit and highlights if selected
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

// Component representing the deck box that you can click to draw a card
// It also shows how many cards are left in the deck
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


// Component for all the control buttons at the top
// Each button triggers a different deck or hand action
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

// Main App component that manages everything
// Handles deck logic, card drawing, and user interactions
function App() {
  // State variables: the deck, the player’s hand, and the selected card (if any)
  const [deck, setDeck] = useState(shuffle(createDeck()));
  const [hand, setHand] = useState([]);
  const [picked, setPicked] = useState(null);

  // Function that draws one random card from the deck
  function drawCard() {
    if (deck.length === 0) return; // Do nothing if deck is empty
    const index = Math.floor(Math.random() * deck.length);
    const card = deck[index];
    const newDeck = deck.filter((_, i) => i !== index);
    setDeck(newDeck);
    setHand([...hand, card]);
  }

  // Deals a new hand of n cards and resets everything
  function deal(n) {
    const newDeck = shuffle(createDeck());
    setDeck(newDeck.slice(n));
    setHand(newDeck.slice(0, n));
    setPicked(null);
  }

  // Resets the entire game (fresh deck and empty hand)
  function resetAll() {
    setDeck(shuffle(createDeck()));
    setHand([]);
    setPicked(null);
  }

  // Handles when a card is clicked
  // First click selects a card; second click swaps it with another
  function onCardClick(id) {
    if (!picked) {
      setPicked(id); // Select a card
    } else if (picked === id) {
      setPicked(null); // Deselect if same card clicked
    } else {
      // Swap positions of the two selected cards
      const idx1 = hand.findIndex(c => c.id === picked);
      const idx2 = hand.findIndex(c => c.id === id);
      if (idx1 === -1 || idx2 === -1) return;
      const newHand = [...hand];
      [newHand[idx1], newHand[idx2]] = [newHand[idx2], newHand[idx1]];
      setHand(newHand);
      setPicked(null);
    }
  }

  // Removes the selected (picked) card from the hand and gives a alert if none of the card is being selected by the user.
  function tossPicked() {
  if (!picked) {
    alert("Please pick a card first to toss!");
    return;
  }
  setHand(hand.filter(c => c.id !== picked));
  setPicked(null);
}


  // Shuffles the player’s hand without changing which cards they have
  function regroup() {
    setHand(shuffle(hand));
  }

  // Adds one random “wildcard” to the hand
  function addWildcard() {
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    const value = VALUES[Math.floor(Math.random() * VALUES.length)];
    const newCard = { id: `${value}${suit}-${Math.random()}`, suit, value };
    setHand([...hand, newCard]);
  }

  // This is what gets rendered on the page
  return (
    <div className="app">
      <h1>Deck Manipulator</h1>

      {/* Control buttons to manage the deck */}
      <Controls
        onDeal5={() => deal(5)}
        onDeal7={() => deal(7)}
        onReset={resetAll}
        onToss={tossPicked}
        onRegroup={regroup}
        onWildcard={addWildcard}
      />

      {/* The clickable deck box */}
      <DeckBox remaining={deck.length} onDraw={drawCard} />

      {/* Player’s current hand of cards */}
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

      {/* Status bar showing how many cards remain */}
      <div className="status">
        Deck Remaining: {deck.length} | Cards in Hand: {hand.length}
      </div>
    </div>
  );
}

// Render the entire app into the HTML <div id="root">
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
