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
function Card({ card, onClick, isPicked }) {
  const redSuit = card.suit === '♥' || card.suit === '♦';
  return (
    <div className={`card ${isPicked ? 'picked' : ''}`} onClick={() => onClick(card.id)}>
      <div className={`top ${redSuit ? 'suit red' : ''}`}>{card.value}{card.suit}</div>
      <div className={`bottom ${redSuit ? 'suit red' : ''}`}>{card.suit}{card.value}</div>
      {card.wildcard && <div style={{position:"absolute",top:"5px",right:"5px",fontSize:"10px"}}>W</div>}
    </div>
  );
}

// Deck Component
function DeckBox({ remaining, onDraw }) {
  return (
    <div className={`deckbox ${remaining===0?'empty':''}`} onClick={remaining>0?onDraw:undefined}>
      {remaining>0 ? "Deck" : "No Cards Remaining"}
    </div>
  );
}

// Control Buttons Component
function Controls({ onDeal5, onDeal7, onReset, onToss, onWildcard, onRegroup, hasPicked }) {
  return (
    <div className="controls">
      <button onClick={onDeal5}>Deal 5</button>
      <button onClick={onDeal7}>Deal 7</button>
      <button onClick={onReset}>Reset</button>
      <button onClick={onToss} disabled={!hasPicked}>Toss</button>
      <button onClick={onWildcard}>Wildcard</button>
      <button onClick={onRegroup}>Regroup</button>
    </div>
  );
}

// Main App
function App() {
  const [deck, setDeck] = React.useState(shuffle(createDeck()));
  const [hand, setHand] = React.useState([]);

  return (
    <div className="app">
      <h1>Deck Manipulator</h1>
      <p>Deck size: {deck.length}</p>
      <p>Hand size: {hand.length}</p>
    </div>
  );
}


ReactDOM.createRoot(document.getElementById('root')).render(<App />);


  // Draw one random card
  function drawCard() {
    if(deck.length === 0) return;
    const idx = Math.floor(Math.random() * deck.length);
    const card = deck[idx];
    const newDeck = [...deck];
    newDeck.splice(idx,1);
    setDeck(newDeck);
    setHand([...hand, card]);
  }

  // Deal N cards
  function deal(n) {
    const newDeck = shuffle([...deck, ...hand.filter(c=>!c.wildcard)]);
    const newHand = [];
    for(let i=0;i<n && newDeck.length>0;i++){
      newHand.push(newDeck.pop());
    }
    setDeck(newDeck);
    setHand(newHand);
    setPicked(null);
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
  function addWildcard() {
    const suit = SUITS[Math.floor(Math.random()*SUITS.length)];
    const value = VALUES[Math.floor(Math.random()*VALUES.length)];
    const card = {id:value+suit+Math.random(), value, suit, wildcard:true};
    setHand([...hand, card]);
  }

  // Regroup
  function regroup() {
    setHand(shuffle([...hand]));
    setPicked(null);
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
