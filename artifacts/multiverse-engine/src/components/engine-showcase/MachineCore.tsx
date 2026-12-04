// Original local geometry is a static asset; CSS still owns every animated layer.
const layers = ["mc-gear mc-g-l","mc-gear mc-g-r","","mc-arc","mc-arc","","mc-ring","mc-gear mc-g-c","mc-pulse","","mc-flow","","mc-lamp","","mc-flow","","mc-lamp","","mc-flow","","mc-lamp",""];

export function MachineCore() {
  const asset = import.meta.env.BASE_URL + 'images/engine-machine-parts.svg';
  return (
    <svg viewBox="0 0 520 380" className="mc" aria-hidden focusable="false">
      {layers.map((className, i) => <use key={i} className={className || undefined} href={asset + '#part-' + i} />)}
    </svg>
  );
}

export default MachineCore;
