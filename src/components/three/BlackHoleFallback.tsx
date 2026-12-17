/**
 * A drawn black hole for browsers that can't run WebGL. Plain CSS: a black circle, a glowing photon ring
 * and a flattened disk that is brighter on the left, like the real 3D view.
 * Also used as the light first picture on the home page, without the caption.
 */
export function BlackHoleFallback({
  caption = "This device can't draw the 3D view smoothly, so here is a drawing instead.",
}: {
  caption?: string | null
}) {
  return (
    <div
      role="img"
      aria-label="Drawing of a black hole: a black circle ringed by light, with a glowing disk of gas around it"
      className="relative flex size-full items-center justify-center overflow-hidden bg-space"
    >
      <div
        className="absolute h-[18%] w-[78%] rounded-[50%] opacity-90 blur-[2px]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 30%, #ffd9a0 34%, #ff8a3c 48%, #7a1d08 70%, transparent 72%)',
          maskImage: 'linear-gradient(to right, black 30%, rgba(0,0,0,0.55) 100%)',
        }}
      />
      <div
        className="absolute aspect-square w-[34%] rounded-full"
        style={{
          background:
            'radial-gradient(circle, transparent 54%, #ffe6bf 58%, #ff9a4d 63%, rgba(122,29,8,0.6) 70%, transparent 76%)',
        }}
      />
      <div className="absolute aspect-square w-[21%] rounded-full bg-black" />
      {caption && (
        <p className="absolute bottom-4 left-0 right-0 px-4 text-center text-xs text-dust">{caption}</p>
      )}
    </div>
  )
}
