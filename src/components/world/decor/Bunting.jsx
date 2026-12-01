import Garland from './Garland.jsx';

const BUNTING_COLORS = ['#e86f8c', '#f08a3c', '#e8b04a', '#f6efe3'];

export default function Bunting({ lines, count = 12, size = 0.3, sag = 0.25 }) {
  return <Garland lines={lines} colors={BUNTING_COLORS} count={count} size={size} sag={sag} stringColor="#f6efe3" />;
}
