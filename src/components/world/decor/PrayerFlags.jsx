import Garland from './Garland.jsx';

// Tibetan prayer-flag order: blue, white, red, green, yellow.
const FLAG_COLORS = ['#2f6fb5', '#f6efe3', '#c8382e', '#3f8a4a', '#e8b04a'];

export default function PrayerFlags({ lines, count = 14, size = 0.35, sag = 0.35 }) {
  return <Garland lines={lines} colors={FLAG_COLORS} count={count} size={size} sag={sag} />;
}
