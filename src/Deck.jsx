import { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import Card from './Card';
import './Deck.css';

const API_BASE_URL = 'https://deckofcardsapi.com/api/deck';

export default function Deck() {
  const [deck, setDeck] = useState(null);
  const [drawn, setDrawn] = useState([]);
  const [remaining, setRemaining] = useState(52);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const timerRef = useRef(null);
  const busyRef = useRef(false);
  const remainingRef = useRef(52);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();
    async function loadDeck() {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/new/shuffle/?deck_count=1`, { signal: controller.signal });
        if (!data.success) throw new Error('Unable to create deck.');
        if (controller.signal.aborted) return;
        setDeck(data);
        remainingRef.current = data.remaining;
        setRemaining(data.remaining);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      }
    }
    loadDeck();
    return () => {
      mountedRef.current = false;
      controller.abort();
    };
  }, []);

  const stopDrawing = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    setIsDrawing(false);
  }, []);

  const draw = useCallback(async () => {
    if (!deck || busyRef.current) return;
    if (remainingRef.current === 0) {
      stopDrawing();
      alert('Error: no cards remaining!');
      return;
    }
    busyRef.current = true;
    setIsBusy(true);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/${deck.deck_id}/draw/?count=1`);
      if (!mountedRef.current) return;
      if (!data.cards?.length && data.remaining === 0) {
        remainingRef.current = 0;
        setRemaining(0);
        throw new Error('no cards remaining!');
      }
      if (!data.success || !data.cards?.length) throw new Error('Unable to draw card.');
      const card = data.cards[0];
      remainingRef.current = data.remaining;
      setRemaining(data.remaining);
      setDrawn(previous => [...previous, {
        id: card.code,
        name: `${card.value} of ${card.suit}`,
        image: card.image,
      }]);
    } catch (error) {
      if (mountedRef.current) {
        stopDrawing();
        alert(`Error: ${error.message}`);
      }
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setIsBusy(false);
    }
  }, [deck, stopDrawing]);

  useEffect(() => {
    if (isDrawing && deck) timerRef.current = setInterval(draw, 1000);
    return () => {
      clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [isDrawing, deck, draw]);

  async function startShuffling() {
    if (!deck || busyRef.current) return;
    stopDrawing();
    busyRef.current = true;
    setIsShuffling(true);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/${deck.deck_id}/shuffle/`);
      if (!data.success) throw new Error('Unable to shuffle deck.');
      if (!mountedRef.current) return;
      setDrawn([]);
      remainingRef.current = data.remaining;
      setRemaining(data.remaining);
    } catch (error) {
      if (mountedRef.current) alert(`Error: ${error.message}`);
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setIsShuffling(false);
    }
  }

  function toggleDraw() {
    if (isDrawing) stopDrawing();
    else setIsDrawing(true);
  }

  return (
    <main className="Deck">
      <h1>Deck of Cards</h1>
      {!deck ? <p>{loadError || 'Loading deck...'}</p> : <>
        <p>Cards remaining: {remaining}</p>
        <div className="Deck-controls">
          <button onClick={draw} disabled={isBusy || isDrawing || isShuffling}>Draw card</button>
          <button onClick={toggleDraw} disabled={isShuffling || (isBusy && !isDrawing)}>{isDrawing ? 'Stop drawing' : 'Start drawing'}</button>
          <button onClick={startShuffling} disabled={isBusy || isShuffling}>{isShuffling ? 'Shuffling...' : 'Shuffle deck'}</button>
        </div>
        <div className="Deck-cardarea">
          {drawn.map(card => <Card key={card.id} name={card.name} image={card.image} />)}
        </div>
      </>}
    </main>
  );
}
