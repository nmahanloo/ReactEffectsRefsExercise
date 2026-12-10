import { useState } from 'react';
import './Card.css';

export default function Card({ name, image }) {
  const [angle] = useState(() => Math.random() * 70 - 35);
  const [offset] = useState(() => ({
    x: Math.random() * 36 - 18,
    y: Math.random() * 36 - 18,
  }));

  return <img className="Card" src={image} alt={name}
    style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${angle}deg)` }} />;
}
