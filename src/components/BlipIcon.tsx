import { BLIPS, WAYPOINT_COLOR, WAYPOINT_GLYPH, blipSvg, categoryOf, svgUrl } from "../blips";

interface Props {
  id: string;
  size: number;
  className?: string;
}

function iconUrl(id: string): string {
  const blip = BLIPS.find((b) => b.id === id);
  if (!blip) return svgUrl(blipSvg(WAYPOINT_GLYPH, WAYPOINT_COLOR, "#ffffff"));
  const c = categoryOf(blip);
  return svgUrl(blipSvg(blip.glyph, c.color, c.glyphColor));
}

export function BlipIcon({ id, size, className }: Props) {
  return <img src={iconUrl(id)} width={size} height={size} alt="" className={className} draggable={false} />;
}
