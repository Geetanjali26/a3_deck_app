const { useState } = React;

const SUITS = ['♥', '♦', '♣', '♠'];
const VALUES = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function createDeck() {
  const deck = [];
  for (let s of SUITS) {
    for (let v of VALUES) {
      deck.push({ id: `${v}${s}-${Math.random()}`, suit: s, value: v });
    }
  }
  return deck;
}


function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


// Card Component
const [pickedCard, setPickedCard] = React.useState(null);

function Card({ suit, value, picked, onClick }) {
  const red = suit === '♥' || suit === '♦';
  return (
    <Card
        key={c.id}
        suit={c.suit}
        value={c.value}
        picked={pickedCard?.id === c.id}
        onClick={() => handleCardClick(c)}
    />

  );
}
function handleCardClick(card) {
  if (!pickedCard) setPickedCard(card);
  else if (pickedCard.id === card.id) setPickedCard(null);
  else {
    const newHand = hand.map(c => {
      if (c.id === card.id) return pickedCard;
      if (c.id === pickedCard.id) return card;
      return c;
    });
    setHand(newHand);
    setPickedCard(null);
  }
}



// Deck Component
function DeckBox({ remaining, onDraw }) {
  return (
    <div className="deckbox" onClick={onDraw}>
      {remaining > 0 ? `Deck (${remaining})` : "No Cards Remaining"}
    </div>
  );
}


// Control Buttons Component
function Controls({ onDeal5, onDeal7, onReset, onToss }) {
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
function tossCard() {
  if (!pickedCard) return;
  setHand(hand.filter(c => c.id !== pickedCard.id));
  setPickedCard(null);
}




// Main App
function App() {
  const [deck, setDeck] = React.useState(shuffle(createDeck()));
  const [hand, setHand] = React.useState([]);

  return (
    <div className="hand">
        {hand.map((c) => (
            <Card key={c.id} suit={c.suit} value={c.value} />
        ))}
    </div>

  );
}


ReactDOM.createRoot(document.getElementById('root')).render(<App />);


  // Draw one random card
  function drawCard() {
  if (deck.length === 0) return;
  const index = Math.floor(Math.random() * deck.length);
  const card = deck[index];
  const newDeck = deck.filter((_, i) => i !== index);
  setDeck(newDeck);
  setHand([...hand, card]);
}
 

  // Deal N cards
  function deal(n) {
  const newDeck = shuffle(createDeck());
  setDeck(newDeck.slice(n));
  setHand(newDeck.slice(0, n));
}
function deal5() { deal(5); }
function deal7() { deal(7); }
function resetAll() {
  setDeck(shuffle(createDeck()));
  setHand([]);
}


  // Reset all
  function resetAll() {
    setDeck(shuffle([...deck, ...hand.filter(c=>!c.wildcard)]));
    setHand([]);
    setPicked(null);
  }

  // Card click (pick/swap)
  function onCardClick(id) {
    if(!picked){
      setPicked(id);
    } else if(picked === id){
      setPicked(null);
    } else {
      const idx1 = hand.findIndex(c=>c.id===picked);
      const idx2 = hand.findIndex(c=>c.id===id);
      if(idx1===-1||idx2===-1) return;
      const newHand = [...hand];
      [newHand[idx1], newHand[idx2]] = [newHand[idx2], newHand[idx1]];
      setHand(newHand);
      setPicked(null);
    }
  }

  // Toss
  function tossPicked() {
    if(!picked) return;
    setHand(hand.filter(c=>c.id!==picked));
    setPicked(null);
  }

  // Wildcard
 function wildcard() {
  const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
  const value = VALUES[Math.floor(Math.random() * VALUES.length)];
  const newCard = { id: value + suit + Math.random(), suit, value };
  setHand([...hand, newCard]);
}


  // Regroup
  function regroup() {
  setHand(shuffle(hand));
}


  return (
    <div className="app">
      <h1>Deck Manipulator</h1>
      <Controls
        onDeal5={() => deal(5)}
        onDeal7={() => deal(7)}
        onReset={resetAll}
        onToss={tossPicked}
        onWildcard={addWildcard}
        onRegroup={regroup}
        hasPicked={!!picked}
      />

      <DeckBox remaining={deck.length} onDraw={drawCard}/>

      <div className="hand">
        {hand.map(card => (
          <Card key={card.id} card={card} onClick={onCardClick} isPicked={picked===card.id}/>
        ))}
      </div>

      <div className="status">
        Deck Remaining: {deck.length} | Cards in Hand: {hand.length}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
